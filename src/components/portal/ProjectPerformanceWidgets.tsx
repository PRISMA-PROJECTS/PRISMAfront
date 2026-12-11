import { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Clock, Layers, TrendingUp } from 'lucide-react';
import {
  formatProjectStageLabel,
  SIP_TIERS,
  type ProjectStage,
  type SipTier,
} from '../../lib/sip-catalog.ts';

export interface PortalProjectMetricInput {
  id: number;
  title: string;
  category: string;
  stage: ProjectStage;
  progress: number;
  createdAt?: string;
  updatedAt: string;
  milestones: {
    id: number;
    title: string;
    completed: boolean;
  }[];
}

export type PerformanceDateRange = 'month' | 'quarter' | 'year' | 'all';

interface ProjectPerformanceWidgetsProps {
  projects: PortalProjectMetricInput[];
  sipTier: SipTier;
  activeStageFilter: 'all' | ProjectStage;
  onSelectStage: (stage: 'all' | ProjectStage) => void;
  onRequestProject: () => void;
}

const DATE_RANGE_OPTIONS: {
  id: PerformanceDateRange;
  label: string;
  days: number | null;
  periodSummary: string;
}[] = [
  {
    id: 'month',
    label: 'Último mes',
    days: 30,
    periodSummary: 'últimos 30 días',
  },
  {
    id: 'quarter',
    label: 'Trimestre',
    days: 90,
    periodSummary: 'últimos 90 días',
  },
  {
    id: 'year',
    label: 'Último año',
    days: 365,
    periodSummary: 'últimos 12 meses',
  },
  {
    id: 'all',
    label: 'Todo',
    days: null,
    periodSummary: 'todo el historial',
  },
];

const STAGE_ORDER: {
  id: ProjectStage;
  label: string;
  color: string;
}[] = [
  { id: 'descubrimiento', label: 'Descubrimiento', color: '#4F7BFF' },
  { id: 'diseno', label: 'Diseño', color: '#9B3CF5' },
  { id: 'construccion', label: 'Construcción', color: '#FF2FA8' },
  { id: 'entrega', label: 'Entrega', color: '#059669' },
];

const TIER_SLA: Record<
  SipTier,
  {
    targetLabel: string;
    hours: number;
    priorityLabel: string;
    fillPct: number;
  }
> = {
  essential: {
    targetLabel: '< 24 h hábiles',
    hours: 24,
    priorityLabel: 'Prioridad estándar',
    fillPct: 42,
  },
  plus: {
    targetLabel: '< 8 h hábiles',
    hours: 8,
    priorityLabel: 'Prioridad media-alta',
    fillPct: 72,
  },
  premium: {
    targetLabel: '< 2 h hábiles',
    hours: 2,
    priorityLabel: 'Prioridad absoluta',
    fillPct: 100,
  },
};

function formatRelativeTime(isoDate: string): string {
  const ts = new Date(isoDate).getTime();
  if (!Number.isFinite(ts)) return 'Reciente';
  const diffMs = Math.max(0, Date.now() - ts);
  const diffMinutes = Math.floor(diffMs / 60_000);
  if (diffMinutes < 60) {
    return diffMinutes <= 1 ? 'Hace 1 min' : `Hace ${diffMinutes} min`;
  }
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `Hace ${diffHours} h`;
  }
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Hace 1 día';
  if (diffDays < 30) return `Hace ${diffDays} días`;
  return new Date(isoDate).toLocaleDateString('es-CO');
}

function getStageColor(stage: ProjectStage): string {
  return STAGE_ORDER.find((item) => item.id === stage)?.color ?? '#0B0B0D';
}

function getProjectActivityTimestamp(project: PortalProjectMetricInput): number {
  const updated = new Date(project.updatedAt).getTime();
  const created = project.createdAt ? new Date(project.createdAt).getTime() : 0;
  if (Number.isFinite(updated) && Number.isFinite(created)) {
    return Math.max(updated, created);
  }
  if (Number.isFinite(updated)) return updated;
  if (Number.isFinite(created)) return created;
  return Date.now();
}

