import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Crown,
  Download,
  FileCheck2,
  FileText,
  FolderKanban,
  Lock,
  LogOut,
  Mail,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { useAuth, type MemberProfile } from '../lib/auth-context.tsx';
import { downloadVirtualContractPdf } from '../lib/contract-pdf.ts';
import { SignaturePad } from '../components/SignaturePad.tsx';
import { LoadingSpinner } from '../components/LoadingSpinner.tsx';
import { AdminModeBar } from '../components/portal/AdminModeBar.tsx';
import { ProjectPerformanceWidgets } from '../components/portal/ProjectPerformanceWidgets.tsx';
import { ProjectRequestWizard } from '../components/portal/ProjectRequestWizard.tsx';
import { PortalFaqChatWidget } from '../components/portal/PortalFaqChatWidget.tsx';
import { useToast } from '../components/ToastProvider.tsx';
import {
  formatProjectStageLabel,
  SIA_TIERS,
  type ProjectStage,
  type RedemptionStatus,
  type SipTier,
} from '../lib/sip-catalog.ts';

const AdminPanel = lazy(() =>
  import('../components/admin/AdminPanel.tsx').then((m) => ({
    default: m.AdminPanel,
  }))
);

interface ContractRecord {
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
}

interface BenefitRecord {
  id: number;
  code: string;
  title: string;
  description: string;
  category: string;
  minTier: SipTier;
  highlightLabel: string;
  eligible: boolean;
  redemption: {
    id: number;
    status: RedemptionStatus;
    requestNote: string;
    requestedAt: string;
  } | null;
}

interface ProjectRecord {
  id: number;
  title: string;
  category: string;
  stage: ProjectStage;
  progress: number;
  sipBenefitApplied: string;
  summary: string;
  createdAt?: string;
  updatedAt: string;
  milestones: {
    id: number;
    title: string;
    completed: boolean;
  }[];
}

interface DashboardPayload {
  member: {
    id: number;
    email: string;
    fullName: string;
    companyName: string;
    documentId: string;
    phone: string;
    role: 'admin' | 'preasociado' | 'asociado';
    sipTier: SipTier;
  };
  contracts: ContractRecord[];
  benefits: BenefitRecord[];
  projects: ProjectRecord[];
}

type PortalSection = 'plan' | 'proyectos' | 'beneficios';
type BenefitFilter = 'all' | 'eligible' | 'active' | 'locked';
type ProjectStageFilter = 'all' | ProjectStage;

interface PortalProps {
  onNavigate: (page: string) => void;
}

// Sesión de prueba SOLO en desarrollo (import.meta.env.DEV). Datos ficticios;
// no consulta la API ni Firebase. En build de producción queda inactiva.
const DEV_PREVIEW_MEMBER: MemberProfile = {
  id: 0,
  uid: null,
  email: 'prueba@prisma.local',
  fullName: 'Asociado de Prueba',
  companyName: 'Empresa Demo SAS',
  documentId: '900.000.000-0',
  phone: '+57 300 000 0000',
  role: 'asociado',
  sipTier: 'plus',
};

const DEV_PREVIEW_DASHBOARD: DashboardPayload = {
  member: DEV_PREVIEW_MEMBER,
  contracts: [
    {
      id: 1,
      memberId: 0,
      folio: 'SIA-2026-DEMO01',
      sipTier: 'plus',
      termsSnapshot:
        'Contrato de prueba (datos ficticios) para visualización del portal.',
      status: 'firmado',
      signatureData: null,
      signedByName: 'Asociado de Prueba',
      signedAt: '2026-01-10T12:00:00.000Z',
      createdAt: '2026-01-10T11:00:00.000Z',
    },
  ],
  benefits: [
    {
      id: 1,
      code: 'DEMO-1',
      title: 'Asesoría 1 a 1 mensual',
      description: 'Sesión técnica periódica (dato de prueba).',
      category: 'Asesoría',
      minTier: 'plus',
      highlightLabel: 'Incluido',
      eligible: true,
      redemption: null,
    },
    {
      id: 2,
      code: 'DEMO-2',
      title: 'Tarifa preferencial en software',
      description: 'Descuento en proyectos activos (dato de prueba).',
      category: 'Descuentos',
      minTier: 'plus',
      highlightLabel: 'Preferencial',
      eligible: true,
      redemption: {
        id: 1,
        status: 'solicitado',
        requestNote: 'Solicitud de prueba',
        requestedAt: '2026-02-01T10:00:00.000Z',
      },
    },
    {
      id: 3,
      code: 'DEMO-3',
      title: 'Dirección técnica continua',
      description: 'Disponible en el nivel Premium (dato de prueba).',
      category: 'Dirección',
      minTier: 'premium',
      highlightLabel: 'Premium',
      eligible: false,
      redemption: null,
    },
  ],
  projects: [
    {
      id: 1,
      title: 'Proyecto demo · Automatización',
      category: 'Software a medida',
      stage: 'construccion',
      progress: 45,
      sipBenefitApplied: 'Tarifa preferencial SIA',
      summary: 'Proyecto ficticio para visualizar el seguimiento de hitos.',
      updatedAt: '2026-02-05T10:00:00.000Z',
      milestones: [
        { id: 1, title: 'Diagnóstico', completed: true },
        { id: 2, title: 'Diseño', completed: false },
      ],
    },
    {
      id: 2,
      title: 'Proyecto demo · Sitio web',
      category: 'Desarrollo web',
      stage: 'descubrimiento',
      progress: 10,
      sipBenefitApplied: '',
      summary: 'Segundo proyecto ficticio.',
      updatedAt: '2026-02-08T10:00:00.000Z',
      milestones: [],
    },
  ],
};

