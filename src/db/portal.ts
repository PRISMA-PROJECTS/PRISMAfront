import { and, asc, desc, eq, inArray } from 'drizzle-orm';
import { db } from './index.ts';
import {
  benefitRedemptions,
  contracts,
  leads,
  members,
  projectMilestones,
  projects,
  sipBenefits,
} from './schema.ts';
import {
  generateContractTermsSnapshot,
  INITIAL_SIP_BENEFITS,
  isTierEligible,
  SIP_TIERS,
  type ContractStatus,
  type MemberRole,
  type ProjectStage,
  type RedemptionStatus,
  type SipTier,
} from '../lib/sip-catalog.ts';

let seedPromise: Promise<void> | null = null;

export function getConfiguredAdminEmails(): Set<string> {
  const configured = (process.env.ADMIN_EMAILS ?? '')
    .split(',')
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);
  return new Set(configured);
}

function buildFolio(): string {
  const year = new Date().getFullYear();
  const suffix = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `SIP-${year}-${suffix}`;
}

export async function ensureInitialSeed(): Promise<void> {
  if (!seedPromise) {
    seedPromise = (async () => {
      try {
        for (const item of INITIAL_SIP_BENEFITS) {
          await db
            .insert(sipBenefits)
            .values(item)
            .onConflictDoNothing({ target: sipBenefits.code });
        }

        for (const adminEmail of getConfiguredAdminEmails()) {
          await db
            .insert(members)
            .values({
              email: adminEmail,
              fullName: 'Administración PRISMA',
              companyName: 'PRISMA Studio',
              role: 'admin',
              sipTier: 'premium',
              notes: 'Cuenta administrativa principal de PRISMA.',
            })
            .onConflictDoNothing({ target: members.email });
        }
      } catch (error) {
        seedPromise = null;
        console.error('Error seeding initial SIP portal data:', error);
        throw new Error('No fue posible inicializar el catálogo del portal.', {
          cause: error,
        });
      }
    })();
  }
  return seedPromise;
}

export async function findAndBindMemberByAuth(params: {
  uid: string;
  email: string;
  displayName?: string;
}) {
  try {
    await ensureInitialSeed();
    const normalizedEmail = params.email.trim().toLowerCase();
    const adminEmails = getConfiguredAdminEmails();

    const byUid = await db.query.members.findFirst({
      where: eq(members.uid, params.uid),
    });

    if (byUid) {
      if (adminEmails.has(normalizedEmail) && byUid.role !== 'admin') {
        const [promoted] = await db
          .update(members)
          .set({ role: 'admin', updatedAt: new Date() })
          .where(eq(members.id, byUid.id))
          .returning();
        return promoted;
      }
      return byUid;
    }

    const byEmail = await db.query.members.findFirst({
      where: eq(members.email, normalizedEmail),
    });

    if (byEmail) {
      const nextRole =
        adminEmails.has(normalizedEmail) && byEmail.role !== 'admin'
          ? 'admin'
          : byEmail.role;
      const [bound] = await db
        .update(members)
        .set({
          uid: params.uid,
          role: nextRole,
          updatedAt: new Date(),
        })
        .where(eq(members.id, byEmail.id))
        .returning();
      return bound;
    }

    if (adminEmails.has(normalizedEmail)) {
      const [createdAdmin] = await db
        .insert(members)
        .values({
          uid: params.uid,
          email: normalizedEmail,
          fullName: params.displayName?.trim() || 'Administración PRISMA',
          companyName: 'PRISMA Studio',
          role: 'admin',
          sipTier: 'premium',
        })
        .returning();
      return createdAdmin;
    }

    return null;
  } catch (error) {
    console.error('Error resolving member by Firebase identity:', error);
    throw new Error('No fue posible verificar tu perfil en PRISMA.', {
      cause: error,
    });
  }
}

