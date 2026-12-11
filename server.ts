import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  adminCreateMemberWithContract,
  adminCreateProject,
  adminIssueContract,
  adminToggleMilestone,
  adminUpdateMember,
  adminUpdateProject,
  adminUpdateRedemptionStatus,
  createLead,
  createUpgradeContractForMember,
  getAdminOverview,
  getMemberDashboard,
  redeemSipBenefit,
  requestMemberProject,
  signContractAndActivateMember,
  updateOwnMemberProfile,
} from './src/db/portal.ts';
import { requireAdmin, requireAuth } from './src/middleware/auth.ts';
import {
  askPortalProjectAssistant,
  type AssistantTurn,
} from './src/lib/portal-assistant.ts';
import type {
  ContractStatus,
  MemberRole,
  ProjectStage,
  RedemptionStatus,
  SipTier,
} from './src/lib/sip-catalog.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const VALID_ROLES = new Set<MemberRole>(['admin', 'preasociado', 'asociado']);
const VALID_TIERS = new Set<SipTier>(['essential', 'plus', 'premium']);
const VALID_STAGES = new Set<ProjectStage>([
  'descubrimiento',
  'diseno',
  'construccion',
  'entrega',
]);
const VALID_REDEMPTION_STATUSES = new Set<RedemptionStatus>([
  'solicitado',
  'activo',
  'completado',
]);
const VALID_CONTRACT_STATUSES = new Set<ContractStatus>([
  'pendiente_firma',
  'firmado',
  'anulado',
]);

