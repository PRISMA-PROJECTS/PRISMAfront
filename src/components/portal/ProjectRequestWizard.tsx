import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Code2,
  Cpu,
  Globe,
  Palette,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { SIP_TIERS, type SipTier } from '../../lib/sip-catalog.ts';

export interface EligibleBenefitOption {
  id: number;
  title: string;
  category: string;
}

interface ProjectRequestWizardProps {
  sipTier: SipTier;
  eligibleBenefits: EligibleBenefitOption[];
  submitting: boolean;
  onCancel: () => void;
  onSubmit: (payload: {
    title: string;
    category: string;
    sipBenefitApplied: string;
    summary: string;
    milestoneTitles: string[];
  }) => Promise<void>;
}

interface SolutionPreset {
  category: string;
  subtitle: string;
  accentHex: string;
  icon: typeof Globe;
  starterTitles: string[];
  defaultMilestones: string[];
  placeholderSummary: string;
}

const SOLUTION_PRESETS: SolutionPreset[] = [
  {
    category: 'Páginas Web y Sistemas',
    subtitle: 'Portales corporativos, reservas, catálogos y paneles web.',
    accentHex: '#4F7BFF',
    icon: Globe,
    starterTitles: [
      'Portal web de conversión',
      'Plataforma de clientes y pedidos',
      'Sitio institucional con reservas',
    ],
    defaultMilestones: [
      'Arquitectura de información y wireframes clave',
      'Diseño de interfaz y desarrollo responsive',
      'Pruebas de velocidad, SEO técnico y despliegue',
    ],
    placeholderSummary:
      'Ej. Renovar nuestro sitio principal para captar leads calificados e integrarlo con el CRM.',
  },
  {
    category: 'Automatización e IA',
    subtitle: 'Flujos CRM/WhatsApp, agentes operativos y reportes sin fricción.',
    accentHex: '#FF2FA8',
    icon: Cpu,
    starterTitles: [
      'Automatización de cotizaciones',
      'Asistente operativo para WhatsApp',
      'Sincronización de reportes y facturación',
    ],
    defaultMilestones: [
      'Mapeo del flujo actual y conexión de APIs',
      'Construcción de automatización y reglas de IA',
      'Pruebas en vivo y capacitación al equipo',
    ],
    placeholderSummary:
      'Ej. Automatizar la captura de solicitudes desde formularios hacia nuestra base y generar respuestas inmediatas.',
  },
  {
    category: 'Software a la Medida',
    subtitle: 'Aplicaciones internas, ERPs ligeros y tableros operativos.',
    accentHex: '#9B3CF5',
    icon: Code2,
    starterTitles: [
      'Tablero operativo y control interno',
      'Portal de gestión de inventarios',
      'Sistema de seguimiento para equipo comercial',
    ],
    defaultMilestones: [
      'Definición de modelo de datos y roles de usuario',
      'Desarrollo de módulos centrales y API',
      'Validación con usuarios y salida a producción',
    ],
    placeholderSummary:
      'Ej. Centralizar en una sola aplicación web el control de órdenes, aprobaciones e indicadores diarios.',
  },
  {
    category: 'Diseño y Branding',
    subtitle: 'Sistemas de diseño UI/UX, prototipos e identidad digital.',
    accentHex: '#FF8A3D',
    icon: Palette,
    starterTitles: [
      'Sistema de diseño e identidad digital',
      'Rediseño UX de producto existente',
      'Prototipo interactivo para inversionistas',
    ],
    defaultMilestones: [
      'Auditoría visual y dirección de arte',
      'Sistema de componentes UI y pantallas clave',
      'Entrega de prototipo navegable y guía de marca',
    ],
    placeholderSummary:
      'Ej. Unificar la experiencia visual de nuestros productos y mejorar la claridad del flujo de registro.',
  },
];

const HORIZON_OPTIONS = [
  {
    id: 'agil',
    label: 'Lanzamiento ágil',
    detail: '2 a 4 semanas',
  },
  {
    id: 'integral',
    label: 'Construcción integral',
    detail: '4 a 8 semanas',
  },
  {
    id: 'evolutivo',
    label: 'Evolución continua',
    detail: 'Ciclo trimestral',
  },
] as const;