export async function getMemberDashboard(memberId: number) {
  try {
    await ensureInitialSeed();

    const member = await db.query.members.findFirst({
      where: eq(members.id, memberId),
    });

    if (!member) {
      return null;
    }

    const memberContracts = await db.query.contracts.findMany({
      where: eq(contracts.memberId, memberId),
      orderBy: [desc(contracts.createdAt)],
    });

    const catalogBenefits = await db.query.sipBenefits.findMany({
      orderBy: [asc(sipBenefits.sortOrder)],
    });

    const redemptions = await db.query.benefitRedemptions.findMany({
      where: eq(benefitRedemptions.memberId, memberId),
      orderBy: [desc(benefitRedemptions.requestedAt)],
      with: {
        benefit: true,
      },
    });

    const memberProjects = await db.query.projects.findMany({
      where: eq(projects.memberId, memberId),
      orderBy: [desc(projects.updatedAt)],
      with: {
        milestones: {
          orderBy: [asc(projectMilestones.sortOrder), asc(projectMilestones.id)],
        },
      },
    });

    const tier = (member.sipTier as SipTier) || 'essential';
    const benefitsWithState = catalogBenefits.map((benefit) => {
      const latestRedemption = redemptions.find(
        (item) => item.benefitId === benefit.id
      );
      return {
        ...benefit,
        eligible: isTierEligible(tier, benefit.minTier as SipTier),
        redemption: latestRedemption ?? null,
      };
    });

    return {
      member,
      contracts: memberContracts,
      benefits: benefitsWithState,
      projects: memberProjects,
    };
  } catch (error) {
    console.error('Error loading member dashboard:', error);
    throw new Error('No fue posible cargar el panel de membresía SIP.', {
      cause: error,
    });
  }
}

export async function signContractAndActivateMember(params: {
  contractId: number;
  memberId: number;
  signatureData: string;
  signedByName: string;
}) {
  try {
    return await db.transaction(async (tx) => {
      const contract = await tx.query.contracts.findFirst({
        where: and(
          eq(contracts.id, params.contractId),
          eq(contracts.memberId, params.memberId)
        ),
      });

      if (!contract) {
        return { error: 'not_found' as const };
      }

      if (contract.status !== 'pendiente_firma') {
        return { error: 'already_processed' as const };
      }

      const member = await tx.query.members.findFirst({
        where: eq(members.id, params.memberId),
      });

      if (!member) {
        return { error: 'not_found' as const };
      }

      const now = new Date();
      const [signedContract] = await tx
        .update(contracts)
        .set({
          status: 'firmado',
          signatureData: params.signatureData,
          signedByName: params.signedByName.trim(),
          signedAt: now,
        })
        .where(eq(contracts.id, contract.id))
        .returning();

      const nextRole: MemberRole =
        member.role === 'admin' ? 'admin' : 'asociado';

      const [updatedMember] = await tx
        .update(members)
        .set({
          role: nextRole,
          sipTier: contract.sipTier,
          updatedAt: now,
        })
        .where(eq(members.id, member.id))
        .returning();

      return {
        contract: signedContract,
        member: updatedMember,
      };
    });
  } catch (error) {
    console.error('Error signing virtual contract:', error);
    throw new Error('No fue posible registrar la firma del contrato virtual.', {
      cause: error,
    });
  }
}

export async function redeemSipBenefit(params: {
  memberId: number;
  memberTier: SipTier;
  benefitId: number;
  requestNote: string;
}) {
  try {
    const benefit = await db.query.sipBenefits.findFirst({
      where: eq(sipBenefits.id, params.benefitId),
    });

    if (!benefit) {
      return { error: 'not_found' as const };
    }

    if (!isTierEligible(params.memberTier, benefit.minTier as SipTier)) {
      return { error: 'tier_locked' as const };
    }

    const existing = await db.query.benefitRedemptions.findFirst({
      where: and(
        eq(benefitRedemptions.memberId, params.memberId),
        eq(benefitRedemptions.benefitId, params.benefitId),
        inArray(benefitRedemptions.status, ['solicitado', 'activo'])
      ),
    });

    if (existing) {
      return { error: 'already_active' as const };
    }

    const [created] = await db
      .insert(benefitRedemptions)
      .values({
        memberId: params.memberId,
        benefitId: params.benefitId,
        status: 'solicitado',
        requestNote: params.requestNote.trim(),
      })
      .returning();

    return { redemption: created };
  } catch (error) {
    console.error('Error requesting SIP benefit redemption:', error);
    throw new Error('No fue posible registrar la solicitud del beneficio.', {
      cause: error,
    });
  }
}