function parsePositiveId(raw: string | undefined): number | null {
  if (!raw) return null;
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed <= 0) return null;
  return parsed;
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidPngSignature(dataUrl: string): boolean {
  return (
    typeof dataUrl === 'string' &&
    dataUrl.startsWith('data:image/png;base64,') &&
    dataUrl.length > 60 &&
    dataUrl.length <= 600_000
  );
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/leads', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const {
        nombre,
        negocio,
        correo,
        telefono,
        tipoSolucion,
        sipTier,
        horizonte,
        mensaje,
      } = req.body ?? {};

      if (typeof nombre !== 'string' || nombre.trim().length < 2) {
        res.status(400).json({ message: 'El nombre completo es obligatorio.' });
        return;
      }

      if (typeof correo !== 'string' || !isValidEmail(correo.trim())) {
        res.status(400).json({ message: 'Ingresa un correo electrónico válido.' });
        return;
      }

      const safeSolution =
        typeof tipoSolucion === 'string' && tipoSolucion.trim()
          ? tipoSolucion.trim().slice(0, 120)
          : 'Software a medida';

      const created = await createLead({
        fullName: nombre.slice(0, 140),
        companyName: typeof negocio === 'string' ? negocio.slice(0, 160) : '',
        email: correo.slice(0, 180),
        phone: typeof telefono === 'string' ? telefono.slice(0, 60) : '',
        solutionType: safeSolution,
        sipTier: typeof sipTier === 'string' ? sipTier.slice(0, 60) : 'Sin membresía',
        horizon: typeof horizonte === 'string' ? horizonte.slice(0, 60) : 'Por definir',
        message: typeof mensaje === 'string' ? mensaje.slice(0, 3000) : '',
      });

      res.status(201).json({
        lead: {
          id: created.id,
          createdAt: created.createdAt,
        },
      });
    } catch (error) {
      next(error);
    }
  });

  app.get(
    '/api/me',
    requireAuth,
    (req: Request, res: Response) => {
      res.json({ member: req.member });
    }
  );

  app.patch(
    '/api/me/profile',
    requireAuth,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const { fullName, companyName, documentId, phone } = req.body ?? {};

        if (typeof fullName !== 'string' || fullName.trim().length < 2) {
          res.status(400).json({
            message: 'Ingresa tu nombre completo (mínimo 2 caracteres).',
          });
          return;
        }

        const updated = await updateOwnMemberProfile(req.member!.id, {
          fullName: fullName.slice(0, 140),
          companyName:
            typeof companyName === 'string' ? companyName.slice(0, 160) : '',
          documentId:
            typeof documentId === 'string' ? documentId.slice(0, 60) : '',
          phone: typeof phone === 'string' ? phone.slice(0, 60) : '',
        });

        if (!updated) {
          res.status(404).json({ message: 'Perfil no encontrado.' });
          return;
        }

        res.json({ member: updated });
      } catch (error) {
        next(error);
      }
    }
  );

  app.get(
    '/api/portal/dashboard',
    requireAuth,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const dashboard = await getMemberDashboard(req.member!.id);
        if (!dashboard) {
          res.status(404).json({ message: 'Perfil no encontrado.' });
          return;
        }
        res.json(dashboard);
      } catch (error) {
        next(error);
      }
    }
  );

  app.post(
    '/api/contracts/:id/sign',
    requireAuth,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const contractId = parsePositiveId(req.params.id);
        if (!contractId) {
          res.status(400).json({ message: 'Identificador de contrato inválido.' });
          return;
        }

        const { signatureData, signedByName, acceptedTerms } = req.body ?? {};
        if (acceptedTerms !== true) {
          res.status(400).json({
            message: 'Debes aceptar los términos del contrato antes de firmar.',
          });
          return;
        }

        if (
          typeof signedByName !== 'string' ||
          signedByName.trim().length < 2 ||
          signedByName.trim().length > 140
        ) {
          res.status(400).json({
            message: 'Ingresa tu nombre completo para registrar la firma.',
          });
          return;
        }

        if (!isValidPngSignature(signatureData)) {
          res.status(400).json({
            message: 'Dibuja tu firma manuscrita válida en el recuadro.',
          });
          return;
        }

        const result = await signContractAndActivateMember({
          contractId,
          memberId: req.member!.id,
          signatureData,
          signedByName,
        });

        if ('error' in result) {
          if (result.error === 'not_found') {
            res.status(404).json({ message: 'Contrato no encontrado.' });
            return;
          }
          res.status(409).json({
            message: 'Este contrato ya fue firmado o dejó de estar vigente.',
          });
          return;
        }

        res.json(result);
      } catch (error) {
        next(error);
      }
    }
  );

  app.post(
    '/api/benefits/:id/redeem',
    requireAuth,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        if (req.member!.role === 'preasociado') {
          res.status(403).json({
            message:
              'Firma primero tu contrato virtual para activar el acceso a beneficios SIP.',
          });
          return;
        }

        const benefitId = parsePositiveId(req.params.id);
        if (!benefitId) {
          res.status(400).json({ message: 'Beneficio inválido.' });
          return;
        }

        const requestNote =
          typeof req.body?.requestNote === 'string'
            ? req.body.requestNote.slice(0, 500)
            : '';

        const result = await redeemSipBenefit({
          memberId: req.member!.id,
          memberTier: req.member!.sipTier,
          benefitId,
          requestNote,
        });

        if ('error' in result) {
          if (result.error === 'not_found') {
            res.status(404).json({ message: 'Beneficio no encontrado.' });
            return;
          }
          if (result.error === 'tier_locked') {
            res.status(403).json({
              message:
                'Este beneficio corresponde a un nivel SIP superior al tuyo.',
            });
            return;
          }
          res.status(409).json({
            message: 'Ya tienes una solicitud o activación vigente para este beneficio.',
          });
          return;
        }

        res.status(201).json(result);
      } catch (error) {
        next(error);
      }
    }
  );

  app.post(
    '/api/projects/request',
    requireAuth,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        if (req.member!.role === 'preasociado') {
          res.status(403).json({
            message:
              'Activa tu membresía firmando el contrato virtual antes de solicitar un proyecto.',
          });
          return;
        }

        const { title, category, summary, sipBenefitApplied, milestoneTitles } =
          req.body ?? {};
        if (
          typeof title !== 'string' ||
          title.trim().length < 3 ||
          title.trim().length > 140
        ) {
          res.status(400).json({
            message: 'Escribe un nombre claro para el proyecto (mínimo 3 caracteres).',
          });
          return;
        }

        if (
          typeof category !== 'string' ||
          category.trim().length < 2 ||
          category.trim().length > 80
        ) {
          res.status(400).json({
            message: 'Selecciona una categoría válida para el proyecto.',
          });
          return;
        }

        const sanitizedMilestones = Array.isArray(milestoneTitles)
          ? milestoneTitles
              .filter((item): item is string => typeof item === 'string')
              .map((item) => item.trim().slice(0, 140))
              .filter(Boolean)
              .slice(0, 6)
          : undefined;

        const project = await requestMemberProject({
          memberId: req.member!.id,
          title,
          category,
          summary: typeof summary === 'string' ? summary.slice(0, 800) : '',
          sipBenefitApplied:
            typeof sipBenefitApplied === 'string'
              ? sipBenefitApplied.slice(0, 120)
              : 'Beneficio de asociado SIP',
          milestoneTitles: sanitizedMilestones,
        });

        res.status(201).json({ project });
      } catch (error) {
        next(error);
      }
    }
  );

  app.post(
    '/api/plan-upgrade',
    requireAuth,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        if (req.member!.role === 'preasociado') {
          res.status(403).json({
            message:
              'Completa primero la firma de tu contrato inicial antes de escalar de nivel.',
          });
          return;
        }

        const { targetTier } = req.body ?? {};
        if (typeof targetTier !== 'string' || !VALID_TIERS.has(targetTier as SipTier)) {
          res.status(400).json({ message: 'Nivel SIP destino inválido.' });
          return;
        }

        const result = await createUpgradeContractForMember({
          memberId: req.member!.id,
          targetTier: targetTier as SipTier,
        });

        if ('error' in result) {
          if (result.error === 'not_found') {
            res.status(404).json({ message: 'Miembro no encontrado.' });
            return;
          }
          res.status(400).json({
            message: 'El nivel solicitado debe ser superior a tu plan actual.',
          });
          return;
        }

        res.status(201).json(result);
      } catch (error) {
        next(error);
      }
    }
  );

  app.post(
    '/api/portal/assistant',
    requireAuth,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const { question, history } = req.body ?? {};
        if (
          typeof question !== 'string' ||
          question.trim().length < 2 ||
          question.trim().length > 1200
        ) {
          res.status(400).json({
            message: 'Escribe una pregunta breve (entre 2 y 1200 caracteres).',
          });
          return;
        }

        const safeHistory: AssistantTurn[] = Array.isArray(history)
          ? history
              .filter(
                (item): item is AssistantTurn =>
                  Boolean(item) &&
                  (item.role === 'user' || item.role === 'model') &&
                  typeof item.text === 'string'
              )
              .slice(-8)
          : [];

        const answer = await askPortalProjectAssistant({
          memberId: req.member!.id,
          question,
          history: safeHistory,
        });

        res.json({ answer });
      } catch (error) {
        const statusCode =
          typeof (error as { statusCode?: number })?.statusCode === 'number'
            ? (error as { statusCode: number }).statusCode
            : null;
        if (statusCode) {
          res.status(statusCode).json({
            message:
              error instanceof Error
                ? error.message
                : 'No fue posible consultar al asistente.',
          });
          return;
        }
        next(error);
      }
    }
  );

  app.get(
    '/api/admin/overview',
    requireAuth,
    requireAdmin,
    async (_req: Request, res: Response, next: NextFunction) => {
      try {
        const overview = await getAdminOverview();
        res.json(overview);
      } catch (error) {
        next(error);
      }
    }
  );

  app.post(
    '/api/admin/members',
    requireAuth,
    requireAdmin,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const {
          email,
          fullName,
          companyName,
          documentId,
          phone,
          role,
          sipTier,
          notes,
        } = req.body ?? {};

        if (typeof email !== 'string' || !isValidEmail(email.trim())) {
          res.status(400).json({ message: 'Ingresa un correo electrónico válido.' });
          return;
        }

        if (
          typeof fullName !== 'string' ||
          fullName.trim().length < 2 ||
          fullName.trim().length > 140
        ) {
          res.status(400).json({ message: 'Ingresa el nombre completo del miembro.' });
          return;
        }

        const resolvedRole: MemberRole = VALID_ROLES.has(role)
          ? role
          : 'preasociado';
        const resolvedTier: SipTier = VALID_TIERS.has(sipTier)
          ? sipTier
          : 'plus';

        const result = await adminCreateMemberWithContract({
          email,
          fullName,
          companyName: typeof companyName === 'string' ? companyName.slice(0, 140) : '',
          documentId: typeof documentId === 'string' ? documentId.slice(0, 60) : '',
          phone: typeof phone === 'string' ? phone.slice(0, 40) : '',
          role: resolvedRole,
          sipTier: resolvedTier,
          notes: typeof notes === 'string' ? notes.slice(0, 600) : '',
        });

        if ('error' in result) {
          res.status(409).json({
            message: 'Ya existe una cuenta registrada con ese correo electrónico.',
          });
          return;
        }

        res.status(201).json(result);
      } catch (error) {
        next(error);
      }
    }
  );

  app.patch(
    '/api/admin/members/:id',
    requireAuth,
    requireAdmin,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const memberId = parsePositiveId(req.params.id);
        if (!memberId) {
          res.status(400).json({ message: 'Identificador de miembro inválido.' });
          return;
        }

        const {
          fullName,
          companyName,
          documentId,
          phone,
          role,
          sipTier,
          notes,
        } = req.body ?? {};

        if (role !== undefined && !VALID_ROLES.has(role)) {
          res.status(400).json({ message: 'Rol de miembro inválido.' });
          return;
        }

        if (sipTier !== undefined && !VALID_TIERS.has(sipTier)) {
          res.status(400).json({ message: 'Nivel SIP inválido.' });
          return;
        }

        const updated = await adminUpdateMember(memberId, {
          fullName: typeof fullName === 'string' ? fullName.slice(0, 140) : undefined,
          companyName:
            typeof companyName === 'string' ? companyName.slice(0, 140) : undefined,
          documentId:
            typeof documentId === 'string' ? documentId.slice(0, 60) : undefined,
          phone: typeof phone === 'string' ? phone.slice(0, 40) : undefined,
          role,
          sipTier,
          notes: typeof notes === 'string' ? notes.slice(0, 600) : undefined,
        });

        if (!updated) {
          res.status(404).json({ message: 'Miembro no encontrado.' });
          return;
        }

        res.json({ member: updated });
      } catch (error) {
        next(error);
      }
    }
  );

  app.post(
    '/api/admin/contracts',
    requireAuth,
    requireAdmin,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const { memberId, sipTier, status } = req.body ?? {};
        const parsedMemberId = Number(memberId);
        if (!Number.isInteger(parsedMemberId) || parsedMemberId <= 0) {
          res.status(400).json({ message: 'Selecciona un miembro válido.' });
          return;
        }

        if (!VALID_TIERS.has(sipTier)) {
          res.status(400).json({ message: 'Nivel SIP inválido para el contrato.' });
          return;
        }

        const resolvedStatus: ContractStatus = VALID_CONTRACT_STATUSES.has(status)
          ? status
          : 'pendiente_firma';

        const contract = await adminIssueContract({
          memberId: parsedMemberId,
          sipTier,
          status: resolvedStatus,
        });

        if (!contract) {
          res.status(404).json({ message: 'Miembro no encontrado.' });
          return;
        }

        res.status(201).json({ contract });
      } catch (error) {
        next(error);
      }
    }
  );

  app.post(
    '/api/admin/projects',
    requireAuth,
    requireAdmin,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const {
          memberId,
          title,
          category,
          stage,
          progress,
          sipBenefitApplied,
          summary,
          milestoneTitles,
        } = req.body ?? {};

        const parsedMemberId = Number(memberId);
        if (!Number.isInteger(parsedMemberId) || parsedMemberId <= 0) {
          res.status(400).json({ message: 'Selecciona un asociado válido.' });
          return;
        }

        if (typeof title !== 'string' || title.trim().length < 3) {
          res.status(400).json({ message: 'Ingresa el título del proyecto.' });
          return;
        }

        const resolvedStage: ProjectStage = VALID_STAGES.has(stage)
          ? stage
          : 'descubrimiento';
        const numericProgress =
          typeof progress === 'number' && Number.isFinite(progress)
            ? progress
            : 15;

        const project = await adminCreateProject({
          memberId: parsedMemberId,
          title: title.slice(0, 140),
          category:
            typeof category === 'string' && category.trim()
              ? category.slice(0, 80)
              : 'Software a la Medida',
          stage: resolvedStage,
          progress: numericProgress,
          sipBenefitApplied:
            typeof sipBenefitApplied === 'string'
              ? sipBenefitApplied.slice(0, 120)
              : '',
          summary: typeof summary === 'string' ? summary.slice(0, 800) : '',
          milestoneTitles: Array.isArray(milestoneTitles)
            ? milestoneTitles
                .filter((item): item is string => typeof item === 'string')
                .slice(0, 10)
            : [],
        });

        if (!project) {
          res.status(404).json({ message: 'Miembro no encontrado.' });
          return;
        }

        res.status(201).json({ project });
      } catch (error) {
        next(error);
      }
    }
  );

  app.patch(
    '/api/admin/projects/:id',
    requireAuth,
    requireAdmin,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const projectId = parsePositiveId(req.params.id);
        if (!projectId) {
          res.status(400).json({ message: 'Identificador de proyecto inválido.' });
          return;
        }

        const { stage, progress, summary, sipBenefitApplied } = req.body ?? {};
        if (stage !== undefined && !VALID_STAGES.has(stage)) {
          res.status(400).json({ message: 'Etapa de proyecto inválida.' });
          return;
        }

        const updated = await adminUpdateProject(projectId, {
          stage,
          progress:
            typeof progress === 'number' && Number.isFinite(progress)
              ? progress
              : undefined,
          summary: typeof summary === 'string' ? summary.slice(0, 800) : undefined,
          sipBenefitApplied:
            typeof sipBenefitApplied === 'string'
              ? sipBenefitApplied.slice(0, 120)
              : undefined,
        });

        if (!updated) {
          res.status(404).json({ message: 'Proyecto no encontrado.' });
          return;
        }

        res.json({ project: updated });
      } catch (error) {
        next(error);
      }
    }
  );

  app.patch(
    '/api/admin/milestones/:id',
    requireAuth,
    requireAdmin,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const milestoneId = parsePositiveId(req.params.id);
        if (!milestoneId) {
          res.status(400).json({ message: 'Identificador de hito inválido.' });
          return;
        }

        const completed = Boolean(req.body?.completed);
        const updated = await adminToggleMilestone(milestoneId, completed);
        if (!updated) {
          res.status(404).json({ message: 'Hito no encontrado.' });
          return;
        }

        res.json({ milestone: updated });
      } catch (error) {
        next(error);
      }
    }
  );

  app.patch(
    '/api/admin/redemptions/:id',
    requireAuth,
    requireAdmin,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const redemptionId = parsePositiveId(req.params.id);
        if (!redemptionId) {
          res.status(400).json({ message: 'Identificador de solicitud inválido.' });
          return;
        }

        const { status, adminNote } = req.body ?? {};
        if (!VALID_REDEMPTION_STATUSES.has(status)) {
          res.status(400).json({ message: 'Estado de beneficio inválido.' });
          return;
        }

        const updated = await adminUpdateRedemptionStatus(
          redemptionId,
          status,
          typeof adminNote === 'string' ? adminNote.slice(0, 400) : ''
        );

        if (!updated) {
          res.status(404).json({ message: 'Solicitud no encontrada.' });
          return;
        }

        res.json({ redemption: updated });
      } catch (error) {
        next(error);
      }
    }
  );

  app.use('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({ message: 'Ruta no encontrada.' });
  });

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error('Unhandled API error:', err);
    if (!res.headersSent) {
      res.status(500).json({
        message: 'Ocurrió un error al procesar tu solicitud. Intenta nuevamente.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await import('vite');
    const viteServer = await vite.createServer({
      server: {
        middlewareMode: true,
        hmr: false,
        watch: null,
      },
      appType: 'spa',
    });
    app.use(viteServer.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`PRISMA server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start PRISMA server:', error);
  process.exit(1);
});