export function ProjectRequestWizard({
  sipTier,
  eligibleBenefits,
  submitting,
  onCancel,
  onSubmit,
}: ProjectRequestWizardProps) {
  const shouldReduceMotion = useReducedMotion();
  const tierMeta = SIP_TIERS[sipTier] ?? SIP_TIERS.plus;

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedCategory, setSelectedCategory] = useState<string>(
    SOLUTION_PRESETS[0].category
  );
  const [title, setTitle] = useState('');
  const [benefitApplied, setBenefitApplied] = useState<string>(
    eligibleBenefits[0]?.title ?? 'Tarifa preferencial de asociado SIP'
  );
  const [horizonId, setHorizonId] = useState<string>(HORIZON_OPTIONS[0].id);
  const [summary, setSummary] = useState('');
  const [milestones, setMilestones] = useState<string[]>(
    SOLUTION_PRESETS[0].defaultMilestones
  );
  const [customMilestone, setCustomMilestone] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const activePreset =
    SOLUTION_PRESETS.find((p) => p.category === selectedCategory) ??
    SOLUTION_PRESETS[0];
  const activeHorizon =
    HORIZON_OPTIONS.find((h) => h.id === horizonId) ?? HORIZON_OPTIONS[0];

  const handleSelectCategory = (preset: SolutionPreset) => {
    setSelectedCategory(preset.category);
    setMilestones(preset.defaultMilestones);
    setValidationError(null);
  };

  const handleAddMilestone = () => {
    const cleaned = customMilestone.trim();
    if (!cleaned || milestones.length >= 6) return;
    setMilestones((prev) => [...prev, cleaned]);
    setCustomMilestone('');
  };

  const handleRemoveMilestone = (index: number) => {
    if (milestones.length <= 1) return;
    setMilestones((prev) => prev.filter((_, i) => i !== index));
  };

  const goToStep = (targetStep: 1 | 2 | 3) => {
    if (targetStep === 3 && title.trim().length < 3) {
      setValidationError(
        'Asigna un nombre claro al proyecto (mínimo 3 caracteres) antes de continuar.'
      );
      setStep(2);
      return;
    }
    setValidationError(null);
    setStep(targetStep);
  };

  const handleConfirmSubmit = async () => {
    if (title.trim().length < 3) {
      setValidationError(
        'Asigna un nombre claro al proyecto (mínimo 3 caracteres).'
      );
      setStep(2);
      return;
    }
    setValidationError(null);

    const enrichedSummary = summary.trim()
      ? `${summary.trim()} (Horizonte esperado: ${activeHorizon.label} · ${activeHorizon.detail})`
      : `Solicitud iniciada desde Portal SIP (${activeHorizon.label} · ${activeHorizon.detail}).`;

    await onSubmit({
      title: title.trim(),
      category: selectedCategory,
      sipBenefitApplied: benefitApplied.trim() || 'Tarifa preferencial SIP',
      summary: enrichedSummary,
      milestoneTitles: milestones,
    });
  };

  const slaLabel =
    sipTier === 'premium'
      ? '< 2 h hábiles'
      : sipTier === 'plus'
        ? '< 8 h hábiles'
        : '< 24 h hábiles';

  return (
    <section
      aria-label="Configurador interactivo de nuevo proyecto SIP"
      className="rounded-[32px] bg-[#F5F5F7] border border-[#E8E8ED] p-6 md:p-8"
    >
      {/* Wizard Top Header & Stepper */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-6 border-b border-[#E4E4EA]">
        <div>
          <span className="text-[12px] font-semibold text-[#6E6E73] block mb-1">
            Configurador de iniciativa · {tierMeta.name}
          </span>
          <h2 className="text-[22px] md:text-[26px] font-bold tracking-tight text-[#0B0B0D]">
            Diseña tu nuevo proyecto SIP
          </h2>
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="h-9 px-4 rounded-full bg-white border border-[#E8E8ED] text-[12px] font-semibold text-[#0B0B0D] hover:border-[#0B0B0D]/30 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
        >
          <X className="w-3.5 h-3.5" />
          Cerrar configurador
        </button>
      </div>

      {/* Interactive 3-Step Bar */}
      <div className="grid grid-cols-3 gap-2 mb-7">
        {(
          [
            { id: 1, title: '01. Línea de solución' },
            { id: 2, title: '02. Alcance y beneficio' },
            { id: 3, title: '03. Hitos y envío' },
          ] as const
        ).map((item) => {
          const isCurrent = step === item.id;
          const isCompleted = step > item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => goToStep(item.id)}
              className={`h-11 px-3 rounded-xl text-[12px] md:text-[13px] font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors whitespace-nowrap truncate ${
                isCurrent
                  ? 'bg-[#0B0B0D] text-white'
                  : isCompleted
                    ? 'bg-white text-[#0B0B0D] border border-[#D4D4DB]'
                    : 'bg-white/60 text-[#6E6E73] border border-[#E8E8ED] hover:bg-white'
              }`}
            >
              {isCompleted && (
                <Check className="w-3.5 h-3.5 text-[#059669] shrink-0" />
              )}
              <span className="truncate">{item.title}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1.25fr_0.75fr] gap-7 items-start">
        {/* LEFT COLUMN: INTERACTIVE STEP BODY */}
        <div className="rounded-[24px] bg-white border border-[#E8E8ED] p-6 md:p-7">
          {validationError && (
            <div className="mb-5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 text-[13px] font-medium text-[#991B1B]">
              {validationError}
            </div>
          )}

          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step-1"
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.18 }}
                className="flex flex-col gap-5"
              >
                <div>
                  <h3 className="text-[18px] font-bold text-[#0B0B0D]">
                    ¿Qué tipo de solución vamos a construir?
                  </h3>
                  <p className="text-[13px] text-[#6E6E73] mt-1">
                    Al seleccionar una línea cargamos automáticamente su ruta de
                    hitos iniciales recomendados.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {SOLUTION_PRESETS.map((preset) => {
                    const Icon = preset.icon;
                    const selected = selectedCategory === preset.category;
                    return (
                      <button
                        key={preset.category}
                        type="button"
                        onClick={() => handleSelectCategory(preset)}
                        className={`rounded-2xl p-5 text-left border transition-all cursor-pointer flex flex-col justify-between gap-4 ${
                          selected
                            ? 'bg-[#0B0B0D] text-white border-[#0B0B0D]'
                            : 'bg-[#F5F5F7] text-[#0B0B0D] border-[#E8E8ED] hover:border-[#0B0B0D]/35'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="w-9 h-9 rounded-xl flex items-center justify-center"
                            style={{
                              backgroundColor: selected
                                ? 'rgba(255,255,255,0.12)'
                                : '#FFFFFF',
                            }}
                          >
                            <Icon
                              className="w-4 h-4"
                              style={{ color: preset.accentHex }}
                            />
                          </span>
                          {selected && (
                            <Check className="w-4 h-4 text-[#FF2FA8] shrink-0" />
                          )}
                        </div>

                        <div>
                          <p className="text-[15px] font-bold leading-snug">
                            {preset.category}
                          </p>
                          <p
                            className={`text-[12px] mt-1 leading-relaxed ${
                              selected ? 'text-white/75' : 'text-[#6E6E73]'
                            }`}
                          >
                            {preset.subtitle}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => goToStep(2)}
                    className="h-11 px-6 rounded-full brand-gradient text-[#0B0B0D] text-[14px] font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <span>Definir alcance</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step-2"
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.18 }}
                className="flex flex-col gap-5"
              >
                <div>
                  <label
                    htmlFor="wizard-project-title"
                    className="block text-[12px] font-semibold text-[#6E6E73] mb-1.5"
                  >
                    Nombre de la iniciativa *
                  </label>
                  <input
                    id="wizard-project-title"
                    type="text"
                    value={title}
                    onChange={(e) => {
                      setTitle(e.target.value);
                      if (validationError) setValidationError(null);
                    }}
                    placeholder={activePreset.starterTitles[0]}
                    className="w-full h-11 px-4 rounded-xl bg-[#F5F5F7] border border-[#D4D4DB] text-[14px] text-[#0B0B0D] focus:bg-white focus:border-[#0B0B0D] focus:outline-none"
                  />

                  {/* Quick starter ideas */}
                  <div className="flex flex-wrap items-center gap-2 mt-2.5">
                    <span className="text-[11px] font-semibold text-[#6E6E73]">
                      Ideas rápidas:
                    </span>
                    {activePreset.starterTitles.map((idea) => (
                      <button
                        key={idea}
                        type="button"
                        onClick={() => {
                          setTitle(idea);
                          setValidationError(null);
                        }}
                        className="px-3 py-1 rounded-lg bg-[#F5F5F7] hover:bg-[#E8E8ED] text-[12px] font-medium text-[#0B0B0D] cursor-pointer transition-colors"
                      >
                        {idea}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Real Eligible SIP Benefits Selector */}
                <div>
                  <label className="block text-[12px] font-semibold text-[#6E6E73] mb-2">
                    Beneficio de tu {tierMeta.name} a aplicar
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {[
                      {
                        id: 0,
                        title: 'Tarifa preferencial de asociado SIP',
                        category: 'Base SIP',
                      },
                      ...eligibleBenefits.slice(0, 3),
                    ].map((opt) => {
                      const active = benefitApplied === opt.title;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setBenefitApplied(opt.title)}
                          className={`px-3.5 py-2.5 rounded-xl border text-left transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                            active
                              ? 'bg-[#0B0B0D] text-white border-[#0B0B0D]'
                              : 'bg-[#F5F5F7] text-[#0B0B0D] border-[#E8E8ED] hover:border-[#0B0B0D]/30'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-[12px] font-semibold truncate">
                              {opt.title}
                            </p>
                            <p
                              className={`text-[11px] ${
                                active ? 'text-white/70' : 'text-[#6E6E73]'
                              }`}
                            >
                              {opt.category}
                            </p>
                          </div>
                          {active && (
                            <Sparkles className="w-3.5 h-3.5 text-[#FF2FA8] shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Target Horizon */}
                <div>
                  <label className="block text-[12px] font-semibold text-[#6E6E73] mb-2">
                    Horizonte objetivo de ejecución
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {HORIZON_OPTIONS.map((opt) => {
                      const active = horizonId === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setHorizonId(opt.id)}
                          className={`p-3 rounded-xl border text-left cursor-pointer transition-colors ${
                            active
                              ? 'bg-[#0B0B0D] text-white border-[#0B0B0D]'
                              : 'bg-[#F5F5F7] text-[#0B0B0D] border-[#E8E8ED] hover:border-[#0B0B0D]/30'
                          }`}
                        >
                          <p className="text-[13px] font-bold">{opt.label}</p>
                          <p
                            className={`text-[11px] mt-0.5 tabular-nums ${
                              active ? 'text-white/75' : 'text-[#6E6E73]'
                            }`}
                          >
                            {opt.detail}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="wizard-project-summary"
                    className="block text-[12px] font-semibold text-[#6E6E73] mb-1.5"
                  >
                    Objetivo principal y contexto operativo
                  </label>
                  <textarea
                    id="wizard-project-summary"
                    rows={3}
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder={activePreset.placeholderSummary}
                    className="w-full p-3.5 rounded-xl bg-[#F5F5F7] border border-[#D4D4DB] text-[14px] text-[#0B0B0D] focus:bg-white focus:border-[#0B0B0D] focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => goToStep(1)}
                    className="h-11 px-5 rounded-full border border-[#E8E8ED] text-[13px] font-semibold text-[#0B0B0D] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Atrás
                  </button>
                  <button
                    type="button"
                    onClick={() => goToStep(3)}
                    className="h-11 px-6 rounded-full brand-gradient text-[#0B0B0D] text-[14px] font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <span>Revisar hitos</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step-3"
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.18 }}
                className="flex flex-col gap-5"
              >
                <div>
                  <h3 className="text-[18px] font-bold text-[#0B0B0D]">
                    Personaliza tus hitos iniciales
                  </h3>
                  <p className="text-[13px] text-[#6E6E73] mt-1">
                    Estos hitos se crearán directamente en tu tablero de{' '}
                    <strong>Mis Proyectos</strong> para hacer seguimiento en
                    vivo.
                  </p>
                </div>

                <ul className="flex flex-col gap-2">
                  {milestones.map((m, idx) => (
                    <li
                      key={`${idx}-${m}`}
                      className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-[#F5F5F7] border border-[#E8E8ED] text-[13px] text-[#0B0B0D]"
                    >
                      <span className="inline-flex items-center gap-2.5 min-w-0">
                        <span className="font-mono text-[11px] font-bold text-[#6E6E73] tabular-nums shrink-0">
                          0{idx + 1}
                        </span>
                        <span className="truncate font-medium">{m}</span>
                      </span>
                      {milestones.length > 1 && (
                        <button
                          type="button"
                          aria-label={`Quitar hito ${m}`}
                          onClick={() => handleRemoveMilestone(idx)}
                          className="text-[#6E6E73] hover:text-[#DC2626] p-1 cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </li>
                  ))}
                </ul>

                {milestones.length < 6 && (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={customMilestone}
                      onChange={(e) => setCustomMilestone(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddMilestone();
                        }
                      }}
                      placeholder="Agregar hito personalizado (máx. 6)..."
                      className="flex-1 h-10 px-3.5 rounded-xl bg-[#F5F5F7] border border-[#D4D4DB] text-[13px] text-[#0B0B0D]"
                    />
                    <button
                      type="button"
                      onClick={handleAddMilestone}
                      disabled={!customMilestone.trim()}
                      className="h-10 px-4 rounded-xl bg-[#0B0B0D] text-white text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40 whitespace-nowrap shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Agregar
                    </button>
                  </div>
                )}

                <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#F0F0F4]">
                  <button
                    type="button"
                    onClick={() => goToStep(2)}
                    className="h-11 px-5 rounded-full border border-[#E8E8ED] text-[13px] font-semibold text-[#0B0B0D] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Editar alcance
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => void handleConfirmSubmit()}
                    className="h-11 px-7 rounded-full brand-gradient text-[#0B0B0D] text-[14px] font-bold inline-flex items-center gap-2 cursor-pointer disabled:opacity-50 whitespace-nowrap"
                  >
                    <Sparkles className="w-4 h-4" />
                    {submitting ? 'Registrando...' : 'Lanzar solicitud SIP'}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* RIGHT COLUMN: LIVE EXECUTIVE PREVIEW */}
        <aside className="rounded-[24px] bg-[#121216] text-white border border-[#24242C] p-6 md:p-7 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center justify-between gap-2 pb-4 mb-4 border-b border-white/10 text-[12px]">
              <span className="text-white/60">Vista previa en vivo</span>
              <span
                className="font-semibold"
                style={{ color: activePreset.accentHex }}
              >
                {selectedCategory}
              </span>
            </div>

            <h3 className="text-[22px] font-bold tracking-tight leading-snug text-white mb-2">
              {title.trim() || 'Tu nueva iniciativa PRISMA'}
            </h3>
            <p className="text-[13px] leading-relaxed text-white/75">
              {summary.trim() ||
                'Completa los pasos para estructurar el alcance, beneficio SIP y la ruta de entregables.'}
            </p>
          </div>

          <dl className="flex flex-col divide-y divide-white/10 text-[13px]">
            <div className="py-2.5 flex items-center justify-between gap-3">
              <dt className="text-white/60">Beneficio aplicado</dt>
              <dd className="font-semibold text-white text-right truncate max-w-[180px]">
                {benefitApplied}
              </dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-3">
              <dt className="text-white/60">Horizonte</dt>
              <dd className="font-semibold text-white tabular-nums">
                {activeHorizon.detail}
              </dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-3">
              <dt className="text-white/60">Respuesta SLA ({tierMeta.name})</dt>
              <dd className="font-mono font-semibold text-[#FF2FA8] tabular-nums">
                {slaLabel}
              </dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-3">
              <dt className="text-white/60">Hitos planificados</dt>
              <dd className="font-mono font-semibold text-white tabular-nums">
                {milestones.length}
              </dd>
            </div>
          </dl>
        </aside>
      </div>
    </section>
  );
}