function getInitials(name: string, email: string): string {
  const source = name.trim() || email.trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function formatContractStatusLabel(status: string): string {
  if (status === 'firmado') return 'Firmado y vigente';
  if (status === 'anulado') return 'Anulado';
  return 'Pendiente de firma';
}

export function Portal({ onNavigate }: PortalProps) {
  const {
    firebaseUser: realFirebaseUser,
    member: realMember,
    loading,
    unregisteredEmail,
    authError,
    signInWithGoogle,
    logout,
    refreshProfile,
    authFetch,
  } = useAuth();
  const { showToast } = useToast();

  // Sesión de prueba (solo desarrollo). Reemplaza member/firebaseUser localmente.
  const [devPreview, setDevPreview] = useState(false);
  const member = devPreview ? DEV_PREVIEW_MEMBER : realMember;
  const firebaseUser = devPreview
    ? ({ photoURL: null } as unknown as NonNullable<typeof realFirebaseUser>)
    : realFirebaseUser;
  const handleLogout = () => {
    if (devPreview) {
      setDevPreview(false);
      return;
    }
    handleLogout();
  };

  const [dashboard, setDashboard] = useState<DashboardPayload | null>(null);
  const [dashLoading, setDashLoading] = useState(false);
  const [viewMode, setViewMode] = useState<'portal' | 'admin'>('portal');
  const [activeSection, setActiveSection] = useState<PortalSection>('plan');
  const [avatarBroken, setAvatarBroken] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  useEffect(() => {
    if (feedback) {
      showToast(feedback.type, feedback.message);
    }
  }, [feedback, showToast]);

  // Contract Signature, Onboarding & Inspection State
  const [signatureData, setSignatureData] = useState<string | null>(null);
  const [signedByName, setSignedByName] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [signing, setSigning] = useState(false);
  const [expandedContractId, setExpandedContractId] = useState<number | null>(
    null
  );
  const [onboardingStep, setOnboardingStep] = useState<1 | 2>(1);
  const [showFullPlanPreview, setShowFullPlanPreview] = useState(false);
  const [showSignatureModal, setShowSignatureModal] = useState(false);

  // Self-service Profile Edit State
  const [editingProfile, setEditingProfile] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    fullName: '',
    companyName: '',
    documentId: '',
    phone: '',
  });

  // Benefit Filters & Request Modal State
  const [benefitFilter, setBenefitFilter] = useState<BenefitFilter>('all');
  const [redeemingId, setRedeemingId] = useState<number | null>(null);
  const [activeBenefitModal, setActiveBenefitModal] =
    useState<BenefitRecord | null>(null);
  const [benefitRequestNote, setBenefitRequestNote] = useState('');

  // Project Filter & Request Wizard State
  const [projectStageFilter, setProjectStageFilter] =
    useState<ProjectStageFilter>('all');
  const [showRequestProject, setShowRequestProject] = useState(false);
  const [requestingProject, setRequestingProject] = useState(false);

  // Plan Upgrade State
  const [upgradingTier, setUpgradingTier] = useState(false);

  const loadDashboard = useCallback(async () => {
    if (!member) return;
    if (devPreview) {
      setDashboard(DEV_PREVIEW_DASHBOARD);
      setSignedByName((prev) => prev || DEV_PREVIEW_MEMBER.fullName);
      setProfileForm({
        fullName: DEV_PREVIEW_MEMBER.fullName,
        companyName: DEV_PREVIEW_MEMBER.companyName,
        documentId: DEV_PREVIEW_MEMBER.documentId,
        phone: DEV_PREVIEW_MEMBER.phone,
      });
      return;
    }
    setDashLoading(true);
    try {
      const res = await authFetch('/api/portal/dashboard');
      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload.message || 'Error al cargar el portal.');
      }
      setDashboard(payload as DashboardPayload);
      setSignedByName((prev) => prev || payload.member.fullName);
      setProfileForm({
        fullName: payload.member.fullName ?? '',
        companyName: payload.member.companyName ?? '',
        documentId: payload.member.documentId ?? '',
        phone: payload.member.phone ?? '',
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'No fue posible cargar tu panel SIA.',
      });
    } finally {
      setDashLoading(false);
    }
  }, [authFetch, member, devPreview]);

  useEffect(() => {
    setAvatarBroken(false);
  }, [firebaseUser?.photoURL]);

  useEffect(() => {
    if (member) {
      setViewMode(member.role === 'admin' ? 'admin' : 'portal');
      void loadDashboard();
    } else {
      setDashboard(null);
    }
  }, [member, loadDashboard]);

  useEffect(() => {
    if (!activeBenefitModal && !showSignatureModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveBenefitModal(null);
        setShowSignatureModal(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeBenefitModal, showSignatureModal]);

  const handleSaveOwnProfile = async (event: React.FormEvent) => {
    event.preventDefault();
    if (profileForm.fullName.trim().length < 2) {
      setFeedback({
        type: 'error',
        message: 'Ingresa tu nombre completo (mínimo 2 caracteres).',
      });
      return;
    }

    setSavingProfile(true);
    setFeedback(null);
    try {
      const res = await authFetch('/api/me/profile', {
        method: 'PATCH',
        body: JSON.stringify(profileForm),
      });
      const payload = await res.json();
      if (!res.ok) {
        throw new Error(
          payload.message || 'No se pudieron actualizar tus datos.'
        );
      }
      setEditingProfile(false);
      setSignedByName(profileForm.fullName.trim());
      setFeedback({
        type: 'success',
        message: 'Tus datos de suscripción fueron actualizados.',
      });
      await refreshProfile();
      await loadDashboard();
    } catch (error) {
      setFeedback({
        type: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'No pudimos guardar tus datos en este momento.',
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSignContract = async (contract: ContractRecord) => {
    setFeedback(null);
    if (!acceptedTerms) {
      setFeedback({
        type: 'error',
        message: 'Debes aceptar los términos del contrato virtual.',
      });
      return;
    }
    if (!signatureData) {
      setFeedback({
        type: 'error',
        message: 'Dibuja tu firma manuscrita antes de continuar.',
      });
      return;
    }

    setSigning(true);
    try {
      const res = await authFetch(`/api/contracts/${contract.id}/sign`, {
        method: 'POST',
        body: JSON.stringify({
          signatureData,
          signedByName,
          acceptedTerms,
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload.message || 'No se pudo firmar el contrato.');
      }

      setSignatureData(null);
      setAcceptedTerms(false);
      setShowSignatureModal(false);
      setShowFullPlanPreview(false);
      setOnboardingStep(1);
      setFeedback({
        type: 'success',
        message:
          'Contrato firmado digitalmente. Tu membresía SIA ya se encuentra activa.',
      });
      await refreshProfile();
      await loadDashboard();
    } catch (error) {
      setFeedback({
        type: 'error',
        message:
          error instanceof Error ? error.message : 'Error al procesar firma.',
      });
    } finally {
      setSigning(false);
    }
  };

  const handleRedeemBenefit = async (
    benefitId: number,
    requestNote: string
  ) => {
    setRedeemingId(benefitId);
    setFeedback(null);
    try {
      const res = await authFetch(`/api/benefits/${benefitId}/redeem`, {
        method: 'POST',
        body: JSON.stringify({ requestNote }),
      });
      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload.message || 'No se pudo solicitar el beneficio.');
      }
      setActiveBenefitModal(null);
      setBenefitRequestNote('');
      setFeedback({
        type: 'success',
        message:
          'Solicitud registrada. Nuestro equipo activará este beneficio en tu plan SIA.',
      });
      await loadDashboard();
    } catch (error) {
      setFeedback({
        type: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'No fue posible solicitar el beneficio.',
      });
    } finally {
      setRedeemingId(null);
    }
  };

  const handleRequestProject = async (wizardPayload: {
    title: string;
    category: string;
    sipBenefitApplied: string;
    summary: string;
    milestoneTitles: string[];
  }) => {
    setRequestingProject(true);
    setFeedback(null);
    try {
      const res = await authFetch('/api/projects/request', {
        method: 'POST',
        body: JSON.stringify(wizardPayload),
      });
      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload.message || 'No se pudo registrar el proyecto.');
      }
      setShowRequestProject(false);
      setFeedback({
        type: 'success',
        message:
          'Proyecto lanzado. Ya puedes hacer seguimiento de sus hitos en Mis Proyectos.',
      });
      await loadDashboard();
    } catch (error) {
      setFeedback({
        type: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'No pudimos registrar tu solicitud.',
      });
    } finally {
      setRequestingProject(false);
    }
  };

  const handleUpgradePlan = async (targetTier: SipTier) => {
    setUpgradingTier(true);
    setFeedback(null);
    try {
      const res = await authFetch('/api/plan-upgrade', {
        method: 'POST',
        body: JSON.stringify({ targetTier }),
      });
      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload.message || 'No se pudo generar el ascenso.');
      }
      setActiveSection('plan');
      setFeedback({
        type: 'success',
        message: `Generamos el otrosí virtual (${payload.contract.folio}) para escalar a ${SIA_TIERS[targetTier].name}. Fírmalo aquí en Mi Plan para activarlo.`,
      });
      await loadDashboard();
    } catch (error) {
      setFeedback({
        type: 'error',
        message:
          error instanceof Error ? error.message : 'Error al solicitar ascenso.',
      });
    } finally {
      setUpgradingTier(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 min-h-[55vh] flex items-center justify-center">
        <LoadingSpinner label="Validando tu membresía PRISMA" size="md" />
      </div>
    );
  }

  // 1. Unregistered Google account screen
  if (firebaseUser && unregisteredEmail) {
    return (
      <div className="max-w-[720px] mx-auto px-6 py-20 md:py-28">
        <div className="rounded-[32px] bg-[#F5F5F7] border border-[#E8E8ED] p-8 md:p-12 text-center">
          <span className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-white border border-[#E8E8ED] mb-6">
            <ShieldCheck className="w-6 h-6 text-[#FF2FA8]" />
          </span>
          <h1 className="text-[28px] md:text-[36px] font-bold tracking-[-0.03em] text-[#0B0B0D] mb-4">
            Cuenta aún no habilitada en SIA
          </h1>
          <p className="text-[16px] leading-relaxed text-[#424245] mb-3">
            El correo{' '}
            <strong className="text-[#0B0B0D]">{unregisteredEmail}</strong>{' '}
            todavía no figura en nuestra base de preasociados o asociados.
          </p>
          <p className="text-[15px] leading-relaxed text-[#6E6E73] mb-8">
            En PRISMA habilitamos cada cuenta personalmente al momento de iniciar
            tu vinculación SIA y emitir tu contrato virtual.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('contacto')}
              className="h-12 px-7 rounded-full brand-gradient text-[#0B0B0D] font-bold text-[15px] cursor-pointer whitespace-nowrap"
            >
              Solicitar vinculación SIA
            </button>
            <button
              type="button"
              onClick={() => handleLogout()}
              className="h-12 px-6 rounded-full bg-white border border-[#E8E8ED] text-[#0B0B0D] font-semibold text-[14px] cursor-pointer whitespace-nowrap"
            >
              Cambiar de cuenta
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 2. Unauthenticated Login Screen
  if (!firebaseUser || !member) {
    return (
      <div className="max-w-[1160px] mx-auto px-6 md:px-12 py-16 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          <div>
            <span className="text-[12px] font-bold uppercase tracking-[0.16em] text-[#FF2FA8] block mb-4">
              Portal de Asociados · SIA
            </span>
            <h1 className="text-[40px] md:text-[58px] font-bold tracking-[-0.04em] leading-[1.02] text-[#0B0B0D] mb-5 text-balance">
              Tu plan, tu contrato y tus proyectos en un solo lugar
              <span className="text-[#FF2FA8]">.</span>
            </h1>
            <p className="text-[17px] leading-relaxed text-[#424245] mb-8">
              Ingresa con el correo registrado por el equipo de PRISMA al momento
              de tu vinculación como preasociado o asociado.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-[#F5F5F7] p-4 border border-[#E8E8ED]">
                <p className="text-[14px] font-bold text-[#0B0B0D] mb-1">
                  Contrato virtual inmediato
                </p>
                <p className="text-[13px] text-[#6E6E73]">
                  Firma digital en pantalla y descarga de PDF oficial con folio.
                </p>
              </div>
              <div className="rounded-2xl bg-[#F5F5F7] p-4 border border-[#E8E8ED]">
                <p className="text-[14px] font-bold text-[#0B0B0D] mb-1">
                  Beneficios y proyectos SIA
                </p>
                <p className="text-[13px] text-[#6E6E73]">
                  Claridad total de tu nivel Essential, Plus o Premium en vivo.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-[32px] bg-white border border-[#E8E8ED] p-8 md:p-11 shadow-[0_24px_64px_-24px_rgba(11,11,13,0.12)]">
            <h2 className="text-[24px] font-bold tracking-[-0.02em] text-[#0B0B0D] mb-2">
              Iniciar sesión en Portal SIA
            </h2>
            <p className="text-[14px] text-[#6E6E73] mb-7">
              Acceso protegido con verificación de identidad Google para cuentas
              habilitadas por PRISMA.
            </p>

            {authError && (
              <div className="mb-5 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 text-[13px] font-medium text-[#991B1B]">
                {authError}
              </div>
            )}

            {/* Login con Google desactivado temporalmente (modo visualización). Reactivar onClick={() => void signInWithGoogle()} al retomar el acceso. */}
            <button
              type="button"
              disabled
              aria-disabled="true"
              className="w-full h-14 px-6 rounded-full bg-[#0B0B0D] text-white font-semibold text-[15px] flex items-center justify-center gap-3 opacity-40 cursor-not-allowed"
            >
              <span className="w-6 h-6 rounded-full bg-white text-[#0B0B0D] font-bold text-[13px] flex items-center justify-center">
                G
              </span>
              <span>Acceso con Google deshabilitado temporalmente</span>
            </button>
            {import.meta.env.DEV && (
              <button
                type="button"
                onClick={() => setDevPreview(true)}
                className="mt-3 w-full h-12 px-6 rounded-full border border-[#0B0B0D] text-[#0B0B0D] font-semibold text-[14px] cursor-pointer"
              >
                Entrar en modo prueba (solo desarrollo)
              </button>
            )}

            <div className="mt-7 pt-6 border-t border-[#E8E8ED] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[13px] text-[#6E6E73]">
              <span>¿Aún no eres preasociado?</span>
              <button
                type="button"
                onClick={() => onNavigate('contacto')}
                className="font-semibold text-[#0B0B0D] hover:text-[#FF2FA8] inline-flex items-center gap-1 cursor-pointer"
              >
                Solicitar ingreso al SIA <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 3. Admin Console View when selected
  if (member.role === 'admin' && viewMode === 'admin') {
    return (
      <>
        <AdminModeBar
          viewMode={viewMode}
          onChangeMode={setViewMode}
          adminEmail={member.email}
        />
        <Suspense
          fallback={
            <div className="max-w-[1440px] mx-auto px-6 md:px-12 min-h-[55vh] flex items-center justify-center">
              <LoadingSpinner label="Cargando Consola Admin" size="md" />
            </div>
          }
        >
          <AdminPanel
            adminEmail={member.email}
            onSwitchToPortal={() => setViewMode('portal')}
            onLogout={() => handleLogout()}
          />
        </Suspense>
      </>
    );
  }

  // 4. Authenticated Member Portal (Spotify-Premium-inspired sidebar + dynamic center)
  const profile = dashboard?.member ?? member;
  const activeTierMeta = SIA_TIERS[profile.sipTier] ?? SIA_TIERS.plus;
  const contractsList = dashboard?.contracts ?? [];
  const benefitsList = dashboard?.benefits ?? [];
  const projectsList = dashboard?.projects ?? [];

  const pendingContract = contractsList.find(
    (c) => c.status === 'pendiente_firma'
  );
  const latestSignedContract = contractsList.find(
    (c) => c.status === 'firmado'
  );
  const nextUpgradeTier: SipTier | null =
    profile.sipTier === 'essential'
      ? 'plus'
      : profile.sipTier === 'plus'
        ? 'premium'
        : null;

  const eligibleBenefitsCount = benefitsList.filter((b) => b.eligible).length;
  const activeRedemptionsCount = benefitsList.filter(
    (b) => b.redemption !== null
  ).length;

  const filteredBenefits = benefitsList.filter((b) => {
    if (benefitFilter === 'eligible') return b.eligible;
    if (benefitFilter === 'active') return b.redemption !== null;
    if (benefitFilter === 'locked') return !b.eligible;
    return true;
  });

  const filteredProjects = projectsList.filter((p) =>
    projectStageFilter === 'all' ? true : p.stage === projectStageFilter
  );

  const navItems: {
    id: PortalSection;
    label: string;
    meta: string;
    icon: typeof Crown;
  }[] = [
    {
      id: 'plan',
      label: 'Mi Plan',
      meta: activeTierMeta.name.replace('SIA ', ''),
      icon: Crown,
    },
    {
      id: 'proyectos',
      label: 'Mis Proyectos',
      meta: String(projectsList.length),
      icon: FolderKanban,
    },
    {
      id: 'beneficios',
      label: 'Mis Beneficios',
      meta: `${eligibleBenefitsCount}/${benefitsList.length}`,
      icon: Sparkles,
    },
  ];

  const isPreasociado = profile.role === 'preasociado';
  const subscriptionStatusText = pendingContract
    ? isPreasociado
      ? 'Activación pendiente de firma'
      : 'Otrosí de ascenso pendiente'
    : latestSignedContract
      ? 'Suscripción activa y vigente'
      : 'Membresía habilitada';

  const isFocusedPreasociadoOnboarding = Boolean(
    isPreasociado && pendingContract
  );
  const showFullPlanSections =
    !isFocusedPreasociadoOnboarding || showFullPlanPreview;

  return (
    <>
      {member.role === 'admin' && (
        <AdminModeBar
          viewMode={viewMode}
          onChangeMode={setViewMode}
          adminEmail={member.email}
        />
      )}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 py-8 md:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-[276px_1fr] gap-8 items-start">
          {/* LEFT SIDEBAR NAVIGATION (Spotify Premium Member Hub style) */}
          <aside className="rounded-[24px] bg-[#121216] text-white border border-[#24242C] p-5 lg:sticky lg:top-[92px] flex flex-col justify-between gap-6">
          <div>
            {/* Logged-in Member Identity Header */}
            <div className="flex items-center gap-3.5 pb-5 mb-5 border-b border-white/10">
              {firebaseUser.photoURL && !avatarBroken ? (
                <img
                  src={firebaseUser.photoURL}
                  alt={`Foto de ${profile.fullName}`}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarBroken(true)}
                  className="w-11 h-11 rounded-full object-cover border border-white/15 shrink-0"
                />
              ) : (
                <div className="w-11 h-11 rounded-full brand-gradient text-[#0B0B0D] font-bold text-[14px] flex items-center justify-center shrink-0">
                  {getInitials(profile.fullName, profile.email)}
                </div>
              )}

              <div className="min-w-0">
                <p className="text-[14px] font-semibold text-white truncate">
                  {profile.fullName}
                </p>
                <p className="text-[12px] text-white/65 truncate">
                  {profile.companyName || profile.email}
                </p>
              </div>
            </div>

            {/* Active Plan Summary Strip inside Sidebar */}
            <div className="mb-5 pb-5 border-b border-white/10 flex items-center justify-between gap-2 text-[12px]">
              <span className="text-white/60">Nivel SIA</span>
              <span
                className="font-semibold tracking-tight whitespace-nowrap"
                style={{ color: activeTierMeta.accentHex }}
              >
                {activeTierMeta.name}
              </span>
            </div>

            {/* Primary Portal Navigation: Mi Plan / Mis Proyectos / Mis Beneficios */}
            <nav
              aria-label="Navegación del portal SIA"
              className="flex flex-row lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0"
            >
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setActiveSection(item.id)}
                    className={`h-11 px-3.5 rounded-xl text-[13px] font-semibold flex items-center justify-between gap-3 cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white text-[#0B0B0D]'
                        : 'text-white/75 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </span>
                    <span
                      className={`text-[12px] font-mono tabular-nums ${
                        active ? 'text-[#424245]' : 'text-white/55'
                      }`}
                    >
                      {item.meta}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Account Actions */}
          <div className="pt-4 border-t border-white/10 flex flex-row lg:flex-col gap-2">
            {member.role === 'admin' && (
              <button
                type="button"
                onClick={() => setViewMode('admin')}
                className="flex-1 h-10 px-4 rounded-full bg-[#FF2FA8] text-[#0B0B0D] text-[13px] font-bold cursor-pointer whitespace-nowrap shrink-0"
              >
                Consola Admin
              </button>
            )}
            <button
              type="button"
              onClick={() => handleLogout()}
              className="h-10 px-4 rounded-full border border-white/15 bg-white/5 hover:bg-white/10 text-[13px] font-semibold text-white inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Cerrar sesión
            </button>
          </div>
        </aside>

        {/* DYNAMIC CENTRAL WORKSPACE */}
        <div className="min-w-0 flex flex-col gap-7">
          {/* Workspace Context Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E8E8ED]">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-[12px] font-semibold text-[#6E6E73]">
                <span>Portal SIA</span>
                <span aria-hidden="true">/</span>
                <span>
                  {activeSection === 'plan'
                    ? 'Mi Plan'
                    : activeSection === 'proyectos'
                      ? 'Mis Proyectos'
                      : 'Mis Beneficios'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-[#0B0B0D]">
                  {isPreasociado ? 'Preasociado' : 'Asociado'}
                </span>
              </div>
              <h1 className="text-[28px] md:text-[36px] font-bold tracking-[-0.03em] text-[#0B0B0D] mt-1">
                {activeSection === 'plan'
                  ? `Hola, ${profile.fullName.split(' ')[0]}`
                  : activeSection === 'proyectos'
                    ? 'Mis Proyectos SIA'
                    : 'Mis Beneficios SIA'}
                <span className="text-[#FF2FA8]">.</span>
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {activeSection === 'proyectos' && (
                <button
                  type="button"
                  onClick={() => setShowRequestProject(!showRequestProject)}
                  className="h-10 px-5 rounded-full brand-gradient text-[#0B0B0D] text-[13px] font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  {showRequestProject
                    ? 'Cerrar formulario'
                    : 'Solicitar proyecto'}
                </button>
              )}
              <button
                type="button"
                onClick={() => void loadDashboard()}
                disabled={dashLoading}
                className="h-10 px-4 rounded-full border border-[#E8E8ED] bg-white text-[13px] font-semibold text-[#0B0B0D] hover:border-[#0B0B0D]/30 inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${dashLoading ? 'animate-spin' : ''}`}
                />
                Actualizar
              </button>
            </div>
          </div>

          {feedback && (
            <div
              role="status"
              className={`rounded-2xl px-5 py-3.5 text-[14px] font-medium border flex items-center justify-between gap-4 ${
                feedback.type === 'success'
                  ? 'bg-[#F0FDF4] text-[#166534] border-[#BBF7D0]'
                  : 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]'
              }`}
            >
              <span>{feedback.message}</span>
              <button
                type="button"
                aria-label="Cerrar aviso"
                onClick={() => setFeedback(null)}
                className="p-1 rounded-lg hover:bg-black/5 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {dashLoading && !dashboard ? (
            <div className="flex flex-col gap-5" aria-busy="true">
              <div className="h-56 rounded-[32px] bg-[#F5F5F7] animate-pulse" />
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[0, 1, 2, 3].map((slot) => (
                  <div
                    key={slot}
                    className="h-24 rounded-2xl bg-[#F5F5F7] animate-pulse"
                  />
                ))}
              </div>
              <div className="h-44 rounded-[24px] bg-[#F5F5F7] animate-pulse" />
            </div>
          ) : (
            <>
              {/* ============================================================ */}
              {/* VIEW 1: MI PLAN (Onboarding guiado o Dashboard SIA)          */}
              {/* ============================================================ */}
              {activeSection === 'plan' && (
                <div className="flex flex-col gap-7">
                  {/* CASE A: Focused 2-step Onboarding for Preasociado with pending contract */}
                  {isFocusedPreasociadoOnboarding && pendingContract && (
                    <section className="rounded-[32px] bg-[#F5F5F7] border border-[#E8E8ED] p-6 md:p-8">
                      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E4E4EA] mb-6">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-[12px] font-semibold text-[#9A3412] mb-1.5">
                            <FileCheck2 className="w-4 h-4" />
                            <span>
                              Activación inicial SIA · Paso {onboardingStep} de 2
                            </span>
                          </div>
                          <h2 className="text-[24px] md:text-[30px] font-bold tracking-[-0.02em] text-[#0B0B0D]">
                            {onboardingStep === 1
                              ? 'Revisa tus datos y cláusulas'
                              : 'Firma digital y activa tu plan'}{' '}
                            ·{' '}
                            <span className="font-mono text-[18px] text-[#6E6E73] tabular-nums">
                              {pendingContract.folio}
                            </span>
                          </h2>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <div className="inline-flex items-center p-1 rounded-full bg-white border border-[#E8E8ED]">
                            <button
                              type="button"
                              onClick={() => setOnboardingStep(1)}
                              className={`h-8 px-3.5 rounded-full text-[12px] font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                                onboardingStep === 1
                                  ? 'bg-[#0B0B0D] text-white'
                                  : 'text-[#6E6E73] hover:text-[#0B0B0D]'
                              }`}
                            >
                              01 Revisar
                            </button>
                            <button
                              type="button"
                              onClick={() => setOnboardingStep(2)}
                              className={`h-8 px-3.5 rounded-full text-[12px] font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                                onboardingStep === 2
                                  ? 'bg-[#0B0B0D] text-white'
                                  : 'text-[#6E6E73] hover:text-[#0B0B0D]'
                              }`}
                            >
                              02 Firmar
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              void downloadVirtualContractPdf({
                                folio: pendingContract.folio,
                                sipTier: pendingContract.sipTier,
                                status: pendingContract.status,
                                termsSnapshot: pendingContract.termsSnapshot,
                                signatureData: pendingContract.signatureData,
                                signedByName: pendingContract.signedByName,
                                signedAt: pendingContract.signedAt,
                                createdAt: pendingContract.createdAt,
                                memberName: profile.fullName,
                                memberEmail: profile.email,
                                companyName: profile.companyName,
                                documentId: profile.documentId,
                              }).catch(() =>
                                setFeedback({
                                  type: 'error',
                                  message:
                                    'No fue posible generar el PDF en este momento.',
                                })
                              )
                            }
                            className="h-10 px-4 rounded-full bg-white border border-[#D4D4DB] text-[13px] font-semibold text-[#0B0B0D] inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
                          >
                            <Download className="w-4 h-4" />
                            Borrador PDF
                          </button>
                        </div>
                      </div>

                      {onboardingStep === 1 ? (
                        <div className="flex flex-col gap-6">
                          {/* Step 1A: Quick inline verification/completion of holder info */}
                          <div className="rounded-[24px] bg-white border border-[#E8E8ED] p-6">
                            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                              <div>
                                <span className="text-[12px] font-semibold text-[#6E6E73] block">
                                  Titular del contrato ·{' '}
                                  {SIA_TIERS[pendingContract.sipTier]?.name}
                                </span>
                                <h3 className="text-[18px] font-bold text-[#0B0B0D]">
                                  Confirma o completa tus datos antes de firmar
                                </h3>
                              </div>
                              <button
                                type="button"
                                onClick={() => setEditingProfile((prev) => !prev)}
                                className="h-9 px-4 rounded-full border border-[#E8E8ED] hover:border-[#0B0B0D] text-[12px] font-semibold text-[#0B0B0D] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                {editingProfile
                                  ? 'Cerrar edición'
                                  : 'Editar datos'}
                              </button>
                            </div>

                            {editingProfile ? (
                              <form
                                onSubmit={(e) => void handleSaveOwnProfile(e)}
                                className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2"
                              >
                                <div>
                                  <label className="block text-[12px] font-semibold text-[#6E6E73] mb-1">
                                    Nombre completo
                                  </label>
                                  <input
                                    type="text"
                                    required
                                    value={profileForm.fullName}
                                    onChange={(e) =>
                                      setProfileForm((p) => ({
                                        ...p,
                                        fullName: e.target.value,
                                      }))
                                    }
                                    className="w-full h-10 px-3.5 rounded-xl bg-[#F5F5F7] border border-[#D4D4DB] text-[14px] text-[#0B0B0D]"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[12px] font-semibold text-[#6E6E73] mb-1">
                                    Empresa / Negocio
                                  </label>
                                  <input
                                    type="text"
                                    placeholder="Ej. Mi Empresa SAS"
                                    value={profileForm.companyName}
                                    onChange={(e) =>
                                      setProfileForm((p) => ({
                                        ...p,
                                        companyName: e.target.value,
                                      }))
                                    }
                                    className="w-full h-10 px-3.5 rounded-xl bg-[#F5F5F7] border border-[#D4D4DB] text-[14px] text-[#0B0B0D]"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[12px] font-semibold text-[#6E6E73] mb-1">
                                    Cédula o NIT
                                  </label>
                                  <input
                                    type="text"
                                    placeholder="Ej. 900.123.456-7"
                                    value={profileForm.documentId}
                                    onChange={(e) =>
                                      setProfileForm((p) => ({
                                        ...p,
                                        documentId: e.target.value,
                                      }))
                                    }
                                    className="w-full h-10 px-3.5 rounded-xl bg-[#F5F5F7] border border-[#D4D4DB] text-[14px] text-[#0B0B0D]"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[12px] font-semibold text-[#6E6E73] mb-1">
                                    WhatsApp / Teléfono
                                  </label>
                                  <input
                                    type="tel"
                                    placeholder="+57 300 000 0000"
                                    value={profileForm.phone}
                                    onChange={(e) =>
                                      setProfileForm((p) => ({
                                        ...p,
                                        phone: e.target.value,
                                      }))
                                    }
                                    className="w-full h-10 px-3.5 rounded-xl bg-[#F5F5F7] border border-[#D4D4DB] text-[14px] text-[#0B0B0D]"
                                  />
                                </div>
                                <div className="sm:col-span-2 flex flex-wrap gap-2.5 pt-1">
                                  <button
                                    type="submit"
                                    disabled={savingProfile}
                                    className="h-10 px-5 rounded-full bg-[#0B0B0D] text-white text-[13px] font-semibold cursor-pointer disabled:opacity-50"
                                  >
                                    {savingProfile
                                      ? 'Guardando...'
                                      : 'Guardar mis datos'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditingProfile(false)}
                                    className="h-10 px-4 rounded-full border border-[#E8E8ED] text-[13px] font-semibold text-[#0B0B0D] cursor-pointer"
                                  >
                                    Cancelar
                                  </button>
                                </div>
                              </form>
                            ) : (
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-[13px]">
                                <div className="rounded-2xl bg-[#F5F5F7] px-4 py-3">
                                  <span className="text-[#6E6E73] block text-[11px] font-semibold">
                                    Titular
                                  </span>
                                  <strong className="text-[#0B0B0D] block truncate mt-0.5">
                                    {profile.fullName}
                                  </strong>
                                </div>
                                <div className="rounded-2xl bg-[#F5F5F7] px-4 py-3">
                                  <span className="text-[#6E6E73] block text-[11px] font-semibold">
                                    Empresa
                                  </span>
                                  <strong className="text-[#0B0B0D] block truncate mt-0.5">
                                    {profile.companyName || 'Por registrar'}
                                  </strong>
                                </div>
                                <div className="rounded-2xl bg-[#F5F5F7] px-4 py-3">
                                  <span className="text-[#6E6E73] block text-[11px] font-semibold">
                                    Documento / NIT
                                  </span>
                                  <strong className="font-mono text-[#0B0B0D] block truncate mt-0.5 tabular-nums">
                                    {profile.documentId || 'Por registrar'}
                                  </strong>
                                </div>
                                <div className="rounded-2xl bg-[#F5F5F7] px-4 py-3">
                                  <span className="text-[#6E6E73] block text-[11px] font-semibold">
                                    Teléfono
                                  </span>
                                  <strong className="font-mono text-[#0B0B0D] block truncate mt-0.5 tabular-nums">
                                    {profile.phone || 'Por registrar'}
                                  </strong>
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Step 1B: Full Readable Contract Clauses */}
                          <div className="rounded-[24px] bg-white border border-[#E8E8ED] p-6 md:p-7">
                            <span className="text-[12px] font-semibold text-[#6E6E73] block mb-2">
                              Texto completo del contrato virtual
                            </span>
                            <div className="whitespace-pre-line text-[14px] leading-[1.7] text-[#323236]">
                              {pendingContract.termsSnapshot}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-4">
                            <p className="text-[13px] text-[#6E6E73]">
                              Al continuar podrás dibujar tu firma digital en
                              pantalla.
                            </p>
                            <button
                              type="button"
                              onClick={() => setOnboardingStep(2)}
                              className="h-12 px-7 rounded-full brand-gradient text-[#0B0B0D] font-bold text-[15px] inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                            >
                              <span>Continuar a firma digital</span>
                              <ArrowRight className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 xl:grid-cols-[0.85fr_1.15fr] gap-6 items-start">
                          {/* Step 2 Left: Compact Summary & Back Action */}
                          <div className="rounded-[24px] bg-white border border-[#E8E8ED] p-6 flex flex-col gap-4">
                            <div>
                              <span className="text-[12px] font-semibold text-[#6E6E73] block">
                                Resumen de activación
                              </span>
                              <h3 className="text-[20px] font-bold text-[#0B0B0D] mt-1">
                                {SIA_TIERS[pendingContract.sipTier]?.name}
                              </h3>
                              <p className="text-[13px] text-[#6E6E73] mt-1">
                                {SIA_TIERS[pendingContract.sipTier]?.summary}
                              </p>
                            </div>

                            <div className="rounded-2xl bg-[#F5F5F7] p-4 flex flex-col gap-2 text-[13px]">
                              <div className="flex justify-between gap-3">
                                <span className="text-[#6E6E73]">Folio</span>
                                <span className="font-mono font-bold text-[#0B0B0D]">
                                  {pendingContract.folio}
                                </span>
                              </div>
                              <div className="flex justify-between gap-3">
                                <span className="text-[#6E6E73]">Titular</span>
                                <span className="font-semibold text-[#0B0B0D] text-right">
                                  {profile.fullName}
                                </span>
                              </div>
                              <div className="flex justify-between gap-3">
                                <span className="text-[#6E6E73]">ID / NIT</span>
                                <span className="font-mono text-[#0B0B0D]">
                                  {profile.documentId || 'Por registrar'}
                                </span>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => setOnboardingStep(1)}
                              className="h-10 px-4 rounded-full border border-[#E8E8ED] hover:border-[#0B0B0D] text-[13px] font-semibold text-[#0B0B0D] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <ArrowLeft className="w-3.5 h-3.5" />
                              Volver a revisar datos y cláusulas
                            </button>
                          </div>

                          {/* Step 2 Right: Signature Pad & Activation */}
                          <div className="rounded-[24px] bg-white border border-[#E8E8ED] p-6 md:p-7 flex flex-col gap-5">
                            <div>
                              <h3 className="text-[19px] font-bold text-[#0B0B0D]">
                                Firma digital en pantalla
                              </h3>
                              <p className="text-[13px] text-[#6E6E73] mt-1">
                                Dibuja tu firma manuscrita para activar tu
                                membresía y desbloquear tu portal completo.
                              </p>
                            </div>

                            <div>
                              <label className="block text-[12px] font-semibold text-[#6E6E73] mb-1.5">
                                Nombre del firmante
                              </label>
                              <input
                                type="text"
                                value={signedByName}
                                onChange={(e) =>
                                  setSignedByName(e.target.value)
                                }
                                className="w-full h-11 px-4 rounded-2xl bg-[#F5F5F7] border border-[#D4D4DB] text-[14px] text-[#0B0B0D]"
                              />
                            </div>

                            <SignaturePad
                              onChange={setSignatureData}
                              disabled={signing}
                              signerName={signedByName || profile.fullName}
                            />

                            <label className="flex items-start gap-3 text-[13px] text-[#424245] cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={acceptedTerms}
                                onChange={(e) =>
                                  setAcceptedTerms(e.target.checked)
                                }
                                className="mt-0.5 w-4 h-4 accent-[#FF2FA8]"
                              />
                              <span>
                                He leído las cláusulas del nivel{' '}
                                <strong>
                                  {SIA_TIERS[pendingContract.sipTier]?.name}
                                </strong>{' '}
                                y acepto vincularme digitalmente bajo estos
                                términos.
                              </span>
                            </label>

                            <button
                              type="button"
                              disabled={signing}
                              onClick={() =>
                                void handleSignContract(pendingContract)
                              }
                              className="w-full h-12 px-6 rounded-full brand-gradient text-[#0B0B0D] font-bold text-[15px] cursor-pointer disabled:opacity-50"
                            >
                              {signing
                                ? 'Registrando firma...'
                                : 'Firmar y activar membresía'}
                            </button>
                          </div>
                        </div>
                      )}
                    </section>
                  )}

                  {isFocusedPreasociadoOnboarding && (
                    <div className="flex items-center justify-center">
                      <button
                        type="button"
                        onClick={() => setShowFullPlanPreview((prev) => !prev)}
                        className="h-10 px-5 rounded-full bg-[#F5F5F7] hover:bg-[#E8E8ED] border border-[#E8E8ED] text-[13px] font-semibold text-[#0B0B0D] inline-flex items-center gap-2 cursor-pointer transition-colors"
                      >
                        {showFullPlanPreview ? (
                          <>
                            <ChevronUp className="w-4 h-4" />
                            Ocultar vista previa del resumen de plan
                          </>
                        ) : (
                          <>
                            <ChevronDown className="w-4 h-4" />
                            Ver resumen completo del plan (opcional)
                          </>
                        )}
                      </button>
                    </div>
                  )}

                  {/* CASE B: Compact Banner for Active Member Upgrade Otrosí */}
                  {!isPreasociado && pendingContract && (
                    <section className="rounded-[24px] bg-[#FFF7ED] border border-[#FED7AA] p-5 md:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 text-[12px] font-semibold text-[#9A3412] mb-1">
                          <FileCheck2 className="w-4 h-4" />
                          <span>Otrosí de ascenso pendiente de firma</span>
                        </div>
                        <p className="text-[16px] font-bold text-[#0B0B0D]">
                          Escalar a {SIA_TIERS[pendingContract.sipTier]?.name} ·{' '}
                          <span className="font-mono text-[14px] text-[#6E6E73]">
                            {pendingContract.folio}
                          </span>
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => setShowSignatureModal(true)}
                          className="h-10 px-5 rounded-full bg-[#0B0B0D] text-white text-[13px] font-semibold cursor-pointer whitespace-nowrap"
                        >
                          Revisar y firmar ahora
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void downloadVirtualContractPdf({
                              folio: pendingContract.folio,
                              sipTier: pendingContract.sipTier,
                              status: pendingContract.status,
                              termsSnapshot: pendingContract.termsSnapshot,
                              signatureData: pendingContract.signatureData,
                              signedByName: pendingContract.signedByName,
                              signedAt: pendingContract.signedAt,
                              createdAt: pendingContract.createdAt,
                              memberName: profile.fullName,
                              memberEmail: profile.email,
                              companyName: profile.companyName,
                              documentId: profile.documentId,
                            }).catch(() =>
                              setFeedback({
                                type: 'error',
                                message:
                                  'No fue posible generar el PDF en este momento.',
                              })
                            )
                          }
                          className="h-10 px-4 rounded-full bg-white border border-[#FED7AA] text-[13px] font-semibold text-[#0B0B0D] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Borrador PDF
                        </button>
                      </div>
                    </section>
                  )}

                  {showFullPlanSections && (
                    <>
                      {/* Spotify-Premium-Style Subscription Hero Card */}
                      <section
                        className={`relative overflow-hidden rounded-[32px] p-7 md:p-10 ${activeTierMeta.surfaceClass} shadow-[0_24px_64px_-24px_rgba(11,11,13,0.35)]`}
                      >
                    {profile.sipTier === 'premium' && (
                      <div className="pointer-events-none absolute -right-20 -top-20 w-72 h-72 rounded-full bg-[#FF2FA8]/20 blur-3xl" />
                    )}

                    <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-7">
                      <div className="max-w-[650px]">
                        <div className="flex flex-wrap items-center gap-2.5 text-[12px] font-semibold text-white/80 mb-3">
                          <span className="inline-flex items-center gap-1.5 text-white">
                            <Crown className="w-3.5 h-3.5" />
                            {subscriptionStatusText}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{activeTierMeta.rhythmLabel}</span>
                        </div>

                        <h2 className="text-[34px] md:text-[48px] font-bold tracking-[-0.04em] leading-[1.03] text-white mb-3 text-balance">
                          {activeTierMeta.name}
                        </h2>
                        <p className="text-[15px] md:text-[17px] leading-relaxed text-white/85">
                          {activeTierMeta.summary}
                        </p>
                      </div>

                      <div className="flex flex-col sm:flex-row xl:flex-col gap-3 shrink-0">
                        {latestSignedContract && (
                          <button
                            type="button"
                            onClick={() =>
                              void downloadVirtualContractPdf({
                                folio: latestSignedContract.folio,
                                sipTier: latestSignedContract.sipTier,
                                status: latestSignedContract.status,
                                termsSnapshot:
                                  latestSignedContract.termsSnapshot,
                                signatureData:
                                  latestSignedContract.signatureData,
                                signedByName: latestSignedContract.signedByName,
                                signedAt: latestSignedContract.signedAt,
                                createdAt: latestSignedContract.createdAt,
                                memberName: profile.fullName,
                                memberEmail: profile.email,
                                companyName: profile.companyName,
                                documentId: profile.documentId,
                              }).catch(() =>
                                setFeedback({
                                  type: 'error',
                                  message: 'No fue posible generar el PDF en este momento.',
                                })
                              )
                            }
                            className="h-11 px-6 rounded-full bg-white text-[#0B0B0D] font-bold text-[13px] inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
                          >
                            <Download className="w-4 h-4" />
                            Descargar contrato PDF
                          </button>
                        )}

                        {nextUpgradeTier && !pendingContract && (
                          <button
                            type="button"
                            disabled={upgradingTier}
                            onClick={() =>
                              void handleUpgradePlan(nextUpgradeTier)
                            }
                            className="h-11 px-6 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md text-white font-semibold text-[13px] inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0 border border-white/25"
                          >
                            <ArrowUpRight className="w-4 h-4" />
                            {upgradingTier
                              ? 'Generando otrosí...'
                              : `Escalar a ${SIA_TIERS[nextUpgradeTier].name}`}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Integrated Logged-in Holder & Subscription Metadata Footer */}
                    <div className="relative z-10 mt-7 pt-5 border-t border-white/15 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-white/80">
                      <span>Titular: {profile.fullName}</span>
                      {profile.companyName && (
                        <span>Empresa: {profile.companyName}</span>
                      )}
                      {latestSignedContract && (
                        <span className="font-mono tabular-nums">
                          Folio: {latestSignedContract.folio}
                        </span>
                      )}
                      {latestSignedContract?.signedAt && (
                        <span className="tabular-nums">
                          Activado el{' '}
                          {new Date(
                            latestSignedContract.signedAt
                          ).toLocaleDateString('es-CO')}
                        </span>
                      )}
                    </div>
                  </section>

                  {/* 4-Column Subscription & Performance Summary Strip */}
                  <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="rounded-2xl bg-[#F5F5F7] border border-[#E8E8ED] p-5">
                      <span className="text-[12px] font-semibold text-[#6E6E73] block mb-1">
                        Plan actual
                      </span>
                      <p className="text-[20px] font-bold tracking-tight text-[#0B0B0D]">
                        {activeTierMeta.name}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-[#F5F5F7] border border-[#E8E8ED] p-5">
                      <span className="text-[12px] font-semibold text-[#6E6E73] block mb-1">
                        Hitos cumplidos
                      </span>
                      <p className="text-[20px] font-bold tracking-tight text-[#0B0B0D] tabular-nums">
                        {projectsList.reduce(
                          (sum, p) =>
                            sum +
                            p.milestones.filter((m) => m.completed).length,
                          0
                        )}
                        /
                        {projectsList.reduce(
                          (sum, p) => sum + p.milestones.length,
                          0
                        )}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-[#F5F5F7] border border-[#E8E8ED] p-5">
                      <span className="text-[12px] font-semibold text-[#6E6E73] block mb-1">
                        Respuesta SLA
                      </span>
                      <p className="text-[20px] font-bold tracking-tight text-[#0B0B0D] tabular-nums">
                        {profile.sipTier === 'premium'
                          ? '< 2 h hábiles'
                          : profile.sipTier === 'plus'
                            ? '< 8 h hábiles'
                            : '< 24 h hábiles'}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-[#F5F5F7] border border-[#E8E8ED] p-5">
                      <span className="text-[12px] font-semibold text-[#6E6E73] block mb-1">
                        Contratos registrados
                      </span>
                      <p className="text-[20px] font-bold tracking-tight text-[#0B0B0D] tabular-nums">
                        {contractsList.length}
                      </p>
                    </div>
                  </section>

                  {/* Logged-In Member Account Profile + Tier Clauses */}
                  <section className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                    <div className="rounded-[24px] bg-white border border-[#E8E8ED] p-6 md:p-7">
                      <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
                        <div>
                          <span className="text-[12px] font-semibold text-[#6E6E73] block mb-1">
                            Titular vinculado
                          </span>
                          <h3 className="text-[20px] font-bold text-[#0B0B0D]">
                            Datos de tu suscripción
                          </h3>
                        </div>

                        <button
                          type="button"
                          onClick={() => setEditingProfile((prev) => !prev)}
                          className="h-9 px-3.5 rounded-full border border-[#E8E8ED] hover:border-[#0B0B0D] text-[12px] font-semibold text-[#0B0B0D] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          {editingProfile ? 'Cancelar' : 'Editar datos'}
                        </button>
                      </div>

                      {editingProfile ? (
                        <form
                          onSubmit={(e) => void handleSaveOwnProfile(e)}
                          className="grid grid-cols-1 sm:grid-cols-2 gap-3.5"
                        >
                          <div className="sm:col-span-2">
                            <label className="block text-[12px] font-semibold text-[#6E6E73] mb-1">
                              Nombre completo
                            </label>
                            <input
                              type="text"
                              required
                              value={profileForm.fullName}
                              onChange={(e) =>
                                setProfileForm((p) => ({
                                  ...p,
                                  fullName: e.target.value,
                                }))
                              }
                              className="w-full h-10 px-3.5 rounded-xl bg-[#F5F5F7] border border-[#D4D4DB] text-[14px] text-[#0B0B0D]"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="block text-[12px] font-semibold text-[#6E6E73] mb-1">
                              Empresa / Negocio
                            </label>
                            <input
                              type="text"
                              placeholder="Ej. Mi Empresa SAS"
                              value={profileForm.companyName}
                              onChange={(e) =>
                                setProfileForm((p) => ({
                                  ...p,
                                  companyName: e.target.value,
                                }))
                              }
                              className="w-full h-10 px-3.5 rounded-xl bg-[#F5F5F7] border border-[#D4D4DB] text-[14px] text-[#0B0B0D]"
                            />
                          </div>
                          <div>
                            <label className="block text-[12px] font-semibold text-[#6E6E73] mb-1">
                              Documento / NIT
                            </label>
                            <input
                              type="text"
                              placeholder="Ej. 900.123.456-7"
                              value={profileForm.documentId}
                              onChange={(e) =>
                                setProfileForm((p) => ({
                                  ...p,
                                  documentId: e.target.value,
                                }))
                              }
                              className="w-full h-10 px-3.5 rounded-xl bg-[#F5F5F7] border border-[#D4D4DB] text-[14px] text-[#0B0B0D]"
                            />
                          </div>
                          <div>
                            <label className="block text-[12px] font-semibold text-[#6E6E73] mb-1">
                              Teléfono de contacto
                            </label>
                            <input
                              type="tel"
                              placeholder="+57 300 000 0000"
                              value={profileForm.phone}
                              onChange={(e) =>
                                setProfileForm((p) => ({
                                  ...p,
                                  phone: e.target.value,
                                }))
                              }
                              className="w-full h-10 px-3.5 rounded-xl bg-[#F5F5F7] border border-[#D4D4DB] text-[14px] text-[#0B0B0D]"
                            />
                          </div>
                          <div className="sm:col-span-2 flex flex-wrap gap-2.5 pt-2">
                            <button
                              type="submit"
                              disabled={savingProfile}
                              className="h-10 px-5 rounded-full bg-[#0B0B0D] text-white text-[13px] font-semibold cursor-pointer disabled:opacity-50"
                            >
                              {savingProfile ? 'Guardando...' : 'Guardar cambios'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingProfile(false)}
                              className="h-10 px-4 rounded-full border border-[#E8E8ED] text-[13px] font-semibold text-[#0B0B0D] cursor-pointer"
                            >
                              Cancelar
                            </button>
                          </div>
                        </form>
                      ) : (
                        <dl className="flex flex-col divide-y divide-[#F0F0F4] text-[14px]">
                          <div className="py-3 flex items-center justify-between gap-4">
                            <dt className="text-[#6E6E73] inline-flex items-center gap-2">
                              <Mail className="w-4 h-4 shrink-0" />
                              <span>Correo registrado</span>
                            </dt>
                            <dd className="font-medium text-[#0B0B0D] truncate">
                              {profile.email}
                            </dd>
                          </div>
                          <div className="py-3 flex items-center justify-between gap-4">
                            <dt className="text-[#6E6E73] inline-flex items-center gap-2">
                              <Building2 className="w-4 h-4 shrink-0" />
                              <span>Empresa</span>
                            </dt>
                            <dd
                              className={`font-medium text-right ${
                                profile.companyName
                                  ? 'text-[#0B0B0D]'
                                  : 'text-[#6E6E73]'
                              }`}
                            >
                              {profile.companyName || 'Por registrar'}
                            </dd>
                          </div>
                          <div className="py-3 flex items-center justify-between gap-4">
                            <dt className="text-[#6E6E73] inline-flex items-center gap-2">
                              <FileText className="w-4 h-4 shrink-0" />
                              <span>Documento / NIT</span>
                            </dt>
                            <dd
                              className={`font-mono font-medium tabular-nums ${
                                profile.documentId
                                  ? 'text-[#0B0B0D]'
                                  : 'text-[#6E6E73]'
                              }`}
                            >
                              {profile.documentId || 'Por registrar'}
                            </dd>
                          </div>
                          <div className="py-3 flex items-center justify-between gap-4">
                            <dt className="text-[#6E6E73] inline-flex items-center gap-2">
                              <Phone className="w-4 h-4 shrink-0" />
                              <span>Teléfono de contacto</span>
                            </dt>
                            <dd
                              className={`font-mono font-medium tabular-nums ${
                                profile.phone
                                  ? 'text-[#0B0B0D]'
                                  : 'text-[#6E6E73]'
                              }`}
                            >
                              {profile.phone || 'Por registrar'}
                            </dd>
                          </div>
                        </dl>
                      )}
                    </div>

                    <div className="rounded-[24px] bg-[#F5F5F7] border border-[#E8E8ED] p-6 md:p-7 flex flex-col justify-between gap-5">
                      <div>
                        <span className="text-[12px] font-semibold text-[#6E6E73] block mb-1">
                          Alcance de tu nivel
                        </span>
                        <h3 className="text-[20px] font-bold text-[#0B0B0D] mb-4">
                          Lo que cubre {activeTierMeta.name}
                        </h3>
                        <ul className="flex flex-col gap-3">
                          {activeTierMeta.clauses.map((clause, index) => (
                            <li
                              key={index}
                              className="flex items-start gap-2.5 text-[14px] leading-relaxed text-[#323236]"
                            >
                              <Check className="w-4 h-4 text-[#059669] shrink-0 mt-1" />
                              <span>{clause}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="pt-4 border-t border-[#E4E4EA] flex flex-wrap items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => setActiveSection('beneficios')}
                          className="text-[13px] font-semibold text-[#0B0B0D] hover:text-[#FF2FA8] inline-flex items-center gap-1 cursor-pointer"
                        >
                          Explorar mis {eligibleBenefitsCount} beneficios
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveSection('proyectos')}
                          className="text-[13px] font-semibold text-[#6E6E73] hover:text-[#0B0B0D] inline-flex items-center gap-1 cursor-pointer"
                        >
                          Ir a Mis Proyectos
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </section>

                  {/* Virtual Contracts Access & History */}
                  <section>
                    <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
                      <div>
                        <span className="text-[12px] font-semibold text-[#6E6E73] block mb-1">
                          Documentación legal y folios
                        </span>
                        <h2 className="text-[24px] font-bold tracking-[-0.02em] text-[#0B0B0D]">
                          Acceso a contratos virtuales
                        </h2>
                      </div>
                      <span className="text-[13px] text-[#6E6E73] tabular-nums">
                        {contractsList.length}{' '}
                        {contractsList.length === 1
                          ? 'contrato registrado'
                          : 'contratos registrados'}
                      </span>
                    </div>

                    {contractsList.length === 0 ? (
                      <div className="rounded-[24px] bg-[#F5F5F7] border border-[#E8E8ED] p-8 text-center">
                        <FileText className="w-7 h-7 text-[#6E6E73] mx-auto mb-2.5" />
                        <p className="text-[15px] font-semibold text-[#0B0B0D] mb-1">
                          Aún no tienes contratos emitidos
                        </p>
                        <p className="text-[13px] text-[#6E6E73] max-w-md mx-auto">
                          Cuando PRISMA emita tu contrato de vinculación o un
                          otrosí de cambio de plan, aparecerá disponible aquí
                          para firma y descarga en PDF.
                        </p>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-3">
                        {contractsList.map((contract) => {
                          const isExpanded = expandedContractId === contract.id;
                          return (
                            <div
                              key={contract.id}
                              className="rounded-2xl bg-white border border-[#E8E8ED] p-5"
                            >
                              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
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
                                      {formatContractStatusLabel(
                                        contract.status
                                      )}
                                    </span>
                                    <span aria-hidden="true">·</span>
                                    <span>
                                      {SIA_TIERS[contract.sipTier]?.name ??
                                        contract.sipTier}
                                    </span>
                                  </div>

                                  <p className="text-[14px] text-[#424245]">
                                    {contract.signedByName
                                      ? `Firmado por ${contract.signedByName}`
                                      : `Emitido para ${profile.fullName}`}
                                    {contract.signedAt
                                      ? ` · ${new Date(
                                          contract.signedAt
                                        ).toLocaleDateString('es-CO')}`
                                      : ` · Creado el ${new Date(
                                          contract.createdAt
                                        ).toLocaleDateString('es-CO')}`}
                                  </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                                  {contract.signatureData && (
                                    <img
                                      src={contract.signatureData}
                                      alt={`Firma registrada para ${contract.folio}`}
                                      className="h-9 px-2 rounded-lg bg-[#F5F5F7] border border-[#E8E8ED] object-contain"
                                    />
                                  )}
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setExpandedContractId(
                                        isExpanded ? null : contract.id
                                      )
                                    }
                                    className="h-9 px-3.5 rounded-full border border-[#E8E8ED] text-[12px] font-semibold text-[#0B0B0D] hover:bg-[#F5F5F7] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                                  >
                                    {isExpanded ? (
                                      <>
                                        Ocultar texto
                                        <ChevronUp className="w-3.5 h-3.5" />
                                      </>
                                    ) : (
                                      <>
                                        Ver cláusulas
                                        <ChevronDown className="w-3.5 h-3.5" />
                                      </>
                                    )}
                                  </button>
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
                                        memberName: profile.fullName,
                                        memberEmail: profile.email,
                                        companyName: profile.companyName,
                                        documentId: profile.documentId,
                                      }).catch(() =>
                                        setFeedback({
                                          type: 'error',
                                          message: 'No fue posible generar el PDF en este momento.',
                                        })
                                      )
                                    }
                                    className="h-9 px-4 rounded-full bg-[#0B0B0D] text-white text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                                  >
                                    <Download className="w-3.5 h-3.5" />
                                    PDF
                                  </button>
                                </div>
                              </div>

                              {isExpanded && (
                                <div className="mt-4 pt-4 border-t border-[#F0F0F4] whitespace-pre-line text-[13px] leading-[1.7] text-[#424245]">
                                  {contract.termsSnapshot}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </section>
                    </>
                  )}
                </div>
              )}

              {/* ============================================================ */}
              {/* VIEW 2: MIS PROYECTOS                                        */}
              {/* ============================================================ */}
              {activeSection === 'proyectos' && (
                <div className="flex flex-col gap-6">
                  {isPreasociado && (
                    <div className="rounded-2xl bg-[#FFF7ED] border border-[#FED7AA] p-5 flex flex-wrap items-center justify-between gap-4">
                      <p className="text-[14px] text-[#9A3412] font-medium">
                        Firma primero tu contrato virtual en Mi Plan para activar
                        tu cuenta de Asociado y habilitar solicitudes prioritarias.
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveSection('plan')}
                        className="h-9 px-4 rounded-full bg-[#0B0B0D] text-white text-[12px] font-semibold cursor-pointer whitespace-nowrap shrink-0"
                      >
                        Ir a firmar contrato
                      </button>
                    </div>
                  )}

                  {showRequestProject && (
                    <ProjectRequestWizard
                      sipTier={profile.sipTier}
                      eligibleBenefits={benefitsList
                        .filter((b) => b.eligible)
                        .map((b) => ({
                          id: b.id,
                          title: b.title,
                          category: b.category,
                        }))}
                      submitting={requestingProject}
                      onCancel={() => setShowRequestProject(false)}
                      onSubmit={handleRequestProject}
                    />
                  )}

                  {/* Data Visualization Widgets for Active Projects */}
                  <ProjectPerformanceWidgets
                    projects={projectsList}
                    sipTier={profile.sipTier}
                    activeStageFilter={projectStageFilter}
                    onSelectStage={setProjectStageFilter}
                    onRequestProject={() => setShowRequestProject(true)}
                  />

                  {/* Stage Filter Controls */}
                  {projectsList.length > 0 && (
                    <div className="flex items-center justify-between flex-wrap gap-3">
                      <div className="flex items-center gap-1 p-1 bg-[#F5F5F7] rounded-full border border-[#E8E8ED] overflow-x-auto">
                        {(
                          [
                            { id: 'all', label: 'Todos' },
                            { id: 'descubrimiento', label: 'Descubrimiento' },
                            { id: 'diseno', label: 'Diseño' },
                            { id: 'construccion', label: 'Construcción' },
                            { id: 'entrega', label: 'Entrega' },
                          ] as const
                        ).map((tab) => (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setProjectStageFilter(tab.id)}
                            className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                              projectStageFilter === tab.id
                                ? 'bg-[#0B0B0D] text-white'
                                : 'text-[#6E6E73] hover:text-[#0B0B0D]'
                            }`}
                          >
                            {tab.label}
                          </button>
                        ))}
                      </div>
                      <span className="text-[13px] text-[#6E6E73] tabular-nums">
                        {filteredProjects.length} de {projectsList.length}
                      </span>
                    </div>
                  )}

                  {projectsList.length === 0 ? (
                    <div className="rounded-[32px] bg-[#F5F5F7] border border-[#E8E8ED] p-10 text-center">
                      <FolderKanban className="w-8 h-8 text-[#6E6E73] mx-auto mb-3" />
                      <h2 className="text-[19px] font-bold text-[#0B0B0D] mb-1.5">
                        Tu espacio de proyectos está listo
                      </h2>
                      <p className="text-[14px] text-[#6E6E73] max-w-[460px] mx-auto mb-6">
                        Solicita tu primer desarrollo o espera la asignación
                        inicial de nuestro equipo para seguir sus hitos en
                        tiempo real.
                      </p>
                      <button
                        type="button"
                        onClick={() => setShowRequestProject(true)}
                        className="h-11 px-6 rounded-full bg-[#0B0B0D] text-white text-[14px] font-semibold cursor-pointer"
                      >
                        Iniciar primer proyecto SIA
                      </button>
                    </div>
                  ) : filteredProjects.length === 0 ? (
                    <div className="rounded-[24px] bg-[#F5F5F7] border border-[#E8E8ED] p-8 text-center">
                      <p className="text-[14px] text-[#6E6E73] mb-3">
                        No tienes proyectos en la etapa seleccionada.
                      </p>
                      <button
                        type="button"
                        onClick={() => setProjectStageFilter('all')}
                        className="h-9 px-4 rounded-full bg-white border border-[#E8E8ED] text-[13px] font-semibold text-[#0B0B0D] cursor-pointer"
                      >
                        Ver todos los proyectos
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                      {filteredProjects.map((proj) => (
                        <article
                          key={proj.id}
                          className="rounded-[24px] bg-white border border-[#E8E8ED] p-6 md:p-7 flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#6E6E73] mb-2">
                              <span className="font-semibold text-[#424245]">
                                {proj.category}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-[#0B0B0D]">
                                {formatProjectStageLabel(proj.stage)}
                              </span>
                            </div>

                            <h2 className="text-[21px] font-bold text-[#0B0B0D] mb-2">
                              {proj.title}
                            </h2>
                            {proj.summary && (
                              <p className="text-[14px] leading-relaxed text-[#424245] mb-5">
                                {proj.summary}
                              </p>
                            )}

                            <div className="mb-5">
                              <div className="flex items-center justify-between text-[13px] font-semibold text-[#0B0B0D] mb-2">
                                <span>Avance general</span>
                                <span className="font-mono tabular-nums">
                                  {proj.progress}%
                                </span>
                              </div>
                              <div className="w-full h-2.5 rounded-full bg-[#F5F5F7] overflow-hidden">
                                <div
                                  className="h-full brand-gradient transition-all duration-300"
                                  style={{ width: `${proj.progress}%` }}
                                />
                              </div>
                            </div>

                            {proj.milestones.length > 0 && (
                              <ul className="flex flex-col gap-2.5 pt-4 border-t border-[#F0F0F4]">
                                {proj.milestones.map((m) => (
                                  <li
                                    key={m.id}
                                    className="flex items-center gap-2.5 text-[14px]"
                                  >
                                    <CheckCircle2
                                      className={`w-4 h-4 shrink-0 ${
                                        m.completed
                                          ? 'text-[#059669]'
                                          : 'text-[#D4D4DB]'
                                      }`}
                                    />
                                    <span
                                      className={
                                        m.completed
                                          ? 'text-[#6E6E73] line-through'
                                          : 'text-[#0B0B0D] font-medium'
                                      }
                                    >
                                      {m.title}
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>

                          <div className="mt-6 pt-4 border-t border-[#F0F0F4] flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#6E6E73]">
                            <span>
                              {proj.sipBenefitApplied
                                ? `Beneficio SIA: ${proj.sipBenefitApplied}`
                                : 'Seguimiento en portal SIA'}
                            </span>
                            <span className="tabular-nums">
                              Actualizado el{' '}
                              {new Date(proj.updatedAt).toLocaleDateString(
                                'es-CO'
                              )}
                            </span>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ============================================================ */}
              {/* VIEW 3: MIS BENEFICIOS                                       */}
              {/* ============================================================ */}
              {activeSection === 'beneficios' && (
                <div className="flex flex-col gap-6">
                  {isPreasociado && (
                    <div className="rounded-2xl bg-[#FFF7ED] border border-[#FED7AA] p-5 flex flex-wrap items-center justify-between gap-4">
                      <p className="text-[14px] text-[#9A3412] font-medium">
                        Tu catálogo para {activeTierMeta.name} quedará listo para
                        redimir apenas firmes tu contrato virtual en Mi Plan.
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveSection('plan')}
                        className="h-9 px-4 rounded-full bg-[#0B0B0D] text-white text-[12px] font-semibold cursor-pointer whitespace-nowrap shrink-0"
                      >
                        Ir a Mi Plan
                      </button>
                    </div>
                  )}

                  {/* Benefits Filter Toolbar */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-1 p-1 bg-[#F5F5F7] rounded-full border border-[#E8E8ED] overflow-x-auto">
                      {(
                        [
                          { id: 'all', label: 'Todos' },
                          {
                            id: 'eligible',
                            label: `Incluidos (${eligibleBenefitsCount})`,
                          },
                          {
                            id: 'active',
                            label: `Solicitados (${activeRedemptionsCount})`,
                          },
                          {
                            id: 'locked',
                            label: 'Otros niveles',
                          },
                        ] as const
                      ).map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setBenefitFilter(tab.id)}
                          className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                            benefitFilter === tab.id
                              ? 'bg-[#0B0B0D] text-white'
                              : 'text-[#6E6E73] hover:text-[#0B0B0D]'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    <span className="text-[13px] text-[#6E6E73]">
                      Plan actual:{' '}
                      <strong className="text-[#0B0B0D]">
                        {activeTierMeta.name}
                      </strong>
                    </span>
                  </div>

                  {filteredBenefits.length === 0 ? (
                    <div className="rounded-[24px] bg-[#F5F5F7] border border-[#E8E8ED] p-8 text-center">
                      <p className="text-[14px] text-[#6E6E73] mb-3">
                        No hay beneficios en esta categoría para tu filtro
                        actual.
                      </p>
                      <button
                        type="button"
                        onClick={() => setBenefitFilter('all')}
                        className="h-9 px-4 rounded-full bg-white border border-[#E8E8ED] text-[13px] font-semibold text-[#0B0B0D] cursor-pointer"
                      >
                        Mostrar todos los beneficios
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                      {filteredBenefits.map((benefit) => {
                        const redemption = benefit.redemption;
                        return (
                          <div
                            key={benefit.id}
                            className={`rounded-[24px] p-6 flex flex-col justify-between transition-colors ${
                              benefit.eligible
                                ? 'bg-[#F5F5F7] border border-[#E8E8ED]'
                                : 'bg-white border border-dashed border-[#D4D4DB]'
                            }`}
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2 text-[12px] mb-3.5">
                                <span className="font-semibold text-[#6E6E73]">
                                  {benefit.category}
                                </span>

                                {redemption ? (
                                  <span
                                    className={`font-semibold whitespace-nowrap ${
                                      redemption.status === 'activo' ||
                                      redemption.status === 'completado'
                                        ? 'text-[#059669]'
                                        : 'text-[#4F46E5]'
                                    }`}
                                  >
                                    {redemption.status === 'activo'
                                      ? 'Activo'
                                      : redemption.status === 'completado'
                                        ? 'Completado'
                                        : 'Solicitado'}
                                  </span>
                                ) : benefit.eligible ? (
                                  <span className="inline-flex items-center gap-1 font-semibold text-[#059669] whitespace-nowrap">
                                    <Check className="w-3.5 h-3.5" />
                                    Disponible
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 font-semibold text-[#6E6E73] whitespace-nowrap">
                                    <Lock className="w-3 h-3" />
                                    {SIA_TIERS[benefit.minTier]?.name}
                                  </span>
                                )}
                              </div>

                              <h2 className="text-[17px] font-bold text-[#0B0B0D] leading-snug mb-2">
                                {benefit.title}
                              </h2>
                              <p className="text-[13px] leading-relaxed text-[#424245]">
                                {benefit.description}
                              </p>

                              {redemption?.requestNote && (
                                <p className="mt-3 pt-3 border-t border-[#E4E4EA] text-[12px] text-[#6E6E73]">
                                  Nota: {redemption.requestNote}
                                </p>
                              )}
                            </div>

                            <div className="pt-5 mt-5 border-t border-[#E4E4EA]">
                              {benefit.eligible ? (
                                redemption ? (
                                  <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#424245]">
                                    <UserCheck className="w-4 h-4 text-[#059669]" />
                                    En seguimiento PRISMA
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    disabled={
                                      redeemingId === benefit.id || isPreasociado
                                    }
                                    onClick={() => {
                                      setActiveBenefitModal(benefit);
                                      setBenefitRequestNote('');
                                    }}
                                    className="w-full h-10 rounded-full bg-[#0B0B0D] hover:bg-[#1E1E24] text-white text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap"
                                  >
                                    <Sparkles className="w-3.5 h-3.5 text-[#FF2FA8]" />
                                    {isPreasociado
                                      ? 'Disponible al firmar'
                                      : 'Activar beneficio'}
                                  </button>
                                )
                              ) : !pendingContract ? (
                                <button
                                  type="button"
                                  disabled={upgradingTier}
                                  onClick={() =>
                                    void handleUpgradePlan(benefit.minTier)
                                  }
                                  className="w-full h-10 rounded-full border border-[#D4D4DB] bg-white hover:border-[#0B0B0D] text-[#0B0B0D] text-[12px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap"
                                >
                                  <ArrowUpRight className="w-3.5 h-3.5 text-[#FF2FA8]" />
                                  Desbloquear con{' '}
                                  {SIA_TIERS[benefit.minTier]?.name}
                                </button>
                              ) : (
                                <span className="text-[12px] font-medium text-[#6E6E73]">
                                  Firma el otrosí pendiente en Mi Plan
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Modal contextual para solicitar beneficio SIA */}
      {activeBenefitModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-beneficio-titulo"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
        >
          <div className="bg-white rounded-[32px] p-7 md:p-9 max-w-md w-full border border-[#E8E8ED] shadow-2xl">
            <span className="text-[12px] font-semibold text-[#6E6E73] block mb-1">
              {activeBenefitModal.category} · {activeTierMeta.name}
            </span>
            <h3
              id="modal-beneficio-titulo"
              className="text-[22px] font-bold tracking-tight text-[#0B0B0D] mb-2"
            >
              {activeBenefitModal.title}
            </h3>
            <p className="text-[14px] leading-relaxed text-[#424245] mb-5">
              {activeBenefitModal.description}
            </p>

            <label className="block text-[12px] font-semibold text-[#6E6E73] mb-1.5">
              Contexto o requerimiento (opcional)
            </label>
            <textarea
              rows={3}
              value={benefitRequestNote}
              onChange={(e) => setBenefitRequestNote(e.target.value)}
              placeholder="Ej. Queremos revisar el flujo de ventas esta semana o coordinar sesión el jueves."
              className="w-full p-3.5 rounded-2xl bg-[#F5F5F7] border border-[#D4D4DB] text-[14px] text-[#0B0B0D] mb-6"
            />

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                disabled={redeemingId === activeBenefitModal.id}
                onClick={() =>
                  void handleRedeemBenefit(
                    activeBenefitModal.id,
                    benefitRequestNote
                  )
                }
                className="flex-1 h-11 rounded-full bg-[#0B0B0D] text-white text-[14px] font-semibold cursor-pointer disabled:opacity-50"
              >
                {redeemingId === activeBenefitModal.id
                  ? 'Enviando...'
                  : 'Confirmar solicitud'}
              </button>
              <button
                type="button"
                onClick={() => setActiveBenefitModal(null)}
                className="h-11 px-5 rounded-full border border-[#E8E8ED] text-[14px] font-semibold text-[#0B0B0D] cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal amplio de firma digital y cláusulas */}
      {showSignatureModal && pendingContract && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-firma-titulo"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-sm"
        >
          <div className="bg-white rounded-[32px] p-6 md:p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-[#E8E8ED] shadow-2xl">
            <div className="flex items-start justify-between gap-4 pb-5 mb-6 border-b border-[#E8E8ED]">
              <div>
                <div className="flex items-center gap-2 text-[12px] font-semibold text-[#9A3412] mb-1">
                  <FileCheck2 className="w-4 h-4" />
                  <span>
                    {isPreasociado
                      ? 'Contrato de vinculación inicial'
                      : 'Otrosí de ascenso de nivel'}
                  </span>
                </div>
                <h3
                  id="modal-firma-titulo"
                  className="text-[22px] md:text-[26px] font-bold tracking-tight text-[#0B0B0D]"
                >
                  {SIA_TIERS[pendingContract.sipTier]?.name} ·{' '}
                  <span className="font-mono text-[17px] text-[#6E6E73] tabular-nums">
                    {pendingContract.folio}
                  </span>
                </h3>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    void downloadVirtualContractPdf({
                      folio: pendingContract.folio,
                      sipTier: pendingContract.sipTier,
                      status: pendingContract.status,
                      termsSnapshot: pendingContract.termsSnapshot,
                      signatureData: pendingContract.signatureData,
                      signedByName: pendingContract.signedByName,
                      signedAt: pendingContract.signedAt,
                      createdAt: pendingContract.createdAt,
                      memberName: profile.fullName,
                      memberEmail: profile.email,
                      companyName: profile.companyName,
                      documentId: profile.documentId,
                    }).catch(() =>
                      setFeedback({
                        type: 'error',
                        message:
                          'No fue posible generar el PDF en este momento.',
                      })
                    )
                  }
                  className="h-9 px-3.5 rounded-full bg-[#F5F5F7] border border-[#E8E8ED] text-[12px] font-semibold text-[#0B0B0D] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  Borrador PDF
                </button>
                <button
                  type="button"
                  aria-label="Cerrar modal de firma"
                  onClick={() => setShowSignatureModal(false)}
                  className="w-9 h-9 rounded-full border border-[#E8E8ED] hover:bg-[#F5F5F7] flex items-center justify-center text-[#0B0B0D] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              {/* Left Column: Contract Clauses */}
              <div className="rounded-[24px] bg-[#F5F5F7] border border-[#E8E8ED] p-5 md:p-6 lg:max-h-[420px] lg:overflow-y-auto">
                <span className="text-[12px] font-semibold text-[#6E6E73] block mb-2">
                  Cláusulas y alcance del documento
                </span>
                <div className="whitespace-pre-line text-[13px] leading-[1.7] text-[#323236]">
                  {pendingContract.termsSnapshot}
                </div>
              </div>

              {/* Right Column: Signature Pad & Confirmation */}
              <div className="flex flex-col gap-4">
                <div>
                  <label className="block text-[12px] font-semibold text-[#6E6E73] mb-1.5">
                    Nombre completo del firmante
                  </label>
                  <input
                    type="text"
                    value={signedByName}
                    onChange={(e) => setSignedByName(e.target.value)}
                    className="w-full h-11 px-4 rounded-xl bg-[#F5F5F7] border border-[#D4D4DB] text-[14px] text-[#0B0B0D]"
                  />
                </div>

                <SignaturePad
                  onChange={setSignatureData}
                  disabled={signing}
                  signerName={signedByName || profile.fullName}
                />

                <label className="flex items-start gap-3 text-[13px] text-[#424245] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-[#FF2FA8]"
                  />
                  <span>
                    He leído las cláusulas de{' '}
                    <strong>{SIA_TIERS[pendingContract.sipTier]?.name}</strong> y
                    confirmo la firma digital de este documento.
                  </span>
                </label>

                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                  <button
                    type="button"
                    disabled={signing}
                    onClick={() => void handleSignContract(pendingContract)}
                    className="flex-1 h-11 px-6 rounded-full brand-gradient text-[#0B0B0D] font-bold text-[14px] cursor-pointer disabled:opacity-50"
                  >
                    {signing
                      ? 'Registrando firma...'
                      : isPreasociado
                        ? 'Firmar y activar membresía'
                        : 'Firmar y activar ascenso'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowSignatureModal(false)}
                    className="h-11 px-5 rounded-full border border-[#E8E8ED] text-[13px] font-semibold text-[#0B0B0D] cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating FAQ & Project Support Chat Widget */}
      <PortalFaqChatWidget
        memberFirstName={profile.fullName.split(' ')[0] || 'Asociado'}
        sipTier={profile.sipTier}
        activeProjectsCount={projectsList.length}
        authFetch={authFetch}
      />
      </div>
    </>
  );
}