export function ProjectPerformanceWidgets({
  projects,
  sipTier,
  activeStageFilter,
  onSelectStage,
  onRequestProject,
}: ProjectPerformanceWidgetsProps) {
  const [dateRange, setDateRange] = useState<PerformanceDateRange>('year');

  const tierMeta = SIP_TIERS[sipTier] ?? SIP_TIERS.plus;
  const sla = TIER_SLA[sipTier] ?? TIER_SLA.plus;
  const activeRangeMeta =
    DATE_RANGE_OPTIONS.find((opt) => opt.id === dateRange) ??
    DATE_RANGE_OPTIONS[2];

  const filteredProjects = useMemo(() => {
    if (activeRangeMeta.days === null) {
      return projects;
    }
    const cutoffMs = Date.now() - activeRangeMeta.days * 86_400_000;
    return projects.filter(
      (project) => getProjectActivityTimestamp(project) >= cutoffMs
    );
  }, [projects, activeRangeMeta.days]);

  const totalProjects = filteredProjects.length;
  const totalMilestones = filteredProjects.reduce(
    (sum, p) => sum + p.milestones.length,
    0
  );
  const completedMilestones = filteredProjects.reduce(
    (sum, p) => sum + p.milestones.filter((m) => m.completed).length,
    0
  );
  const pendingMilestones = totalMilestones - completedMilestones;
  const milestonePct =
    totalMilestones > 0
      ? Math.round((completedMilestones / totalMilestones) * 100)
      : 0;

  const avgProgress =
    totalProjects > 0
      ? Math.round(
          filteredProjects.reduce((sum, p) => sum + p.progress, 0) /
            totalProjects
        )
      : 0;

  const latestUpdateIso =
    filteredProjects.length > 0
      ? filteredProjects.reduce(
          (latest, p) =>
            new Date(p.updatedAt).getTime() > new Date(latest).getTime()
              ? p.updatedAt
              : latest,
          filteredProjects[0].updatedAt
        )
      : null;

  // Compute average update interval in hours when timestamps differ
  const cadenceSamplesHours = filteredProjects
    .map((p) => {
      if (!p.createdAt) return null;
      const diffHours =
        (new Date(p.updatedAt).getTime() - new Date(p.createdAt).getTime()) /
        3_600_000;
      return diffHours > 0.05 ? diffHours : null;
    })
    .filter((v): v is number => v !== null);

  const avgTurnaroundLabel =
    cadenceSamplesHours.length > 0
      ? (() => {
          const avgH =
            cadenceSamplesHours.reduce((a, b) => a + b, 0) /
            cadenceSamplesHours.length;
          if (avgH < 1) return `${Math.max(1, Math.round(avgH * 60))} min`;
          if (avgH < 48) return `${avgH.toFixed(1)} h`;
          return `${(avgH / 24).toFixed(1)} d`;
        })()
      : sla.targetLabel;

  // SVG Donut ring math
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (milestonePct / 100) * circumference;

  const stageCounts = STAGE_ORDER.map((stage) => {
    const count = filteredProjects.filter((p) => p.stage === stage.id).length;
    const pct = totalProjects > 0 ? Math.round((count / totalProjects) * 100) : 0;
    return { ...stage, count, pct };
  });

  const isEmptyDueToDateFilter =
    projects.length > 0 && filteredProjects.length === 0;

  return (
    <section
      aria-label="Indicadores y rendimiento de proyectos activos"
      className="flex flex-col gap-5"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-[12px] font-semibold text-[#6E6E73] block mb-0.5">
            Rendimiento operativo · {tierMeta.name}
          </span>
          <h2 className="text-[20px] md:text-[22px] font-bold tracking-tight text-[#0B0B0D]">
            Métricas de ejecución y respuesta
          </h2>
        </div>

        {/* Date Range Segmented Filter Bar */}
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-[12px] text-[#6E6E73] tabular-nums">
            <Calendar className="w-3.5 h-3.5 shrink-0" />
            <span>
              {totalProjects} de {projects.length} en{' '}
              {activeRangeMeta.periodSummary}
            </span>
          </span>

          <div
            role="group"
            aria-label="Filtrar métricas por rango de fechas"
            className="flex items-center gap-1 p-1 bg-[#F5F5F7] rounded-full border border-[#E8E8ED] overflow-x-auto"
          >
            {DATE_RANGE_OPTIONS.map((option) => {
              const active = dateRange === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDateRange(option.id)}
                  className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[#0B0B0D] text-white'
                      : 'text-[#6E6E73] hover:text-[#0B0B0D]'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Top Row: 3 Analytical Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {/* WIDGET 1: HITOS CUMPLIDOS (DONUT SVG) */}
        <article className="rounded-[24px] bg-[#F5F5F7] border border-[#E8E8ED] p-6 flex flex-col justify-between gap-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-semibold text-[#0B0B0D] inline-flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#059669]" />
              Hitos cumplidos
            </span>
            <span className="text-[12px] font-mono text-[#6E6E73] tabular-nums">
              {completedMilestones}/{totalMilestones}
            </span>
          </div>

          <div className="flex items-center gap-6">
            <div className="relative w-[108px] h-[108px] shrink-0">
              <svg
                viewBox="0 0 108 108"
                className="w-full h-full -rotate-90"
                role="img"
                aria-label={`${milestonePct}% de hitos cumplidos`}
              >
                <defs>
                  <linearGradient
                    id="prisma-milestone-ring"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor="#4F7BFF" />
                    <stop offset="50%" stopColor="#FF2FA8" />
                    <stop offset="100%" stopColor="#FF8A3D" />
                  </linearGradient>
                </defs>
                <circle
                  cx="54"
                  cy="54"
                  r={radius}
                  fill="none"
                  stroke="#E4E4EA"
                  strokeWidth="10"
                />
                <circle
                  cx="54"
                  cy="54"
                  r={radius}
                  fill="none"
                  stroke="url(#prisma-milestone-ring)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className="transition-[stroke-dashoffset] duration-500"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[22px] font-bold tracking-tight text-[#0B0B0D] tabular-nums">
                  {milestonePct}%
                </span>
              </div>
            </div>

            <dl className="flex-1 flex flex-col gap-2 text-[13px]">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#6E6E73]">Completados</dt>
                <dd className="font-mono font-bold text-[#059669] tabular-nums">
                  {completedMilestones}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#6E6E73]">Pendientes</dt>
                <dd className="font-mono font-bold text-[#0B0B0D] tabular-nums">
                  {pendingMilestones}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#E4E4EA]">
                <dt className="text-[#6E6E73]">Avance promedio</dt>
                <dd className="font-mono font-bold text-[#0B0B0D] tabular-nums">
                  {avgProgress}%
                </dd>
              </div>
            </dl>
          </div>
        </article>

        {/* WIDGET 2: TIEMPO DE RESPUESTA Y CADENCIA SLA */}
        <article className="rounded-[24px] bg-[#F5F5F7] border border-[#E8E8ED] p-6 flex flex-col justify-between gap-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-semibold text-[#0B0B0D] inline-flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#FF2FA8]" />
              Tiempo de respuesta
            </span>
            <span className="text-[12px] font-semibold text-[#424245]">
              {sla.priorityLabel}
            </span>
          </div>

          <div>
            <p className="text-[30px] font-bold tracking-tight text-[#0B0B0D] tabular-nums leading-none mb-2">
              {sla.targetLabel}
            </p>
            <p className="text-[13px] text-[#6E6E73]">
              Ventana garantizada en {tierMeta.name}
              {cadenceSamplesHours.length > 0
                ? ` · Ciclo en periodo: ${avgTurnaroundLabel}`
                : latestUpdateIso
                  ? ` · Último movimiento ${formatRelativeTime(latestUpdateIso).toLowerCase()}`
                  : ''}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-[11px] font-semibold text-[#6E6E73] tabular-nums">
              <span>Essential 24h</span>
              <span>Plus 8h</span>
              <span>Premium 2h</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-white border border-[#E4E4EA] overflow-hidden">
              <div
                className="h-full brand-gradient transition-all duration-300"
                style={{ width: `${sla.fillPct}%` }}
              />
            </div>
          </div>
        </article>

        {/* WIDGET 3: PIPELINE POR ETAPA (INTERACTIVO) */}
        <article className="rounded-[24px] bg-[#F5F5F7] border border-[#E8E8ED] p-6 flex flex-col justify-between gap-5 md:col-span-2 xl:col-span-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-semibold text-[#0B0B0D] inline-flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#4F7BFF]" />
              Distribución por etapa
            </span>
            <span className="text-[12px] font-mono text-[#6E6E73] tabular-nums">
              {totalProjects} {totalProjects === 1 ? 'proyecto' : 'proyectos'}
            </span>
          </div>

          {/* Segmented proportional pipeline bar */}
          <div className="w-full h-3 rounded-full bg-white border border-[#E4E4EA] overflow-hidden flex">
            {totalProjects === 0 ? (
              <div className="w-full h-full bg-[#E8E8ED]" />
            ) : (
              stageCounts.map((stage) =>
                stage.count > 0 ? (
                  <div
                    key={stage.id}
                    title={`${stage.label}: ${stage.count}`}
                    style={{
                      width: `${(stage.count / totalProjects) * 100}%`,
                      backgroundColor: stage.color,
                    }}
                    className="h-full transition-all duration-300"
                  />
                ) : null
              )
            )}
          </div>

          {/* Interactive stage breakdown rows */}
          <div className="grid grid-cols-2 gap-2">
            {stageCounts.map((stage) => {
              const isSelected = activeStageFilter === stage.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() =>
                    onSelectStage(isSelected ? 'all' : stage.id)
                  }
                  className={`px-3 py-2 rounded-xl border text-left flex items-center justify-between gap-2 cursor-pointer transition-colors whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#0B0B0D] text-white border-[#0B0B0D]'
                      : 'bg-white text-[#0B0B0D] border-[#E8E8ED] hover:border-[#0B0B0D]/30'
                  }`}
                >
                  <span className="inline-flex items-center gap-2 text-[12px] font-semibold truncate">
                    <span
                      className="w-3 h-1 rounded-sm shrink-0"
                      style={{ backgroundColor: stage.color }}
                    />
                    <span className="truncate">{stage.label}</span>
                  </span>
                  <span
                    className={`text-[12px] font-mono font-bold tabular-nums shrink-0 ${
                      isSelected ? 'text-white/80' : 'text-[#6E6E73]'
                    }`}
                  >
                    {stage.count}
                  </span>
                </button>
              );
            })}
          </div>
        </article>
      </div>

      {/* WIDGET 4: COMPARATIVA DE PROYECTOS ACTIVOS (BAR CHART) */}
      <article className="rounded-[24px] bg-white border border-[#E8E8ED] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#0B0B0D]" />
            <h3 className="text-[15px] font-bold text-[#0B0B0D]">
              Progreso e hitos por proyecto ({activeRangeMeta.label.toLowerCase()})
            </h3>
          </div>
          {totalProjects > 0 && (
            <span className="text-[12px] text-[#6E6E73] tabular-nums">
              Avance consolidado: {avgProgress}%
            </span>
          )}
        </div>

        {isEmptyDueToDateFilter ? (
          <div className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#F0F0F4]">
            <p className="text-[13px] text-[#6E6E73]">
              No hay proyectos con actualizaciones registradas en{' '}
              {activeRangeMeta.periodSummary}.
            </p>
            <button
              type="button"
              onClick={() => setDateRange('all')}
              className="h-9 px-4 rounded-full bg-[#0B0B0D] text-white text-[12px] font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              Ver todo el historial
            </button>
          </div>
        ) : totalProjects === 0 ? (
          <div className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#F0F0F4]">
            <p className="text-[13px] text-[#6E6E73]">
              Cuando registres o iniciemos tu primer desarrollo SIP, verás aquí
              la gráfica comparativa de avance, hitos y cadencia de respuesta.
            </p>
            <button
              type="button"
              onClick={onRequestProject}
              className="h-9 px-4 rounded-full bg-[#0B0B0D] text-white text-[12px] font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              Solicitar proyecto
            </button>
          </div>
        ) : (
          <div className="flex flex-col divide-y divide-[#F0F0F4]">
            {filteredProjects.map((proj) => {
              const done = proj.milestones.filter((m) => m.completed).length;
              const total = proj.milestones.length;
              const stageColor = getStageColor(proj.stage);
              return (
                <div
                  key={proj.id}
                  className="py-3.5 first:pt-0 last:pb-0 grid grid-cols-1 md:grid-cols-[1.15fr_1fr_auto] items-center gap-3 md:gap-6"
                >
                  <div className="min-w-0">
                    <p className="text-[14px] font-semibold text-[#0B0B0D] truncate">
                      {proj.title}
                    </p>
                    <div className="flex items-center gap-2 text-[12px] text-[#6E6E73]">
                      <span>{formatProjectStageLabel(proj.stage)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {done}/{total} hitos
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{formatRelativeTime(proj.updatedAt)}</span>
                    </div>
                  </div>

                  <div className="w-full h-2.5 rounded-full bg-[#F5F5F7] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.max(4, proj.progress)}%`,
                        backgroundColor: stageColor,
                      }}
                    />
                  </div>

                  <span className="font-mono text-[13px] font-bold text-[#0B0B0D] tabular-nums text-right">
                    {proj.progress}%
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </article>
    </section>
  );
}
