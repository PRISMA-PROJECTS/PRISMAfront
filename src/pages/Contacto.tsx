import { useState, useEffect, FocusEvent, FormEvent } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Check,
  Code2,
  Cpu,
  Crown,
  Palette,
  Sparkles,
} from 'lucide-react';
import { Desplegable } from '../components/Desplegable.tsx';
import { Footer } from '../components/Footer.tsx';
import { Reveal } from '../components/Reveal.tsx';
import { useToast } from '../components/ToastProvider.tsx';
import { buildApiUrl, getApiCredentialsMode } from '../lib/api.ts';
import type { NavigateOptions } from '../App.tsx';

export type SipTierOption = 'Sin membresía' | 'Essential' | 'Plus' | 'Premium';

interface FormData {
  nombre: string;
  negocio: string;
  correo: string;
  telefono: string;
  tipoSolucion: string;
  sipTier: SipTierOption;
  horizonte: string;
  mensaje: string;
}

interface ContactoProps {
  onNavigate?: (page: string, options?: string | NavigateOptions) => void;
  initialInterest?: string;
  initialSipTier?: SipTierOption;
}

const SOLUCION_CARDS = [
  {
    id: 'Software a medida',
    desc: 'Aplicaciones web, portales y sistemas de gestión.',
    icon: Code2,
    accent: '#4F7BFF',
    prompts: [
      'Necesito un sistema interno para controlar pedidos e inventarios.',
      'Queremos un portal privado para que nuestros clientes consulten su estado.',
    ],
  },
  {
    id: 'Automatización',
    desc: 'Flujos con IA, CRM, WhatsApp y cotizaciones.',
    icon: Cpu,
    accent: '#FF2FA8',
    prompts: [
      'Queremos automatizar cotizaciones y seguimiento comercial por WhatsApp.',
      'Buscamos conectar formularios web con nuestra hoja de cálculo o CRM.',
    ],
  },
  {
    id: 'Experiencia y diseño',
    desc: 'Sitios web de alto impacto y rediseño UX/UI.',
    icon: Palette,
    accent: '#FF8A3D',
    prompts: [
      'Queremos rediseñar nuestro sitio web para transmitir más confianza y vender mejor.',
      'Necesitamos prototipar la interfaz de un nuevo producto digital.',
    ],
  },
  {
    id: 'Integración y métricas',
    desc: 'APIs, tableros ejecutivos y unificación de datos.',
    icon: BarChart3,
    accent: '#9B3CF5',
    prompts: [
      'Necesitamos un tablero en tiempo real con ventas, costos y cumplimiento.',
      'Queremos integrar dos plataformas que hoy operan por separado.',
    ],
  },
  {
    id: 'Solo membresía SIP',
    desc: 'Acompañamiento técnico continuo, asesorías 1 a 1 y tarifas preferenciales.',
    icon: Crown,
    accent: '#0B0B0D',
    prompts: [
      'Queremos vincular nuestra empresa al SIP para contar con dirección técnica mensual.',
      'Buscamos diagnóstico inicial y acceso a tarifas preferenciales de desarrollo.',
    ],
  },
] as const;

const CONTACTO_DRAFT_KEY = 'prisma_contacto_wizard_draft_v2';

const DEFAULT_FORM_DATA: FormData = {
  nombre: '',
  negocio: '',
  correo: '',
  telefono: '',
  tipoSolucion: 'Software a medida',
  sipTier: 'Sin membresía',
  horizonte: 'Por definir',
  mensaje: '',
};

function readContactoDraft(): { formData: FormData; step: 1 | 2 } | null {
  try {
    const raw = window.sessionStorage.getItem(CONTACTO_DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      formData?: Partial<FormData>;
      step?: number;
    };
    if (!parsed || typeof parsed !== 'object' || !parsed.formData) return null;
    return {
      step: parsed.step === 2 ? 2 : 1,
      formData: {
        ...DEFAULT_FORM_DATA,
        ...parsed.formData,
      },
    };
  } catch {
    return null;
  }
}

