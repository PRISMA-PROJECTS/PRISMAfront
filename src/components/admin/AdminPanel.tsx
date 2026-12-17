import { useCallback, useEffect, useState } from 'react';
import {
  CheckSquare,
  Download,
  FileSignature,
  FolderKanban,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Square,
  UserPlus,
  Users,
} from 'lucide-react';
import { useAuth } from '../../lib/auth-context.tsx';
import { downloadVirtualContractPdf } from '../../lib/contract-pdf.ts';
import { useToast } from '../ToastProvider.tsx';
import {
  formatProjectStageLabel,
  SIA_TIERS,
  type MemberRole,
  type ProjectStage,
  type RedemptionStatus,
  type SipTier,
} from '../../lib/sip-catalog.ts';

interface AdminMemberRow {
  id: number;
  uid: string | null;
  email: string;
  fullName: string;
  companyName: string;
  documentId: string;
  phone: string;
  role: MemberRole;
  sipTier: SipTier;
  notes: string;
  createdAt: string;
}

interface AdminContractRow {
  id: number;
  memberId: number;
  folio: string;
  sipTier: SipTier;
  termsSnapshot: string;
  status: string;
  signatureData: string | null;
  signedByName: string | null;
  signedAt: string | null;
  createdAt: string;
  member: AdminMemberRow;
}

interface AdminMilestoneRow {
  id: number;
  projectId: number;
  title: string;
  completed: boolean;
  sortOrder: number;
}

interface AdminProjectRow {
  id: number;
  memberId: number;
  title: string;
  category: string;
  stage: ProjectStage;
  progress: number;
  sipBenefitApplied: string;
  summary: string;
  updatedAt: string;
  member: AdminMemberRow;
  milestones: AdminMilestoneRow[];
}

interface AdminRedemptionRow {
  id: number;
  memberId: number;
  benefitId: number;
  status: RedemptionStatus;
  requestNote: string;
  adminNote: string;
  requestedAt: string;
  member: AdminMemberRow;
  benefit: {
    id: number;
    title: string;
    category: string;
    minTier: SipTier;
  };
}

interface AdminOverviewData {
  members: AdminMemberRow[];
  contracts: AdminContractRow[];
  projects: AdminProjectRow[];
  redemptions: AdminRedemptionRow[];
}

type AdminSection = 'usuarios' | 'contratos' | 'proyectos' | 'beneficios';

interface AdminPanelProps {
  adminEmail: string;
  onSwitchToPortal: () => void;
  onLogout: () => void;
}