export async function requestMemberProject(params: {
  memberId: number;
  title: string;
  category: string;
  summary: string;
  sipBenefitApplied: string;
  milestoneTitles?: string[];
}) {
  try {
    return await db.transaction(async (tx) => {
      const [createdProject] = await tx
        .insert(projects)
        .values({
          memberId: params.memberId,
          title: params.title.trim(),
          category: params.category.trim(),
          stage: 'descubrimiento',
          progress: 10,
          sipBenefitApplied: params.sipBenefitApplied.trim(),
          summary: params.summary.trim(),
        })
        .returning();

      const customMilestones = (params.milestoneTitles ?? [])
        .map((m) => m.trim())
        .filter(Boolean)
        .slice(0, 6);

      const resolvedMilestones =
        customMilestones.length > 0
          ? customMilestones
          : [
              'Kickoff técnico y definición de alcance SIP',
              'Propuesta de arquitectura y diseño de interfaz',
              'Construcción, pruebas y despliegue a producción',
            ];

      await tx.insert(projectMilestones).values(
        resolvedMilestones.map((title, index) => ({
          projectId: createdProject.id,
          title,
          completed: false,
          sortOrder: index + 1,
        }))
      );

      return createdProject;
    });
  } catch (error) {
    console.error('Error requesting member project:', error);
    throw new Error('No fue posible crear la solicitud de proyecto.', {
      cause: error,
    });
  }
}

export async function createUpgradeContractForMember(params: {
  memberId: number;
  targetTier: SipTier;
}) {
  try {
    return await db.transaction(async (tx) => {
      const member = await tx.query.members.findFirst({
        where: eq(members.id, params.memberId),
      });

      if (!member) {
        return { error: 'not_found' as const };
      }

      const currentTier = (member.sipTier as SipTier) || 'essential';
      if (SIP_TIERS[params.targetTier].rank <= SIP_TIERS[currentTier].rank) {
        return { error: 'invalid_tier' as const };
      }

      await tx
        .update(contracts)
        .set({ status: 'anulado' })
        .where(
          and(
            eq(contracts.memberId, member.id),
            eq(contracts.status, 'pendiente_firma')
          )
        );

      const folio = buildFolio();
      const termsSnapshot = generateContractTermsSnapshot({
        folio,
        fullName: member.fullName,
        companyName: member.companyName,
        documentId: member.documentId,
        email: member.email,
        sipTier: params.targetTier,
        isUpgrade: true,
      });

      const [contract] = await tx
        .insert(contracts)
        .values({
          memberId: member.id,
          folio,
          sipTier: params.targetTier,
          termsSnapshot,
          status: 'pendiente_firma',
        })
        .returning();

      return { contract };
    });
  } catch (error) {
    console.error('Error creating tier upgrade contract:', error);
    throw new Error('No fue posible generar el contrato de ascenso SIP.', {
      cause: error,
    });
  }
}

export async function getAdminOverview() {
  try {
    await ensureInitialSeed();

    const allMembers = await db.query.members.findMany({
      orderBy: [desc(members.createdAt)],
    });

    const allContracts = await db.query.contracts.findMany({
      orderBy: [desc(contracts.createdAt)],
      with: {
        member: true,
      },
    });

    const allProjects = await db.query.projects.findMany({
      orderBy: [desc(projects.updatedAt)],
      with: {
        member: true,
        milestones: {
          orderBy: [asc(projectMilestones.sortOrder), asc(projectMilestones.id)],
        },
      },
    });

    const allRedemptions = await db.query.benefitRedemptions.findMany({
      orderBy: [desc(benefitRedemptions.requestedAt)],
      with: {
        member: true,
        benefit: true,
      },
    });

    return {
      members: allMembers,
      contracts: allContracts,
      projects: allProjects,
      redemptions: allRedemptions,
    };
  } catch (error) {
    console.error('Error loading admin overview:', error);
    throw new Error('No fue posible cargar el panel administrativo.', {
      cause: error,
    });
  }
}

export async function adminCreateMemberWithContract(params: {
  email: string;
  fullName: string;
  companyName: string;
  documentId: string;
  phone: string;
  role: MemberRole;
  sipTier: SipTier;
  notes: string;
}) {
  try {
    return await db.transaction(async (tx) => {
      const normalizedEmail = params.email.trim().toLowerCase();

      const existing = await tx.query.members.findFirst({
        where: eq(members.email, normalizedEmail),
      });

      if (existing) {
        return { error: 'email_exists' as const };
      }

      const [member] = await tx
        .insert(members)
        .values({
          email: normalizedEmail,
          fullName: params.fullName.trim(),
          companyName: params.companyName.trim(),
          documentId: params.documentId.trim(),
          phone: params.phone.trim(),
          role: params.role,
          sipTier: params.sipTier,
          notes: params.notes.trim(),
        })
        .returning();

      let contract = null;
      if (params.role !== 'admin') {
        const folio = buildFolio();
        const termsSnapshot = generateContractTermsSnapshot({
          folio,
          fullName: member.fullName,
          companyName: member.companyName,
          documentId: member.documentId,
          email: member.email,
          sipTier: params.sipTier,
        });

        const [createdContract] = await tx
          .insert(contracts)
          .values({
            memberId: member.id,
            folio,
            sipTier: params.sipTier,
            termsSnapshot,
            status: params.role === 'asociado' ? 'firmado' : 'pendiente_firma',
            signedByName: params.role === 'asociado' ? member.fullName : null,
            signedAt: params.role === 'asociado' ? new Date() : null,
          })
          .returning();

        contract = createdContract;
      }

      return { member, contract };
    });
  } catch (error) {
    console.error('Error creating member in admin console:', error);
    throw new Error('No fue posible registrar el miembro en la base de datos.', {
      cause: error,
    });
  }
}