export function Contacto({
  onNavigate,
  initialInterest,
  initialSipTier,
}: ContactoProps) {
  const shouldReduceMotion = useReducedMotion();
  const { showToast } = useToast();

  const [initialDraft] = useState(() => readContactoDraft());
  const [step, setStep] = useState<1 | 2>(() =>
    initialDraft ? initialDraft.step : 1
  );
  const [direction, setDirection] = useState<1 | -1>(1);
  const [hasRestoredDraft, setHasRestoredDraft] = useState<boolean>(() =>
    Boolean(
      initialDraft &&
        (initialDraft.formData.nombre ||
          initialDraft.formData.negocio ||
          initialDraft.formData.correo ||
          initialDraft.formData.mensaje ||
          initialDraft.step > 1)
    )
  );

  const [formData, setFormData] = useState<FormData>(() => {
    const base = initialDraft ? initialDraft.formData : DEFAULT_FORM_DATA;
    return {
      ...base,
      tipoSolucion: initialInterest || base.tipoSolucion,
      sipTier: initialSipTier || base.sipTier,
    };
  });

  useEffect(() => {
    if (!initialInterest && !initialSipTier) return;
    setFormData((prev) => ({
      ...prev,
      tipoSolucion: initialInterest || prev.tipoSolucion,
      sipTier: initialSipTier || prev.sipTier,
    }));
  }, [initialInterest, initialSipTier]);

  const [emailError, setEmailError] = useState<string | null>(null);
  const [nombreError, setNombreError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const opcionesSip: {
    id: SipTierOption;
    label: string;
    color: string;
    resumen: string;
  }[] = [
    {
      id: 'Sin membresía',
      label: 'Proyecto puntual',
      color: '#0B0B0D',
      resumen: 'Para resolver un entregable específico con alcance cerrado.',
    },
    {
      id: 'Essential',
      label: 'SIP Essential',
      color: '#4F7BFF',
      resumen:
        'Vinculación Essential: herramientas base, diagnóstico técnico y descuentos iniciales.',
    },
    {
      id: 'Plus',
      label: 'SIP Plus',
      color: '#9B3CF5',
      resumen:
        'Vinculación Plus: asesorías 1 a 1 periódicas, tarifas preferenciales y prioridad en ejecución.',
    },
    {
      id: 'Premium',
      label: 'SIP Premium',
      color: '#FF2FA8',
      resumen:
        'Vinculación Premium: dirección técnica continua y máxima prioridad en entregas.',
    },
  ];

  const activeSipInfo = opcionesSip.find((o) => o.id === formData.sipTier);
  const activeSolution =
    SOLUCION_CARDS.find((s) => s.id === formData.tipoSolucion) ??
    SOLUCION_CARDS[0];

  const validateEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleEmailBlur = (e: FocusEvent<HTMLInputElement>) => {
    const val = e.target.value.trim();
    if (!val) {
      setEmailError('El correo es obligatorio.');
    } else if (!validateEmail(val)) {
      setEmailError('Ingresa un correo electrónico válido.');
    } else {
      setEmailError(null);
    }
  };

  const handleNombreBlur = (e: FocusEvent<HTMLInputElement>) => {
    if (!e.target.value.trim()) {
      setNombreError('El nombre es obligatorio.');
    } else {
      setNombreError(null);
    }
  };

  const navigateStep = (target: 1 | 2) => {
    setDirection(target >= step ? 1 : -1);
    setStep(target);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    let hasError = false;
    if (!formData.nombre.trim()) {
      setNombreError('El nombre es obligatorio.');
      hasError = true;
    }
    if (!formData.correo.trim()) {
      setEmailError('El correo es obligatorio.');
      hasError = true;
    } else if (!validateEmail(formData.correo.trim())) {
      setEmailError('Ingresa un correo electrónico válido.');
      hasError = true;
    }

    if (hasError) {
      showToast('error', 'Revisa tu nombre y correo electrónico antes de enviar.');
      return;
    }

    setIsSubmitting(true);
    try {
      const targetUrl = buildApiUrl('/api/leads');
      const res = await fetch(targetUrl, {
        method: 'POST',
        credentials: getApiCredentialsMode(targetUrl),
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          typeof payload?.message === 'string'
            ? payload.message
            : 'No pudimos registrar tu solicitud en este momento.'
        );
      }

      setIsSubmitted(true);
      setHasRestoredDraft(false);
      try {
        window.sessionStorage.removeItem(CONTACTO_DRAFT_KEY);
      } catch {
        // ignore storage restrictions
      }
      showToast(
        'success',
        'Solicitud recibida. Nuestro equipo se pondrá en contacto contigo.'
      );
    } catch (error) {
      showToast(
        'error',
        error instanceof Error
          ? error.message
          : 'No pudimos conectar con el servidor. Puedes escribirnos por WhatsApp.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (isSubmitted) return;
    try {
      window.sessionStorage.setItem(
        CONTACTO_DRAFT_KEY,
        JSON.stringify({ formData, step })
      );
    } catch {
      // ignore quota/private mode errors
    }
  }, [formData, step, isSubmitted]);

  const resetWizard = () => {
    setIsSubmitted(false);
    setHasRestoredDraft(false);
    setStep(1);
    setDirection(-1);
    setNombreError(null);
    setEmailError(null);
    setFormData(DEFAULT_FORM_DATA);
    try {
      window.sessionStorage.removeItem(CONTACTO_DRAFT_KEY);
    } catch {
      // ignore storage restrictions
    }
  };

  const whatsappSummaryUrl = `https://wa.me/573202875610?text=${encodeURIComponent(
    `Hola PRISMA, soy ${formData.nombre}${formData.negocio ? ` (${formData.negocio})` : ''}. Quiero cotizar un proyecto de ${formData.tipoSolucion} · Modalidad: ${formData.sipTier}.${formData.mensaje ? ` Contexto: ${formData.mensaje}` : ''}`
  )}`;

  const dudas = [
    {
      num: '01',
      pregunta: '¿Cuánto cuesta?',
      respuesta: 'Depende del alcance. Primero entendemos, luego proponemos.',
      initialOpen: true,
    },
    {
      num: '02',
      pregunta: '¿Cuánto tarda?',
      respuesta: 'Lo definimos por escrito en la propuesta.',
      initialOpen: false,
    },
    {
      num: '03',
      pregunta: '¿Qué ventaja tiene empezar un proyecto con el SIP?',
      respuesta:
        'Accedes a descuentos en servicios, asesorías tecnológicas continuas, herramientas digitales y pruebas anticipadas de nuevas soluciones.',
      initialOpen: false,
    },
    {
      num: '04',
      pregunta: '¿Y después de entregar?',
      respuesta: 'Soporte y mejora continua.',
      initialOpen: false,
    },
  ];

  const pasos = [
    {
      num: '01',
      titulo: 'Te respondemos',
      desc: 'Revisamos tu requerimiento y te contactamos directamente.',
    },
    {
      num: '02',
      titulo: 'Hablamos de tu proceso',
      desc: 'Evaluamos la viabilidad técnica, datos, flujos y el nivel SIP ideal.',
    },
    {
      num: '03',
      titulo: 'Te proponemos un camino',
      desc: 'Definimos etapas claras, alcance exacto y entregables reales.',
    },
  ];

  const stageTitles: Record<1 | 2, string> = {
    1: '¿Qué necesitas construir?',
    2: '¿Dónde te contactamos?',
  };

  const stepVariants = {
    initial: (dir: number) =>
      shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: dir * 20 },
    animate: { opacity: 1, x: 0 },
    exit: (dir: number) =>
      shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: dir * -20 },
  };

  return (
    <div className="w-full bg-white text-[#0B0B0D]">
      {/* Zona principal con degradado PRISMA */}
      <section className="w-full brand-gradient text-[#0B0B0D] pt-[72px] pb-[96px] overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          {/* Header del bloque */}
          <div className="mb-12 md:mb-14">
            <span className="inline-block text-[13px] font-semibold uppercase tracking-[0.16em] text-[#0B0B0D] mb-4">
              Empezar un proyecto
            </span>
            <h1 className="text-[44px] sm:text-[64px] lg:text-[84px] font-bold leading-[0.98] tracking-[-0.045em] text-[#0B0B0D] max-w-4xl text-balance">
              Conversemos sobre tu próxima solución digital.
            </h1>
            <p className="mt-5 text-[18px] md:text-[21px] text-[#0B0B0D]/85 max-w-2xl leading-relaxed">
              En 2 pasos breves nos cuentas qué buscas y coordinamos el camino
              más claro para construirlo.
            </p>
          </div>

          {/* Cuadrícula de contacto */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Columna Izquierda (5 columnas) */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              <div className="bg-white/40 backdrop-blur-md rounded-[32px] p-7 md:p-9 border border-[#0B0B0D]/10">
                <span className="text-[12px] font-semibold uppercase tracking-[0.16em] text-[#0B0B0D] block mb-2.5">
                  Canales directos
                </span>
                <h2 className="text-[26px] md:text-[30px] font-bold tracking-[-0.03em] leading-[1.1] text-[#0B0B0D]">
                  Hablemos sin intermediarios.
                </h2>
                <p className="text-[15px] text-[#0B0B0D]/80 mt-2 mb-5 leading-relaxed">
                  Si prefieres una respuesta inmediata, escríbenos directo por
                  WhatsApp o correo.
                </p>

                <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-3 mb-5">
                  <a
                    href="https://wa.me/573202875610"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-[48px] px-6 rounded-full bg-[#0B0B0D] text-white text-[15px] font-semibold flex items-center justify-center gap-2 whitespace-nowrap hover:brightness-110 transition-all"
                  >
                    <span>Escribir por WhatsApp</span>
                    <span aria-hidden="true">→</span>
                  </a>
                  <a
                    href="mailto:contacto@prisma.co"
                    className="h-[48px] px-6 rounded-full bg-white/65 hover:bg-white border border-[#0B0B0D]/20 text-[#0B0B0D] text-[15px] font-semibold flex items-center justify-center whitespace-nowrap transition-colors"
                  >
                    Enviar correo
                  </a>
                </div>

                <div className="pt-4 border-t border-[#0B0B0D]/10 flex items-center justify-between text-[13px] text-[#0B0B0D]/80 font-medium">
                  <span>Sede operativa</span>
                  <span className="font-semibold text-[#0B0B0D]">Colombia</span>
                </div>
              </div>

              <div className="flex flex-col gap-3.5">
                <span className="text-[12px] font-semibold uppercase tracking-[0.16em] text-[#0B0B0D]">
                  Cómo avanzamos
                </span>
                {pasos.map((paso, idx) => (
                  <Reveal key={paso.num} delay={idx * 0.06}>
                    <div className="flex items-start gap-3.5 p-4 rounded-[24px] bg-white/25 backdrop-blur-sm border border-[#0B0B0D]/10">
                      <div className="w-9 h-9 rounded-full bg-[#0B0B0D] text-white flex items-center justify-center font-bold text-[13px] shrink-0 tabular-nums">
                        {paso.num}
                      </div>
                      <div className="flex flex-col">
                        <h3 className="text-[16px] font-bold text-[#0B0B0D] tracking-tight leading-snug">
                          {paso.titulo}
                        </h3>
                        <p className="text-[13px] text-[#0B0B0D]/80 mt-0.5 leading-relaxed">
                          {paso.desc}
                        </p>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>

            {/* Columna Derecha (7 columnas): Asistente Ágil en 2 Pasos */}
            <div className="lg:col-span-7">
              <AnimatePresence mode="wait">
                {!isSubmitted ? (
                  <motion.div
                    key="wizard-shell"
                    initial={
                      shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -16 }
                    }
                    transition={{
                      duration: shouldReduceMotion ? 0 : 0.25,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="bg-white rounded-[32px] p-7 sm:p-10 md:p-11 border border-[#E8E8ED] shadow-sm text-[#0B0B0D]"
                  >
                    {/* Cabecera de progreso en 2 pasos */}
                    <div className="mb-7 pb-5 border-b border-[#E8E8ED]">
                      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#FF2FA8] tabular-nums">
                            Paso {step} de 2
                          </span>
                          {hasRestoredDraft && (
                            <button
                              type="button"
                              onClick={resetWizard}
                              className="text-[11px] font-semibold text-[#6E6E73] hover:text-[#0B0B0D] underline underline-offset-4 cursor-pointer"
                            >
                              Borrador recuperado · Limpiar
                            </button>
                          )}
                        </div>

                        <div
                          role="tablist"
                          aria-label="Pasos del formulario"
                          className="flex items-center gap-1.5"
                        >
                          {([1, 2] as const).map((idx) => {
                            const active = step === idx;
                            const completed = step > idx;
                            return (
                              <button
                                key={idx}
                                type="button"
                                role="tab"
                                aria-selected={active}
                                onClick={() => navigateStep(idx)}
                                className={`h-8 px-3.5 rounded-full text-[12px] font-semibold cursor-pointer transition-colors tabular-nums whitespace-nowrap shrink-0 ${
                                  active
                                    ? 'bg-[#0B0B0D] text-white'
                                    : completed
                                      ? 'bg-[#F5F5F7] text-[#0B0B0D] hover:bg-[#E8E8ED]'
                                      : 'bg-white border border-[#E8E8ED] text-[#6E6E73] hover:text-[#0B0B0D]'
                                }`}
                              >
                                {completed ? '✓ ' : ''}0{idx}{' '}
                                {idx === 1 ? 'Necesidad' : 'Contacto'}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="w-full h-1.5 rounded-full bg-[#F5F5F7] overflow-hidden mb-4">
                        <motion.div
                          className="h-full brand-gradient origin-left"
                          initial={false}
                          animate={{ scaleX: step / 2 }}
                          transition={{
                            duration: shouldReduceMotion ? 0 : 0.25,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                        />
                      </div>

                      <h2 className="text-[24px] sm:text-[30px] font-bold tracking-tight text-[#0B0B0D]">
                        {stageTitles[step]}
                      </h2>
                    </div>

                    <form onSubmit={handleSubmit} noValidate>
                      <AnimatePresence mode="wait" custom={direction}>
                        {/* PASO 1: NECESIDAD + MODALIDAD SIP OPCIONAL + CONTEXTO BREVE */}
                        {step === 1 && (
                          <motion.div
                            key="step-1"
                            custom={direction}
                            variants={stepVariants}
                            initial="initial"
                            animate="animate"
                            exit="exit"
                            transition={{
                              duration: shouldReduceMotion ? 0 : 0.2,
                              ease: [0.16, 1, 0.3, 1],
                            }}
                            className="flex flex-col gap-6"
                          >
                            {/* 1. Qué necesitas */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              {SOLUCION_CARDS.map((card, index) => {
                                const Icon = card.icon;
                                const isSelected =
                                  formData.tipoSolucion === card.id;
                                return (
                                  <button
                                    key={card.id}
                                    type="button"
                                    onClick={() => {
                                      setFormData((prev) => ({
                                        ...prev,
                                        tipoSolucion: card.id,
                                        sipTier:
                                          card.id === 'Solo membresía SIP' &&
                                          prev.sipTier === 'Sin membresía'
                                            ? 'Plus'
                                            : prev.sipTier,
                                      }));
                                    }}
                                    className={`p-3.5 rounded-2xl border text-left transition-colors cursor-pointer flex items-start gap-3 ${
                                      index === SOLUCION_CARDS.length - 1
                                        ? 'sm:col-span-2'
                                        : ''
                                    } ${
                                      isSelected
                                        ? 'bg-[#0B0B0D] text-white border-[#0B0B0D]'
                                        : 'bg-[#F5F5F7] text-[#0B0B0D] border-[#E8E8ED] hover:border-[#0B0B0D]/35'
                                    }`}
                                  >
                                    <span
                                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                                        isSelected
                                          ? 'bg-white/12'
                                          : 'bg-white border border-[#E8E8ED]'
                                      }`}
                                    >
                                      <Icon
                                        className="w-4 h-4"
                                        style={{
                                          color:
                                            isSelected &&
                                            card.accent === '#0B0B0D'
                                              ? '#FF2FA8'
                                              : card.accent,
                                        }}
                                      />
                                    </span>

                                    <div className="min-w-0 flex-1">
                                      <div className="flex items-center justify-between gap-2">
                                        <p className="text-[14px] font-bold leading-snug">
                                          {card.id}
                                        </p>
                                        {isSelected && (
                                          <Check className="w-4 h-4 text-[#FF2FA8] shrink-0" />
                                        )}
                                      </div>
                                      <p
                                        className={`text-[12px] mt-0.5 leading-snug ${
                                          isSelected
                                            ? 'text-white/75'
                                            : 'text-[#6E6E73]'
                                        }`}
                                      >
                                        {card.desc}
                                      </p>
                                    </div>
                                  </button>
                                );
                              })}
                            </div>

                            {/* 2. Modalidad SIP opcional en línea */}
                            <div className="flex flex-col gap-2.5 pt-2 border-t border-[#F0F0F4]">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[13px] font-semibold text-[#0B0B0D]">
                                  Modalidad o plan SIP (opcional)
                                </span>
                                <button
                                  type="button"
                                  onClick={() => onNavigate?.('sip')}
                                  className="text-[12px] font-semibold text-[#6E6E73] hover:text-[#0B0B0D] underline underline-offset-4 cursor-pointer whitespace-nowrap"
                                >
                                  Ver beneficios SIP
                                </button>
                              </div>

                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                {opcionesSip.map((opcion) => {
                                  const isSelected =
                                    formData.sipTier === opcion.id;
                                  return (
                                    <button
                                      key={opcion.id}
                                      type="button"
                                      onClick={() =>
                                        setFormData({
                                          ...formData,
                                          sipTier: opcion.id,
                                        })
                                      }
                                      style={
                                        isSelected &&
                                        opcion.id !== 'Sin membresía'
                                          ? {
                                              borderColor: opcion.color,
                                              backgroundColor:
                                                opcion.id === 'Plus'
                                                  ? '#9B3CF5'
                                                  : opcion.color,
                                              color:
                                                opcion.id === 'Plus'
                                                  ? '#FFFFFF'
                                                  : '#0B0B0D',
                                            }
                                          : undefined
                                      }
                                      className={`h-10 px-3 rounded-xl border text-[12px] font-semibold transition-all cursor-pointer truncate ${
                                        isSelected
                                          ? opcion.id === 'Sin membresía'
                                            ? 'bg-[#0B0B0D] border-[#0B0B0D] text-white'
                                            : 'font-bold'
                                          : 'bg-[#F5F5F7] border-[#E8E8ED] text-[#424245] hover:border-[#0B0B0D]'
                                      }`}
                                    >
                                      {opcion.label}
                                    </button>
                                  );
                                })}
                              </div>

                              {activeSipInfo && (
                                <p className="text-[12px] text-[#6E6E73] leading-relaxed">
                                  {activeSipInfo.resumen}
                                </p>
                              )}
                            </div>

                            {/* 3. Descripción breve opcional */}
                            <div className="flex flex-col gap-2">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <label
                                  htmlFor="mensaje"
                                  className="text-[13px] font-semibold text-[#0B0B0D]"
                                >
                                  Cuéntanos brevemente tu reto (opcional)
                                </label>
                                <div className="flex items-center gap-1.5">
                                  {activeSolution.prompts.map(
                                    (promptText, idx) => (
                                      <button
                                        key={idx}
                                        type="button"
                                        onClick={() =>
                                          setFormData((prev) => ({
                                            ...prev,
                                            mensaje: promptText,
                                          }))
                                        }
                                        className="px-2.5 py-1 rounded-lg bg-[#F5F5F7] hover:bg-[#E8E8ED] text-[11px] font-semibold text-[#0B0B0D] cursor-pointer transition-colors"
                                      >
                                        Ejemplo {idx + 1}
                                      </button>
                                    )
                                  )}
                                </div>
                              </div>

                              <textarea
                                id="mensaje"
                                name="mensaje"
                                rows={3}
                                placeholder="¿Qué proceso quieres automatizar, construir o mejorar?"
                                value={formData.mensaje}
                                onChange={(e) =>
                                  setFormData({
                                    ...formData,
                                    mensaje: e.target.value,
                                  })
                                }
                                className="w-full p-3.5 rounded-2xl bg-[#F5F5F7] text-[14px] text-[#0B0B0D] placeholder:text-[#6E6E73]/70 border border-[#E8E8ED] focus:bg-white focus:border-[#0B0B0D] focus:outline-none resize-none leading-relaxed transition-colors"
                              />
                            </div>

                            <div className="pt-1 flex justify-end">
                              <button
                                type="button"
                                onClick={() => navigateStep(2)}
                                className="h-[50px] px-7 rounded-full bg-[#0B0B0D] hover:bg-[#1E1E24] text-white font-semibold text-[15px] inline-flex items-center gap-2 cursor-pointer whitespace-nowrap transition-colors"
                              >
                                <span>Continuar a tus datos</span>
                                <ArrowRight className="w-4 h-4" />
                              </button>
                            </div>
                          </motion.div>
                        )}

                        {/* PASO 2: TODOS LOS DATOS DE CONTACTO + ENVÍO */}
                        {step === 2 && (
                          <motion.div
                            key="step-2"
                            custom={direction}
                            variants={stepVariants}
                            initial="initial"
                            animate="animate"
                            exit="exit"
                            transition={{
                              duration: shouldReduceMotion ? 0 : 0.2,
                              ease: [0.16, 1, 0.3, 1],
                            }}
                            className="flex flex-col gap-5"
                          >
                            {/* Mini resumen compacto */}
                            <div className="rounded-2xl bg-[#F5F5F7] border border-[#E8E8ED] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-[13px] text-[#424245]">
                              <span>
                                <strong className="text-[#0B0B0D]">
                                  {formData.tipoSolucion}
                                </strong>
                                <span aria-hidden="true"> · </span>
                                {formData.sipTier === 'Sin membresía'
                                  ? 'Proyecto puntual'
                                  : `SIP ${formData.sipTier}`}
                              </span>
                              <button
                                type="button"
                                onClick={() => navigateStep(1)}
                                className="text-[12px] font-semibold text-[#0B0B0D] underline underline-offset-4 cursor-pointer whitespace-nowrap"
                              >
                                Editar selección
                              </button>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div className="flex flex-col gap-1.5">
                                <label
                                  htmlFor="nombre"
                                  className="text-[13px] font-semibold text-[#0B0B0D]"
                                >
                                  Nombre y apellido{' '}
                                  <span className="text-[#FF2FA8]">*</span>
                                </label>
                                <input
                                  id="nombre"
                                  type="text"
                                  name="nombre"
                                  placeholder="Tu nombre completo"
                                  required
                                  value={formData.nombre}
                                  onChange={(e) => {
                                    setFormData({
                                      ...formData,
                                      nombre: e.target.value,
                                    });
                                    if (nombreError) setNombreError(null);
                                  }}
                                  onBlur={handleNombreBlur}
                                  className={`w-full h-[50px] px-4 rounded-2xl bg-[#F5F5F7] text-[15px] text-[#0B0B0D] placeholder:text-[#6E6E73]/70 border transition-colors focus:bg-white focus:outline-none ${
                                    nombreError
                                      ? 'border-[#FF2FA8]'
                                      : 'border-[#E8E8ED] focus:border-[#0B0B0D]'
                                  }`}
                                />
                                {nombreError && (
                                  <span className="text-[12px] font-medium text-[#991B1B]">
                                    {nombreError}
                                  </span>
                                )}
                              </div>

                              <div className="flex flex-col gap-1.5">
                                <label
                                  htmlFor="correo"
                                  className="text-[13px] font-semibold text-[#0B0B0D]"
                                >
                                  Correo electrónico{' '}
                                  <span className="text-[#FF2FA8]">*</span>
                                </label>
                                <input
                                  id="correo"
                                  type="email"
                                  name="correo"
                                  placeholder="nombre@empresa.com"
                                  required
                                  value={formData.correo}
                                  onChange={(e) => {
                                    setFormData({
                                      ...formData,
                                      correo: e.target.value,
                                    });
                                    if (emailError) setEmailError(null);
                                  }}
                                  onBlur={handleEmailBlur}
                                  className={`w-full h-[50px] px-4 rounded-2xl bg-[#F5F5F7] text-[15px] text-[#0B0B0D] placeholder:text-[#6E6E73]/70 border transition-colors focus:bg-white focus:outline-none ${
                                    emailError
                                      ? 'border-[#FF2FA8]'
                                      : 'border-[#E8E8ED] focus:border-[#0B0B0D]'
                                  }`}
                                />
                                {emailError && (
                                  <span className="text-[12px] font-medium text-[#991B1B]">
                                    {emailError}
                                  </span>
                                )}
                              </div>

                              <div className="flex flex-col gap-1.5">
                                <label
                                  htmlFor="telefono"
                                  className="text-[13px] font-semibold text-[#0B0B0D]"
                                >
                                  WhatsApp / Teléfono (opcional)
                                </label>
                                <input
                                  id="telefono"
                                  type="tel"
                                  name="telefono"
                                  placeholder="+57 300 000 0000"
                                  value={formData.telefono}
                                  onChange={(e) =>
                                    setFormData({
                                      ...formData,
                                      telefono: e.target.value,
                                    })
                                  }
                                  className="w-full h-[50px] px-4 rounded-2xl bg-[#F5F5F7] text-[15px] text-[#0B0B0D] placeholder:text-[#6E6E73]/70 border border-[#E8E8ED] focus:bg-white focus:border-[#0B0B0D] focus:outline-none transition-colors"
                                />
                              </div>

                              <div className="flex flex-col gap-1.5">
                                <label
                                  htmlFor="negocio"
                                  className="text-[13px] font-semibold text-[#0B0B0D]"
                                >
                                  Empresa o proyecto (opcional)
                                </label>
                                <input
                                  id="negocio"
                                  type="text"
                                  name="negocio"
                                  placeholder="Ej. Mi Empresa S.A.S."
                                  value={formData.negocio}
                                  onChange={(e) =>
                                    setFormData({
                                      ...formData,
                                      negocio: e.target.value,
                                    })
                                  }
                                  className="w-full h-[50px] px-4 rounded-2xl bg-[#F5F5F7] text-[15px] text-[#0B0B0D] placeholder:text-[#6E6E73]/70 border border-[#E8E8ED] focus:bg-white focus:border-[#0B0B0D] focus:outline-none transition-colors"
                                />
                              </div>
                            </div>

                            <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                              <button
                                type="button"
                                onClick={() => navigateStep(1)}
                                className="h-[48px] px-5 rounded-full border border-[#E8E8ED] text-[#0B0B0D] text-[14px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[#F5F5F7]"
                              >
                                <ArrowLeft className="w-4 h-4" />
                                Atrás
                              </button>

                              <button
                                type="submit"
                                disabled={isSubmitting}
                                className="h-[52px] px-8 rounded-full brand-gradient text-[#0B0B0D] font-bold text-[15px] cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap disabled:opacity-70 transition-all"
                              >
                                <Sparkles className="w-4 h-4" />
                                {isSubmitting
                                  ? 'Enviando...'
                                  : 'Enviar solicitud'}
                              </button>
                            </div>

                            <p className="text-[12px] text-[#6E6E73]">
                              Información tratada con estricta confidencialidad.
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </form>
                  </motion.div>
                ) : (
                  <motion.div
                    key="success-card"
                    initial={
                      shouldReduceMotion
                        ? { opacity: 1 }
                        : { opacity: 0, scale: 0.98 }
                    }
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: shouldReduceMotion ? 0 : 0.35 }}
                    className="bg-white rounded-[32px] p-10 sm:p-14 border border-[#E8E8ED] shadow-sm text-[#0B0B0D] flex flex-col items-start gap-6"
                  >
                    <div className="w-14 h-14 rounded-full bg-[#FF2FA8]/15 text-[#0B0B0D] flex items-center justify-center font-bold text-xl">
                      <Check className="w-6 h-6 text-[#0B0B0D]" />
                    </div>
                    <div>
                      <h2 className="text-[32px] sm:text-[40px] font-bold tracking-tight text-[#0B0B0D] leading-tight">
                        Solicitud recibida, {formData.nombre.split(' ')[0]}.
                      </h2>
                      <p className="mt-3 text-[17px] text-[#424245] leading-relaxed max-w-xl">
                        Revisaremos tu caso para responderte a{' '}
                        <strong className="text-[#0B0B0D]">
                          {formData.correo}
                        </strong>{' '}
                        con un diagnóstico claro y los siguientes pasos.
                      </p>
                    </div>

                    <div className="w-full bg-[#F5F5F7] rounded-2xl p-5 border border-[#E8E8ED] flex flex-col gap-2 text-[14px] text-[#424245]">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-[#0B0B0D]">
                          {formData.tipoSolucion}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {formData.sipTier === 'Sin membresía'
                            ? 'Proyecto puntual'
                            : `Membresía SIP ${formData.sipTier}`}
                        </span>
                      </div>
                      {formData.negocio && (
                        <p className="text-[13px] text-[#6E6E73]">
                          Organización: {formData.negocio}
                        </p>
                      )}
                    </div>

                    <div className="pt-4 border-t border-[#E8E8ED] w-full flex flex-wrap gap-3 items-center justify-between">
                      <a
                        href={whatsappSummaryUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="h-11 px-6 rounded-full bg-[#0B0B0D] text-white font-semibold text-[14px] inline-flex items-center gap-2 whitespace-nowrap hover:bg-[#1E1E24] transition-colors"
                      >
                        Enviar resumen por WhatsApp
                        <ArrowRight className="w-4 h-4" />
                      </a>

                      <button
                        type="button"
                        onClick={resetWizard}
                        className="h-11 px-5 rounded-full bg-[#F5F5F7] text-[#0B0B0D] font-semibold text-[14px] hover:bg-[#E8E8ED] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Nueva solicitud
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* Dudas rápidas */}
      <section className="w-full bg-white py-[120px]">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          <Reveal>
            <h2 className="text-[40px] md:text-[80px] font-bold leading-[1] tracking-[-0.04em] text-[#0B0B0D] mb-12 md:mb-16">
              Dudas rápidas<span className="text-[#FF2FA8]">.</span>
            </h2>
          </Reveal>

          <div className="flex flex-col">
            {dudas.map((duda) => (
              <Desplegable
                key={duda.num}
                numero={duda.num}
                titulo={duda.pregunta}
                contenido={duda.respuesta}
                initialOpen={duda.initialOpen}
              />
            ))}
          </div>
        </div>
      </section>

      <Footer onNavigate={onNavigate} />
    </div>
  );
}