export function AdminPanel({
  adminEmail,
  onSwitchToPortal,
  onLogout,
}: AdminPanelProps) {
  const { authFetch } = useAuth();
  const { showToast } = useToast();
  const [section, setSection] = useState<AdminSection>('usuarios');
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  useEffect(() => {
    if (feedback) {
      showToast(feedback.type, feedback.message);
    }
  }, [feedback, showToast]);

  // Filters
  const [memberQuery, setMemberQuery] = useState('');
  const [memberRoleFilter, setMemberRoleFilter] = useState<
    'all' | 'preasociado' | 'asociado'
  >('all');
  const [contractQuery, setContractQuery] = useState('');
  const [contractFilter, setContractFilter] = useState<
    'all' | 'pendiente_firma' | 'firmado' | 'anulado'
  >('all');
  const [redemptionFilter, setRedemptionFilter] = useState<
    'all' | 'solicitado' | 'activo' | 'completado'
  >('all');

  // Create Member Form
  const [showNewMember, setShowNewMember] = useState(false);
  const [creatingMember, setCreatingMember] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [newFullName, setNewFullName] = useState('');
  const [newCompany, setNewCompany] = useState('');
  const [newDocumentId, setNewDocumentId] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newRole, setNewRole] = useState<MemberRole>('preasociado');
  const [newTier, setNewTier] = useState<SipTier>('plus');
  const [newNotes, setNewNotes] = useState('');

  // Inline Member Edit
  const [editingMemberId, setEditingMemberId] = useState<number | null>(null);
  const [editCompany, setEditCompany] = useState('');
  const [editDocumentId, setEditDocumentId] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [savingMember, setSavingMember] = useState(false);

  // Issue Contract Drawer/Form
  const [showIssueContract, setShowIssueContract] = useState(false);
  const [contractMemberId, setContractMemberId] = useState<number | ''>('');
  const [contractTier, setContractTier] = useState<SipTier>('plus');
  const [issuingContract, setIssuingContract] = useState(false);

  // Create Project Form
  const [showNewProject, setShowNewProject] = useState(false);
  const [creatingProject, setCreatingProject] = useState(false);
  const [projMemberId, setProjMemberId] = useState<number | ''>('');
  const [projTitle, setProjTitle] = useState('');
  const [projCategory, setProjCategory] = useState('Software a la Medida');
  const [projStage, setProjStage] = useState<ProjectStage>('descubrimiento');
  const [projBenefit, setProjBenefit] = useState('Tarifa preferencial SIA');
  const [projSummary, setProjSummary] = useState('');
  const [projMilestonesText, setProjMilestonesText] = useState(
    'Kickoff técnico y alcance\nDiseño de interfaz y arquitectura\nDespliegue y entrega final'
  );

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/admin/overview');
      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload.message || 'Error al cargar datos.');
      }
      setData(payload as AdminOverviewData);
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'No pudimos cargar el panel administrativo.',
      });
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  const handleCreateMember = async (event: React.FormEvent) => {
    event.preventDefault();
    setCreatingMember(true);
    setFeedback(null);
    try {
      const res = await authFetch('/api/admin/members', {
        method: 'POST',
        body: JSON.stringify({
          email: newEmail,
          fullName: newFullName,
          companyName: newCompany,
          documentId: newDocumentId,
          phone: newPhone,
          role: newRole,
          sipTier: newTier,
          notes: newNotes,
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload.message || 'No fue posible crear el usuario.');
      }

      setNewEmail('');
      setNewFullName('');
      setNewCompany('');
      setNewDocumentId('');
      setNewPhone('');
      setNewNotes('');
      setShowNewMember(false);
      setFeedback({
        type: 'success',
        message:
          newRole === 'preasociado'
            ? 'Preasociado creado y contrato virtual emitido correctamente.'
            : 'Usuario registrado en PRISMA correctamente.',
      });
      await loadOverview();
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Error al registrar miembro.',
      });
    } finally {
      setCreatingMember(false);
    }
  };

  const handleUpdateMember = async (
    memberId: number,
    updates: {
      role?: MemberRole;
      sipTier?: SipTier;
      companyName?: string;
      documentId?: string;
      phone?: string;
      notes?: string;
    }
  ) => {
    setFeedback(null);
    try {
      const res = await authFetch(`/api/admin/members/${memberId}`, {
        method: 'PATCH',
        body: JSON.stringify(updates),
      });
      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload.message || 'No fue posible actualizar.');
      }
      setFeedback({
        type: 'success',
        message: 'Datos y plan SIA actualizados correctamente.',
      });
      await loadOverview();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Error al actualizar.',
      });
    }
  };

  const handleSaveInlineMember = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editingMemberId) return;
    setSavingMember(true);
    await handleUpdateMember(editingMemberId, {
      companyName: editCompany,
      documentId: editDocumentId,
      phone: editPhone,
      notes: editNotes,
    });
    setSavingMember(false);
    setEditingMemberId(null);
  };

  const handleIssueContract = async (memberId: number, sipTier: SipTier) => {
    setFeedback(null);
    setIssuingContract(true);
    try {
      const res = await authFetch('/api/admin/contracts', {
        method: 'POST',
        body: JSON.stringify({ memberId, sipTier, status: 'pendiente_firma' }),
      });
      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload.message || 'No se pudo emitir el contrato.');
      }
      setShowIssueContract(false);
      setContractMemberId('');
      setFeedback({
        type: 'success',
        message: `Contrato virtual ${payload.contract.folio} emitido para firma.`,
      });
      await loadOverview();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Error al emitir contrato.',
      });
    } finally {
      setIssuingContract(false);
    }
  };

  const handleCreateProject = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!projMemberId) return;
    setCreatingProject(true);
    setFeedback(null);
    try {
      const milestoneTitles = projMilestonesText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
      const res = await authFetch('/api/admin/projects', {
        method: 'POST',
        body: JSON.stringify({
          memberId: Number(projMemberId),
          title: projTitle,
          category: projCategory,
          stage: projStage,
          progress: 15,
          sipBenefitApplied: projBenefit,
          summary: projSummary,
          milestoneTitles,
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload.message || 'No se pudo crear el proyecto.');
      }
      setProjTitle('');
      setProjSummary('');
      setShowNewProject(false);
      setFeedback({
        type: 'success',
        message: 'Proyecto asignado al asociado correctamente.',
      });
      await loadOverview();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Error al crear proyecto.',
      });
    } finally {
      setCreatingProject(false);
    }
  };

  const handleUpdateProjectStage = async (
    projectId: number,
    stage: ProjectStage
  ) => {
    try {
      const res = await authFetch(`/api/admin/projects/${projectId}`, {
        method: 'PATCH',
        body: JSON.stringify({ stage }),
      });
      if (res.ok) {
        await loadOverview();
      }
    } catch {
      // ignore
    }
  };

  const handleToggleMilestone = async (
    milestoneId: number,
    completed: boolean
  ) => {
    try {
      const res = await authFetch(`/api/admin/milestones/${milestoneId}`, {
        method: 'PATCH',
        body: JSON.stringify({ completed }),
      });
      if (res.ok) {
        await loadOverview();
      }
    } catch {
      // ignore
    }
  };

  const handleUpdateRedemption = async (
    redemptionId: number,
    status: RedemptionStatus
  ) => {
    try {
      const res = await authFetch(`/api/admin/redemptions/${redemptionId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, adminNote: '' }),
      });
      if (res.ok) {
        setFeedback({
          type: 'success',
          message: 'Estado de beneficio actualizado.',
        });
        await loadOverview();
      }
    } catch {
      // ignore
    }
  };

  const membersList = data?.members ?? [];
  const contractsList = data?.contracts ?? [];
  const projectsList = data?.projects ?? [];
  const redemptionsList = data?.redemptions ?? [];

  const nonAdminMembers = membersList.filter((m) => m.role !== 'admin');
  const preCount = membersList.filter((m) => m.role === 'preasociado').length;
  const pendingContractCount = contractsList.filter(
    (c) => c.status === 'pendiente_firma'
  ).length;
  const signedContractCount = contractsList.filter(
    (c) => c.status === 'firmado'
  ).length;

  const filteredMembers = membersList.filter((item) => {
    const matchesRole =
      memberRoleFilter === 'all' || item.role === memberRoleFilter;
    const q = memberQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.fullName.toLowerCase().includes(q) ||
      item.email.toLowerCase().includes(q) ||
      item.companyName.toLowerCase().includes(q);
    return matchesRole && matchesQuery;
  });

  const filteredContracts = contractsList.filter((contract) => {
    const matchesStatus =
      contractFilter === 'all' || contract.status === contractFilter;
    const q = contractQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      contract.folio.toLowerCase().includes(q) ||
      (contract.member?.fullName ?? '').toLowerCase().includes(q) ||
      (contract.member?.email ?? '').toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const filteredRedemptions = redemptionsList.filter((item) =>
    redemptionFilter === 'all' ? true : item.status === redemptionFilter
  );

  const navItems: {
    id: AdminSection;
    label: string;
    count: number;
    icon: typeof Users;
  }[] = [
    {
      id: 'usuarios',
      label: 'Usuarios y planes',
      count: nonAdminMembers.length,
      icon: Users,
    },
    {
      id: 'contratos',
      label: 'Contratos virtuales',
      count: contractsList.length,
      icon: FileSignature,
    },
    {
      id: 'proyectos',
      label: 'Proyectos e hitos',
      count: projectsList.length,
      icon: FolderKanban,
    },
    {
      id: 'beneficios',
      label: 'Beneficios SIA',
      count: redemptionsList.length,
      icon: Sparkles,
    },
  ];

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 py-8 md:py-10">
      <div className="grid grid-cols-1 lg:grid-cols-[264px_1fr] gap-8 items-start">
        {/* SIDEBAR */}
        <aside className="rounded-[24px] bg-[#F5F5F7] border border-[#E8E8ED] p-5 lg:sticky lg:top-[92px] flex flex-col justify-between gap-6">
          <div>
            <div className="pb-4 mb-4 border-b border-[#E4E4EA]">
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#FF2FA8] block">
                Administración PRISMA
              </span>
              <h2 className="text-[20px] font-bold tracking-tight text-[#0B0B0D] mt-1">
                Panel de Control SIA
              </h2>
              <p className="text-[12px] text-[#6E6E73] truncate mt-0.5">
                {adminEmail}
              </p>
            </div>

            <nav
              aria-label="Secciones de administración"
              className="flex flex-row lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0"
            >
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSection(item.id)}
                    className={`h-11 px-3.5 rounded-xl text-[13px] font-semibold flex items-center justify-between gap-3 cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#0B0B0D] text-white'
                        : 'text-[#424245] hover:bg-white hover:text-[#0B0B0D]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </span>
                    <span
                      className={`text-[12px] font-mono tabular-nums ${
                        active ? 'text-white/75' : 'text-[#6E6E73]'
                      }`}
                    >
                      {item.count}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="pt-4 border-t border-[#E4E4EA] flex flex-row lg:flex-col gap-2">
            <button
              type="button"
              onClick={onSwitchToPortal}
              className="flex-1 h-10 px-4 rounded-full bg-white border border-[#E8E8ED] hover:border-[#0B0B0D]/30 text-[13px] font-semibold text-[#0B0B0D] cursor-pointer whitespace-nowrap"
            >
              Ver Portal Asociado
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="h-10 px-4 rounded-full text-[13px] font-semibold text-[#6E6E73] hover:text-[#0B0B0D] inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              Cerrar sesión
            </button>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <div className="min-w-0 flex flex-col gap-7">
          {/* Workspace Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E8E8ED]">
            <div>
              <span className="text-[12px] font-semibold text-[#6E6E73] block">
                Administración · Sistema Integral del Asociado
              </span>
              <h1 className="text-[28px] md:text-[34px] font-bold tracking-[-0.03em] text-[#0B0B0D]">
                {section === 'usuarios'
                  ? 'Usuarios y asignación de planes'
                  : section === 'contratos'
                    ? 'Monitoreo de contratos virtuales'
                    : section === 'proyectos'
                      ? 'Proyectos e hitos de asociados'
                      : 'Solicitudes de beneficios SIA'}
              </h1>
            </div>

            <button
              type="button"
              onClick={() => void loadOverview()}
              className="h-10 px-4 rounded-full border border-[#E8E8ED] bg-white text-[13px] font-semibold text-[#0B0B0D] hover:border-[#0B0B0D]/30 inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Actualizar
            </button>
          </div>

          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-[#F5F5F7] border border-[#E8E8ED] p-5">
              <span className="text-[12px] font-semibold text-[#6E6E73] block">
                Miembros SIA
              </span>
              <p className="text-[28px] font-bold tracking-tight text-[#0B0B0D] mt-1 tabular-nums">
                {nonAdminMembers.length}
              </p>
            </div>
            <div className="rounded-2xl bg-[#F5F5F7] border border-[#E8E8ED] p-5">
              <span className="text-[12px] font-semibold text-[#6E6E73] block">
                Preasociados
              </span>
              <p className="text-[28px] font-bold tracking-tight text-[#0B0B0D] mt-1 tabular-nums">
                {preCount}
              </p>
            </div>
            <div className="rounded-2xl bg-[#F5F5F7] border border-[#E8E8ED] p-5">
              <span className="text-[12px] font-semibold text-[#6E6E73] block">
                Pendientes de firma
              </span>
              <p className="text-[28px] font-bold tracking-tight text-[#0B0B0D] mt-1 tabular-nums">
                {pendingContractCount}
              </p>
            </div>
            <div className="rounded-2xl bg-[#F5F5F7] border border-[#E8E8ED] p-5">
              <span className="text-[12px] font-semibold text-[#6E6E73] block">
                Contratos firmados
              </span>
              <p className="text-[28px] font-bold tracking-tight text-[#0B0B0D] mt-1 tabular-nums">
                {signedContractCount}
              </p>
            </div>
          </div>

          {feedback && (
            <div
              className={`rounded-2xl px-5 py-3.5 text-[14px] font-medium border ${
                feedback.type === 'success'
                  ? 'bg-[#F0FDF4] text-[#166534] border-[#BBF7D0]'
                  : 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]'
              }`}
            >
              {feedback.message}
            </div>
          )}

          {/* SECTION 1: USUARIOS Y PLANES */}
          {section === 'usuarios' && (
            <div className="flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-1 flex-wrap items-center gap-3 min-w-0">
                  <div className="relative flex-1 min-w-[220px] max-w-sm">
                    <Search className="w-4 h-4 text-[#6E6E73] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      value={memberQuery}
                      onChange={(e) => setMemberQuery(e.target.value)}
                      placeholder="Buscar por nombre, correo o empresa..."
                      className="w-full h-10 pl-10 pr-4 rounded-full bg-[#F5F5F7] border border-[#E8E8ED] text-[13px] text-[#0B0B0D]"
                    />
                  </div>

                  <div className="flex items-center gap-1 p-1 bg-[#F5F5F7] rounded-full border border-[#E8E8ED]">
                    {(
                      [
                        { id: 'all', label: 'Todos' },
                        { id: 'preasociado', label: 'Preasociados' },
                        { id: 'asociado', label: 'Asociados' },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setMemberRoleFilter(tab.id)}
                        className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                          memberRoleFilter === tab.id
                            ? 'bg-[#0B0B0D] text-white'
                            : 'text-[#6E6E73] hover:text-[#0B0B0D]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowNewMember(!showNewMember)}
                  className="h-10 px-5 rounded-full bg-[#FF2FA8] text-[#0B0B0D] text-[13px] font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <UserPlus className="w-4 h-4" />
                  {showNewMember ? 'Cerrar formulario' : 'Crear usuario SIA'}
                </button>
              </div>

              {showNewMember && (
                <form
                  onSubmit={handleCreateMember}
                  className="rounded-[24px] bg-[#F5F5F7] border border-[#E8E8ED] p-6 md:p-7 grid grid-cols-1 md:grid-cols-2 gap-4"
                >
                  <div>
                    <label className="block text-[12px] font-semibold text-[#6E6E73] mb-1.5">
                      Correo electrónico (Google Login) *
                    </label>
                    <input
                      type="email"
                      required
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      placeholder="cliente@empresa.com"
                      className="w-full h-11 px-4 rounded-xl bg-white border border-[#D4D4DB] text-[14px] text-[#0B0B0D]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-[#6E6E73] mb-1.5">
                      Nombre completo *
                    </label>
                    <input
                      type="text"
                      required
                      value={newFullName}
                      onChange={(e) => setNewFullName(e.target.value)}
                      placeholder="Nombre y apellido"
                      className="w-full h-11 px-4 rounded-xl bg-white border border-[#D4D4DB] text-[14px] text-[#0B0B0D]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-[#6E6E73] mb-1.5">
                      Empresa u organización
                    </label>
                    <input
                      type="text"
                      value={newCompany}
                      onChange={(e) => setNewCompany(e.target.value)}
                      placeholder="Razón social"
                      className="w-full h-11 px-4 rounded-xl bg-white border border-[#D4D4DB] text-[14px] text-[#0B0B0D]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-[#6E6E73] mb-1.5">
                      Cédula o NIT
                    </label>
                    <input
                      type="text"
                      value={newDocumentId}
                      onChange={(e) => setNewDocumentId(e.target.value)}
                      placeholder="Ej. 901.234.567-8"
                      className="w-full h-11 px-4 rounded-xl bg-white border border-[#D4D4DB] text-[14px] text-[#0B0B0D]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-[#6E6E73] mb-1.5">
                      Teléfono / WhatsApp
                    </label>
                    <input
                      type="text"
                      value={newPhone}
                      onChange={(e) => setNewPhone(e.target.value)}
                      placeholder="+57 300 000 0000"
                      className="w-full h-11 px-4 rounded-xl bg-white border border-[#D4D4DB] text-[14px] text-[#0B0B0D]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[12px] font-semibold text-[#6E6E73] mb-1.5">
                        Estado inicial
                      </label>
                      <select
                        value={newRole}
                        onChange={(e) => setNewRole(e.target.value as MemberRole)}
                        className="w-full h-11 px-3 rounded-xl bg-white border border-[#D4D4DB] text-[14px] text-[#0B0B0D]"
                      >
                        <option value="preasociado">Preasociado</option>
                        <option value="asociado">Asociado</option>
                        <option value="admin">Administrador</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[12px] font-semibold text-[#6E6E73] mb-1.5">
                        Plan SIA asignado
                      </label>
                      <select
                        value={newTier}
                        onChange={(e) => setNewTier(e.target.value as SipTier)}
                        className="w-full h-11 px-3 rounded-xl bg-white border border-[#D4D4DB] text-[14px] text-[#0B0B0D]"
                      >
                        <option value="essential">SIA Essential</option>
                        <option value="plus">SIA Plus</option>
                        <option value="premium">SIA Premium</option>
                      </select>
                    </div>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[12px] font-semibold text-[#6E6E73] mb-1.5">
                      Notas internas
                    </label>
                    <input
                      type="text"
                      value={newNotes}
                      onChange={(e) => setNewNotes(e.target.value)}
                      placeholder="Observaciones de vinculación..."
                      className="w-full h-11 px-4 rounded-xl bg-white border border-[#D4D4DB] text-[14px] text-[#0B0B0D]"
                    />
                  </div>
                  <div className="md:col-span-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={creatingMember}
                      className="h-11 px-7 rounded-full bg-[#0B0B0D] text-white text-[14px] font-semibold cursor-pointer disabled:opacity-50"
                    >
                      {creatingMember
                        ? 'Registrando...'
                        : 'Crear usuario y emitir contrato'}
                    </button>
                  </div>
                </form>
              )}

              <div className="flex flex-col gap-3">
                {filteredMembers.length === 0 ? (
                  <div className="rounded-[24px] bg-[#F5F5F7] p-8 text-center">
                    <p className="text-[14px] text-[#6E6E73] mb-3">
                      No encontramos miembros con esos filtros.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setMemberQuery('');
                        setMemberRoleFilter('all');
                      }}
                      className="h-9 px-4 rounded-full bg-white border border-[#E8E8ED] text-[13px] font-semibold text-[#0B0B0D] cursor-pointer"
                    >
                      Limpiar filtros
                    </button>
                  </div>
                ) : (
                  filteredMembers.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl bg-white border border-[#E8E8ED] p-5 flex flex-col gap-4"
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#6E6E73] mb-1">
                            <span className="font-semibold text-[#0B0B0D]">
                              {item.role === 'admin'
                                ? 'Administrador'
                                : item.role === 'asociado'
                                  ? 'Asociado activo'
                                  : 'Preasociado'}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>
                              {SIA_TIERS[item.sipTier]?.name ?? item.sipTier}
                            </span>
                            {item.documentId && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono tabular-nums">
                                  ID {item.documentId}
                                </span>
                              </>
                            )}
                          </div>
                          <h3 className="text-[17px] font-bold text-[#0B0B0D]">
                            {item.fullName}
                          </h3>
                          <p className="text-[13px] text-[#6E6E73]">
                            {item.email}
                            {item.companyName ? ` · ${item.companyName}` : ''}
                            {item.phone ? ` · ${item.phone}` : ''}
                          </p>
                        </div>

                        {item.role !== 'admin' && (
                          <div className="flex flex-wrap items-center gap-2.5">
                            <select
                              aria-label={`Asignar plan SIA a ${item.fullName}`}
                              value={item.sipTier}
                              onChange={(e) =>
                                void handleUpdateMember(item.id, {
                                  sipTier: e.target.value as SipTier,
                                })
                              }
                              className="h-9 px-3 rounded-lg bg-[#F5F5F7] border border-[#E8E8ED] text-[13px] font-medium text-[#0B0B0D]"
                            >
                              <option value="essential">SIA Essential</option>
                              <option value="plus">SIA Plus</option>
                              <option value="premium">SIA Premium</option>
                            </select>

                            <select
                              aria-label={`Cambiar estado de ${item.fullName}`}
                              value={item.role}
                              onChange={(e) =>
                                void handleUpdateMember(item.id, {
                                  role: e.target.value as MemberRole,
                                })
                              }
                              className="h-9 px-3 rounded-lg bg-[#F5F5F7] border border-[#E8E8ED] text-[13px] font-medium text-[#0B0B0D]"
                            >
                              <option value="preasociado">Preasociado</option>
                              <option value="asociado">Asociado</option>
                            </select>

                            <button
                              type="button"
                              onClick={() => {
                                if (editingMemberId === item.id) {
                                  setEditingMemberId(null);
                                } else {
                                  setEditingMemberId(item.id);
                                  setEditCompany(item.companyName);
                                  setEditDocumentId(item.documentId);
                                  setEditPhone(item.phone);
                                  setEditNotes(item.notes);
                                }
                              }}
                              className="h-9 px-3.5 rounded-full border border-[#E8E8ED] text-[12px] font-semibold text-[#0B0B0D] hover:bg-[#F5F5F7] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                            >
                              <Pencil className="w-3 h-3" />
                              Editar
                            </button>

                            <button
                              type="button"
                              disabled={issuingContract}
                              onClick={() =>
                                void handleIssueContract(item.id, item.sipTier)
                              }
                              className="h-9 px-3.5 rounded-full bg-[#0B0B0D] text-white text-[12px] font-semibold hover:bg-[#1E1E24] cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50"
                            >
                              Emitir contrato
                            </button>
                          </div>
                        )}
                      </div>

                      {editingMemberId === item.id && (
                        <form
                          onSubmit={handleSaveInlineMember}
                          className="pt-4 border-t border-[#F0F0F4] grid grid-cols-1 md:grid-cols-3 gap-3"
                        >
                          <input
                            type="text"
                            value={editCompany}
                            onChange={(e) => setEditCompany(e.target.value)}
                            placeholder="Empresa"
                            className="h-10 px-3.5 rounded-xl bg-[#F5F5F7] border border-[#E8E8ED] text-[13px]"
                          />
                          <input
                            type="text"
                            value={editDocumentId}
                            onChange={(e) => setEditDocumentId(e.target.value)}
                            placeholder="Cédula o NIT"
                            className="h-10 px-3.5 rounded-xl bg-[#F5F5F7] border border-[#E8E8ED] text-[13px]"
                          />
                          <input
                            type="text"
                            value={editPhone}
                            onChange={(e) => setEditPhone(e.target.value)}
                            placeholder="Teléfono"
                            className="h-10 px-3.5 rounded-xl bg-[#F5F5F7] border border-[#E8E8ED] text-[13px]"
                          />
                          <input
                            type="text"
                            value={editNotes}
                            onChange={(e) => setEditNotes(e.target.value)}
                            placeholder="Notas internas..."
                            className="md:col-span-2 h-10 px-3.5 rounded-xl bg-[#F5F5F7] border border-[#E8E8ED] text-[13px]"
                          />
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingMemberId(null)}
                              className="h-10 px-4 rounded-full border border-[#E8E8ED] text-[12px] font-semibold cursor-pointer"
                            >
                              Cancelar
                            </button>
                            <button
                              type="submit"
                              disabled={savingMember}
                              className="h-10 px-5 rounded-full bg-[#0B0B0D] text-white text-[12px] font-semibold cursor-pointer disabled:opacity-50"
                            >
                              {savingMember ? 'Guardando...' : 'Guardar'}
                            </button>
                          </div>
                        </form>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* SECTION 2: MONITOREO DE CONTRATOS VIRTUALES */}
          {section === 'contratos' && (
            <div className="flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-1 flex-wrap items-center gap-3 min-w-0">
                  <div className="relative flex-1 min-w-[200px] max-w-xs">
                    <Search className="w-4 h-4 text-[#6E6E73] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      value={contractQuery}
                      onChange={(e) => setContractQuery(e.target.value)}
                      placeholder="Buscar folio o titular..."
                      className="w-full h-10 pl-10 pr-4 rounded-full bg-[#F5F5F7] border border-[#E8E8ED] text-[13px] text-[#0B0B0D]"
                    />
                  </div>

                  <div className="flex items-center gap-1 p-1 bg-[#F5F5F7] rounded-full border border-[#E8E8ED] overflow-x-auto">
                    {(
                      [
                        { id: 'all', label: 'Todos' },
                        { id: 'pendiente_firma', label: 'Pendientes' },
                        { id: 'firmado', label: 'Firmados' },
                        { id: 'anulado', label: 'Anulados' },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setContractFilter(tab.id)}
                        className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                          contractFilter === tab.id
                            ? 'bg-[#0B0B0D] text-white'
                            : 'text-[#6E6E73] hover:text-[#0B0B0D]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowIssueContract(!showIssueContract)}
                  className="h-10 px-5 rounded-full bg-[#FF2FA8] text-[#0B0B0D] text-[13px] font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  {showIssueContract ? 'Cerrar' : 'Emitir contrato'}
                </button>
              </div>

              {showIssueContract && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!contractMemberId) return;
                    void handleIssueContract(
                      Number(contractMemberId),
                      contractTier
                    );
                  }}
                  className="rounded-[24px] bg-[#F5F5F7] border border-[#E8E8ED] p-6 grid grid-cols-1 md:grid-cols-3 gap-4 items-end"
                >
                  <div>
                    <label className="block text-[12px] font-semibold text-[#6E6E73] mb-1.5">
                      Usuario SIA *
                    </label>
                    <select
                      required
                      value={contractMemberId}
                      onChange={(e) => {
                        const val = e.target.value ? Number(e.target.value) : '';
                        setContractMemberId(val);
                        const match = nonAdminMembers.find((m) => m.id === val);
                        if (match) setContractTier(match.sipTier);
                      }}
                      className="w-full h-11 px-3 rounded-xl bg-white border border-[#D4D4DB] text-[14px]"
                    >
                      <option value="">Selecciona un miembro...</option>
                      {nonAdminMembers.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.fullName} ({m.email})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-[#6E6E73] mb-1.5">
                      Plan del contrato
                    </label>
                    <select
                      value={contractTier}
                      onChange={(e) =>
                        setContractTier(e.target.value as SipTier)
                      }
                      className="w-full h-11 px-3 rounded-xl bg-white border border-[#D4D4DB] text-[14px]"
                    >
                      <option value="essential">SIA Essential</option>
                      <option value="plus">SIA Plus</option>
                      <option value="premium">SIA Premium</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    disabled={issuingContract}
                    className="h-11 px-6 rounded-full bg-[#0B0B0D] text-white text-[14px] font-semibold cursor-pointer disabled:opacity-50"
                  >
                    {issuingContract ? 'Emitiendo...' : 'Generar contrato virtual'}
                  </button>
                </form>
              )}

              {filteredContracts.length === 0 ? (
                <div className="rounded-[24px] bg-[#F5F5F7] p-8 text-center text-[14px] text-[#6E6E73]">
                  No hay contratos virtuales que coincidan con este filtro.
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {filteredContracts.map((contract) => (
                    <div
                      key={contract.id}
                      className="rounded-2xl bg-white border border-[#E8E8ED] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#6E6E73] mb-1">
                          <span className="font-mono font-bold text-[#0B0B0D] tabular-nums">
                            {contract.folio}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={`font-semibold ${
                              contract.status === 'firmado'
                                ? 'text-[#059669]'
                                : contract.status === 'anulado'
                                  ? 'text-[#71717A]'
                                  : 'text-[#D97706]'
                            }`}
                          >
                            {contract.status === 'firmado'
                              ? 'Firmado y activo'
                              : contract.status === 'anulado'
                                ? 'Anulado'
                                : 'Pendiente de firma'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{SIA_TIERS[contract.sipTier]?.name}</span>
                        </div>

                        <p className="text-[15px] font-bold text-[#0B0B0D]">
                          {contract.member?.fullName}{' '}
                          <span className="font-normal text-[#6E6E73]">
                            ({contract.member?.email})
                          </span>
                        </p>
                        <p className="text-[12px] text-[#6E6E73] mt-0.5 tabular-nums">
                          {contract.signedAt
                            ? `Firmado el ${new Date(contract.signedAt).toLocaleString('es-CO')}`
                            : `Emitido el ${new Date(contract.createdAt).toLocaleDateString('es-CO')}`}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        {contract.signatureData && (
                          <img
                            src={contract.signatureData}
                            alt={`Firma de ${contract.signedByName || contract.member?.fullName}`}
                            className="h-11 w-28 object-contain rounded-lg border border-[#E8E8ED] bg-[#FAFAFB] p-1"
                          />
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            void downloadVirtualContractPdf({
                              folio: contract.folio,
                              sipTier: contract.sipTier,
                              status: contract.status,
                              termsSnapshot: contract.termsSnapshot,
                              signatureData: contract.signatureData,
                              signedByName: contract.signedByName,
                              signedAt: contract.signedAt,
                              createdAt: contract.createdAt,
                              memberName: contract.member?.fullName ?? '',
                              memberEmail: contract.member?.email ?? '',
                              companyName: contract.member?.companyName ?? '',
                              documentId: contract.member?.documentId ?? '',
                            }).catch(() =>
                              setFeedback({
                                type: 'error',
                                message: 'No fue posible generar el PDF en este momento.',
                              })
                            )
                          }
                          className="h-10 px-4 rounded-full bg-[#0B0B0D] text-white text-[13px] font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Descargar PDF
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SECTION 3: PROYECTOS E HITOS */}
          {section === 'proyectos' && (
            <div className="flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-[14px] text-[#6E6E73]">
                  Marca hitos completados para recalcular automáticamente el
                  porcentaje de avance en el portal del asociado.
                </p>
                <button
                  type="button"
                  onClick={() => setShowNewProject(!showNewProject)}
                  className="h-10 px-5 rounded-full bg-[#FF2FA8] text-[#0B0B0D] text-[13px] font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  {showNewProject ? 'Cerrar' : 'Asignar proyecto'}
                </button>
              </div>

              {showNewProject && (
                <form
                  onSubmit={handleCreateProject}
                  className="rounded-[24px] bg-[#F5F5F7] border border-[#E8E8ED] p-6 md:p-7 grid grid-cols-1 md:grid-cols-2 gap-4"
                >
                  <div>
                    <label className="block text-[12px] font-semibold text-[#6E6E73] mb-1.5">
                      Asociado *
                    </label>
                    <select
                      required
                      value={projMemberId}
                      onChange={(e) =>
                        setProjMemberId(
                          e.target.value ? Number(e.target.value) : ''
                        )
                      }
                      className="w-full h-11 px-3 rounded-xl bg-white border border-[#D4D4DB] text-[14px] text-[#0B0B0D]"
                    >
                      <option value="">Selecciona un miembro...</option>
                      {nonAdminMembers.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.fullName} ({m.email})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-[#6E6E73] mb-1.5">
                      Título del proyecto *
                    </label>
                    <input
                      type="text"
                      required
                      value={projTitle}
                      onChange={(e) => setProjTitle(e.target.value)}
                      placeholder="Ej. Plataforma B2B y automatización"
                      className="w-full h-11 px-4 rounded-xl bg-white border border-[#D4D4DB] text-[14px] text-[#0B0B0D]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-[#6E6E73] mb-1.5">
                      Categoría
                    </label>
                    <select
                      value={projCategory}
                      onChange={(e) => setProjCategory(e.target.value)}
                      className="w-full h-11 px-3 rounded-xl bg-white border border-[#D4D4DB] text-[14px] text-[#0B0B0D]"
                    >
                      <option value="Páginas Web y Sistemas">
                        Páginas Web y Sistemas
                      </option>
                      <option value="Automatización e IA">
                        Automatización e IA
                      </option>
                      <option value="Software a la Medida">
                        Software a la Medida
                      </option>
                      <option value="Diseño y Branding">Diseño y Branding</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-[#6E6E73] mb-1.5">
                      Etapa inicial
                    </label>
                    <select
                      value={projStage}
                      onChange={(e) =>
                        setProjStage(e.target.value as ProjectStage)
                      }
                      className="w-full h-11 px-3 rounded-xl bg-white border border-[#D4D4DB] text-[14px] text-[#0B0B0D]"
                    >
                      <option value="descubrimiento">Descubrimiento</option>
                      <option value="diseno">Diseño</option>
                      <option value="construccion">Construcción</option>
                      <option value="entrega">Entrega</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[12px] font-semibold text-[#6E6E73] mb-1.5">
                      Beneficio SIA aplicado
                    </label>
                    <input
                      type="text"
                      value={projBenefit}
                      onChange={(e) => setProjBenefit(e.target.value)}
                      className="w-full h-11 px-4 rounded-xl bg-white border border-[#D4D4DB] text-[14px] text-[#0B0B0D]"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[12px] font-semibold text-[#6E6E73] mb-1.5">
                      Resumen ejecutivo
                    </label>
                    <textarea
                      rows={2}
                      value={projSummary}
                      onChange={(e) => setProjSummary(e.target.value)}
                      placeholder="Objetivo y entregables clave..."
                      className="w-full p-3.5 rounded-xl bg-white border border-[#D4D4DB] text-[14px] text-[#0B0B0D]"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[12px] font-semibold text-[#6E6E73] mb-1.5">
                      Hitos (uno por línea)
                    </label>
                    <textarea
                      rows={3}
                      value={projMilestonesText}
                      onChange={(e) => setProjMilestonesText(e.target.value)}
                      className="w-full p-3.5 rounded-xl bg-white border border-[#D4D4DB] text-[14px] text-[#0B0B0D]"
                    />
                  </div>
                  <div className="md:col-span-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={creatingProject}
                      className="h-11 px-7 rounded-full bg-[#0B0B0D] text-white text-[14px] font-semibold cursor-pointer disabled:opacity-50"
                    >
                      {creatingProject ? 'Guardando...' : 'Crear proyecto'}
                    </button>
                  </div>
                </form>
              )}

              <div className="flex flex-col gap-4">
                {projectsList.map((proj) => (
                  <div
                    key={proj.id}
                    className="rounded-[24px] bg-white border border-[#E8E8ED] p-6"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                      <div>
                        <span className="text-[12px] font-semibold text-[#6E6E73]">
                          {proj.member?.fullName} · {proj.category}
                        </span>
                        <h3 className="text-[19px] font-bold text-[#0B0B0D]">
                          {proj.title}
                        </h3>
                      </div>

                      <div className="flex items-center gap-3">
                        <select
                          aria-label={`Etapa de ${proj.title}`}
                          value={proj.stage}
                          onChange={(e) =>
                            void handleUpdateProjectStage(
                              proj.id,
                              e.target.value as ProjectStage
                            )
                          }
                          className="h-9 px-3 rounded-lg bg-[#F5F5F7] border border-[#E8E8ED] text-[13px] font-semibold text-[#0B0B0D]"
                        >
                          <option value="descubrimiento">Descubrimiento</option>
                          <option value="diseno">Diseño</option>
                          <option value="construccion">Construcción</option>
                          <option value="entrega">Entrega</option>
                        </select>
                        <span className="text-[14px] font-bold text-[#0B0B0D] tabular-nums">
                          {proj.progress}%
                        </span>
                      </div>
                    </div>

                    <div className="w-full h-2 rounded-full bg-[#F5F5F7] overflow-hidden mb-4">
                      <div
                        className="h-full brand-gradient transition-all duration-300"
                        style={{ width: `${proj.progress}%` }}
                      />
                    </div>

                    {proj.milestones.length > 0 && (
                      <div className="flex flex-col gap-2 pt-2">
                        {proj.milestones.map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() =>
                              void handleToggleMilestone(m.id, !m.completed)
                            }
                            className="flex items-center gap-2.5 text-left text-[14px] text-[#0B0B0D] hover:text-[#FF2FA8] cursor-pointer"
                          >
                            {m.completed ? (
                              <CheckSquare className="w-4 h-4 text-[#059669] shrink-0" />
                            ) : (
                              <Square className="w-4 h-4 text-[#A1A1AA] shrink-0" />
                            )}
                            <span
                              className={
                                m.completed ? 'line-through text-[#6E6E73]' : ''
                              }
                            >
                              {m.title}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                    <p className="text-[12px] text-[#6E6E73] mt-3">
                      Etapa actual: {formatProjectStageLabel(proj.stage)}
                      {proj.sipBenefitApplied
                        ? ` · ${proj.sipBenefitApplied}`
                        : ''}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 4: SOLICITUDES DE BENEFICIOS */}
          {section === 'beneficios' && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-[14px] text-[#6E6E73]">
                  Activa o marca como completados los beneficios redimidos por los
                  asociados.
                </p>

                <div className="flex items-center gap-1 p-1 bg-[#F5F5F7] rounded-full border border-[#E8E8ED]">
                  {(
                    [
                      { id: 'all', label: 'Todos' },
                      { id: 'solicitado', label: 'Solicitados' },
                      { id: 'activo', label: 'Activos' },
                      { id: 'completado', label: 'Completados' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setRedemptionFilter(tab.id)}
                      className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                        redemptionFilter === tab.id
                          ? 'bg-[#0B0B0D] text-white'
                          : 'text-[#6E6E73] hover:text-[#0B0B0D]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredRedemptions.length === 0 ? (
                <div className="rounded-[24px] bg-[#F5F5F7] p-8 text-center text-[14px] text-[#6E6E73]">
                  No hay solicitudes de beneficios en este estado.
                </div>
              ) : (
                filteredRedemptions.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl bg-white border border-[#E8E8ED] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div>
                      <span className="text-[12px] font-semibold text-[#6E6E73]">
                        {item.member?.fullName} ({item.member?.email}) ·{' '}
                        {item.benefit?.category}
                      </span>
                      <h3 className="text-[16px] font-bold text-[#0B0B0D]">
                        {item.benefit?.title}
                      </h3>
                      {item.requestNote && (
                        <p className="text-[13px] text-[#424245] mt-1">
                          Nota: {item.requestNote}
                        </p>
                      )}
                    </div>

                    <select
                      aria-label={`Estado beneficio ${item.benefit?.title}`}
                      value={item.status}
                      onChange={(e) =>
                        void handleUpdateRedemption(
                          item.id,
                          e.target.value as RedemptionStatus
                        )
                      }
                      className="h-10 px-3.5 rounded-xl bg-[#F5F5F7] border border-[#E8E8ED] text-[13px] font-semibold text-[#0B0B0D]"
                    >
                      <option value="solicitado">Solicitado</option>
                      <option value="activo">Activo</option>
                      <option value="completado">Completado</option>
                    </select>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