export async function adminUpdateMember(
  memberId: number,
  updates: {
    fullName?: string;
    companyName?: string;
    documentId?: string;
    phone?: string;
    role?: MemberRole;
    sipTier?: SipTier;
    notes?: string;
  }
) {
  try {
    const existing = await db.query.members.findFirst({
      where: eq(members.id, memberId),
    });
    if (!existing) {
      return null;
    }

    const [updated] = await db
      .update(members)
      .set({
        fullName: updates.fullName?.trim() ?? existing.fullName,
        companyName: updates.companyName?.trim() ?? existing.companyName,
        documentId: updates.documentId?.trim() ?? existing.documentId,
        phone: updates.phone?.trim() ?? existing.phone,
        role: updates.role ?? existing.role,
        sipTier: updates.sipTier ?? existing.sipTier,
        notes: updates.notes?.trim() ?? existing.notes,
        updatedAt: new Date(),
      })
      .where(eq(members.id, memberId))
      .returning();

    return updated;
  } catch (error) {
    console.error('Error updating member:', error);
    throw new Error('No fue posible actualizar los datos del miembro.', {
      cause: error,
    });
  }
}

export async function updateOwnMemberProfile(
  memberId: number,
  updates: {
    fullName: string;
    companyName: string;
    documentId: string;
    phone: string;
  }
) {
  try {
    const existing = await db.query.members.findFirst({
      where: eq(members.id, memberId),
    });
    if (!existing) {
      return null;
    }

    const [updated] = await db
      .update(members)
      .set({
        fullName: updates.fullName.trim() || existing.fullName,
        companyName: updates.companyName.trim(),
        documentId: updates.documentId.trim(),
        phone: updates.phone.trim(),
        updatedAt: new Date(),
      })
      .where(eq(members.id, memberId))
      .returning();

    return updated;
  } catch (error) {
    console.error('Error updating own member profile:', error);
    throw new Error('No fue posible guardar tus datos de suscripción.', {
      cause: error,
    });
  }
}

export async function adminIssueContract(params: {
  memberId: number;
  sipTier: SipTier;
  status?: ContractStatus;
}) {
  try {
    return await db.transaction(async (tx) => {
      const member = await tx.query.members.findFirst({
        where: eq(members.id, params.memberId),
      });

      if (!member) {
        return null;
      }

      await tx
        .update(contracts)
        .set({ status: 'anulado' })
        .where(
          and(
            eq(contracts.memberId, member.id),
            eq(contracts.status, 'pendiente_firma')
          )
        );

      const folio = buildFolio();
      const termsSnapshot = generateContractTermsSnapshot({
        folio,
        fullName: member.fullName,
        companyName: member.companyName,
        documentId: member.documentId,
        email: member.email,
        sipTier: params.sipTier,
      });

      const [contract] = await tx
        .insert(contracts)
        .values({
          memberId: member.id,
          folio,
          sipTier: params.sipTier,
          termsSnapshot,
          status: params.status ?? 'pendiente_firma',
        })
        .returning();

      return contract;
    });
  } catch (error) {
    console.error('Error issuing contract:', error);
    throw new Error('No fue posible emitir el contrato virtual.', {
      cause: error,
    });
  }
}

export async function adminCreateProject(params: {
  memberId: number;
  title: string;
  category: string;
  stage: ProjectStage;
  progress: number;
  sipBenefitApplied: string;
  summary: string;
  milestoneTitles: string[];
}) {
  try {
    return await db.transaction(async (tx) => {
      const member = await tx.query.members.findFirst({
        where: eq(members.id, params.memberId),
      });

      if (!member) {
        return null;
      }

      const [project] = await tx
        .insert(projects)
        .values({
          memberId: params.memberId,
          title: params.title.trim(),
          category: params.category.trim(),
          stage: params.stage,
          progress: Math.max(0, Math.min(100, Math.round(params.progress))),
          sipBenefitApplied: params.sipBenefitApplied.trim(),
          summary: params.summary.trim(),
        })
        .returning();

      const cleanedMilestones = params.milestoneTitles
        .map((title) => title.trim())
        .filter(Boolean);

      if (cleanedMilestones.length > 0) {
        await tx.insert(projectMilestones).values(
          cleanedMilestones.map((title, index) => ({
            projectId: project.id,
            title,
            completed: false,
            sortOrder: index + 1,
          }))
        );
      }

      return project;
    });
  } catch (error) {
    console.error('Error creating project in admin console:', error);
    throw new Error('No fue posible crear el proyecto del asociado.', {
      cause: error,
    });
  }
}

export async function adminUpdateProject(
  projectId: number,
  updates: {
    stage?: ProjectStage;
    progress?: number;
    summary?: string;
    sipBenefitApplied?: string;
  }
) {
  try {
    const existing = await db.query.projects.findFirst({
      where: eq(projects.id, projectId),
    });

    if (!existing) {
      return null;
    }

    const [updated] = await db
      .update(projects)
      .set({
        stage: updates.stage ?? existing.stage,
        progress:
          updates.progress !== undefined
            ? Math.max(0, Math.min(100, Math.round(updates.progress)))
            : existing.progress,
        summary: updates.summary?.trim() ?? existing.summary,
        sipBenefitApplied:
          updates.sipBenefitApplied?.trim() ?? existing.sipBenefitApplied,
        updatedAt: new Date(),
      })
      .where(eq(projects.id, projectId))
      .returning();

    return updated;
  } catch (error) {
    console.error('Error updating project:', error);
    throw new Error('No fue posible actualizar el proyecto.', {
      cause: error,
    });
  }
}

export async function adminToggleMilestone(
  milestoneId: number,
  completed: boolean
) {
  try {
    return await db.transaction(async (tx) => {
      const [updated] = await tx
        .update(projectMilestones)
        .set({ completed })
        .where(eq(projectMilestones.id, milestoneId))
        .returning();

      if (!updated) {
        return null;
      }

      const siblings = await tx.query.projectMilestones.findMany({
        where: eq(projectMilestones.projectId, updated.projectId),
      });

      if (siblings.length > 0) {
        const doneCount = siblings.filter((m) => m.completed).length;
        const pct = Math.round((doneCount / siblings.length) * 100);
        await tx
          .update(projects)
          .set({ progress: pct, updatedAt: new Date() })
          .where(eq(projects.id, updated.projectId));
      }

      return updated;
    });
  } catch (error) {
    console.error('Error toggling milestone:', error);
    throw new Error('No fue posible actualizar el hito.', {
      cause: error,
    });
  }
}

export async function adminUpdateRedemptionStatus(
  redemptionId: number,
  status: RedemptionStatus,
  adminNote: string
) {
  try {
    const existing = await db.query.benefitRedemptions.findFirst({
      where: eq(benefitRedemptions.id, redemptionId),
    });

    if (!existing) {
      return null;
    }

    const [updated] = await db
      .update(benefitRedemptions)
      .set({
        status,
        adminNote: adminNote.trim(),
        updatedAt: new Date(),
      })
      .where(eq(benefitRedemptions.id, redemptionId))
      .returning();

    return updated;
  } catch (error) {
    console.error('Error updating benefit redemption:', error);
    throw new Error('No fue posible actualizar el estado del beneficio.', {
      cause: error,
    });
  }
}

export async function createLead(params: {
  fullName: string;
  companyName?: string;
  email: string;
  phone?: string;
  solutionType: string;
  sipTier?: string;
  horizon?: string;
  message?: string;
}) {
  try {
    const [created] = await db
      .insert(leads)
      .values({
        fullName: params.fullName.trim(),
        companyName: (params.companyName ?? '').trim(),
        email: params.email.trim().toLowerCase(),
        phone: (params.phone ?? '').trim(),
        solutionType: params.solutionType.trim(),
        sipTier: (params.sipTier ?? 'Sin membresía').trim(),
        horizon: (params.horizon ?? 'Por definir').trim(),
        message: (params.message ?? '').trim(),
      })
      .returning();

    return created;
  } catch (error) {
    console.error('Error creating lead:', error);
    throw new Error('No fue posible registrar tu solicitud de proyecto.', {
      cause: error,
    });
  }
}
