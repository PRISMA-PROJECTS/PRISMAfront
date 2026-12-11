import { useState, useEffect, KeyboardEvent } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  Check,
  ArrowRight,
  Compass,
  GitBranch,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import { FranjaCTA } from '../components/FranjaCTA.tsx';
import { Footer } from '../components/Footer.tsx';
import { Desplegable } from '../components/Desplegable.tsx';
import { Reveal } from '../components/Reveal.tsx';
import type { NavigateOptions } from '../App.tsx';
import type { SipTierOption } from './Contacto.tsx';

interface SIPProps {
  onNavigate: (page: string, options?: string | NavigateOptions) => void;
}

type TierKey = 'essential' | 'plus' | 'premium';

interface NivelBentoData {
  id: TierKey;
  tierOption: Exclude<SipTierOption, 'Sin membresía'>;
  num: string;
  nombre: string;
  publico: string;
  resumen: string;
  tipoAsesoria: string;
  accentColor: string;
  cardPrincipal: {
    etiqueta: string;
    titulo: string;
    subtitulo: string;
    modulos: { titulo: string; estado: string }[];
    resumenFilas: { label: string; valor: string }[];
  };
  cardAsesoria: {
    etiqueta: string;
    titulo: string;
    subtitulo: string;
    mensajes: [string, string, string];
  };
  cardAcceso: {
    etiqueta: string;
    titulo: string;
    subtitulo: string;
    productos: { nombre: string; nivelAcceso: string }[];
  };
  cardDescuentos: {
    etiqueta: string;
    titulo: string;
    subtitulo: string;
    nota: string;
  };
  beneficiosLista: string[];
}

interface ComparativaFila {
  criterio: string;
  descripcion: string;
  essential: string;
  plus: string;
  premium: string;
}

interface ComparativaGrupo {
  id: string;
  titulo: string;
  destacado?: boolean;
  filas: ComparativaFila[];
}

export function SIP({ onNavigate }: SIPProps) {
  const shouldReduceMotion = useReducedMotion();
  const [selectedTier, setSelectedTier] = useState<TierKey>('plus');
  const [stepCycle, setStepCycle] = useState(0);

  // Subtle 8s micro-animation loop matching Proyectos aesthetic
  useEffect(() => {
    if (shouldReduceMotion) return;
    const interval = setInterval(() => {
      setStepCycle((prev) => (prev + 1) % 4);
    }, 2000);
    return () => clearInterval(interval);
  }, [shouldReduceMotion]);

  const niveles: NivelBentoData[] = [
    {
      id: 'essential',
      tierOption: 'Essential',
      num: '01',
      nombre: 'Essential',
      publico: 'Personas y emprendedores',
      resumen:
        'Tu puerta de entrada al ecosistema, herramientas base y formación.',
      tipoAsesoria: 'Orientación base y sesiones prácticas',
      accentColor: '#4F7BFF',
      cardPrincipal: {
        etiqueta: 'Nivel Essential',
        titulo: 'Base Digital',
        subtitulo:
          'Herramientas y formación para iniciar tu proyecto con orden.',
        modulos: [
          { titulo: 'Herramientas base', estado: 'Activo' },
          { titulo: 'Capacitaciones', estado: 'Incluido' },
          { titulo: 'Comunidad PRISMA', estado: 'Acceso' },
          { titulo: 'Novedades', estado: 'Continuo' },
        ],
        resumenFilas: [
          { label: 'Enfoque', valor: 'Primer proyecto digital' },
          { label: 'Beneficio en servicios', valor: 'Descuentos iniciales' },
        ],
      },
      cardAsesoria: {
        etiqueta: 'Formación',
        titulo: 'Aprende sin rodeos',
        subtitulo: 'Capacitaciones prácticas para tomar mejores decisiones.',
        mensajes: [
          'Quiero ordenar mis herramientas digitales',
          'En la sesión práctica definimos tu punto de partida',
          'Perfecto, empecemos mi proyecto',
        ],
      },
      cardAcceso: {
        etiqueta: 'Ecosistema',
        titulo: 'Novedades PRISMA',
        subtitulo: 'Sigue de cerca el avance de nuestras soluciones.',
        productos: [
          { nombre: 'PRISMA POS', nivelAcceso: 'Novedades' },
          { nombre: 'PRISMA OS', nivelAcceso: 'Avances' },
          { nombre: 'Prisma AI Chat', nivelAcceso: 'Comunidad' },
        ],
      },
      cardDescuentos: {
        etiqueta: 'Servicios',
        titulo: 'Descuento inicial',
        subtitulo: 'Condiciones especiales en tu primer desarrollo o sitio web.',
        nota: 'Aplicable al empezar tu proyecto',
      },
      beneficiosLista: [
        'Kit de herramientas digitales base',
        'Capacitaciones prácticas',
        'Descuentos iniciales en servicios',
        'Novedades del ecosistema',
      ],
    },
    {
      id: 'plus',
      tierOption: 'Plus',
      num: '02',
      nombre: 'Plus',
      publico: 'Negocios en crecimiento',
      resumen:
        'Asesorías 1 a 1, tarifas preferenciales y acceso anticipado.',
      tipoAsesoria: 'Asesorías tecnológicas periódicas 1 a 1',
      accentColor: '#9B3CF5',
      cardPrincipal: {
        etiqueta: 'Nivel Plus',
        titulo: 'Impulso Operativo',
        subtitulo:
          'Asesoría técnica y herramientas para automatizar y escalar.',
        modulos: [
          { titulo: 'Asesorías 1 a 1', estado: 'Periódicas' },
          { titulo: 'Herramientas Plus', estado: 'Activo' },
          { titulo: 'Descuentos', estado: 'Preferencial' },
          { titulo: 'Acceso anticipado', estado: 'Habilitado' },
        ],
        resumenFilas: [
          { label: 'Enfoque', valor: 'Automatización y software' },
          { label: 'Beneficio en servicios', valor: 'Descuentos preferenciales' },
        ],
      },
      cardAsesoria: {
        etiqueta: 'Asesoría tecnológica',
        titulo: 'Criterio Técnico',
        subtitulo: 'Acompañamiento directo para resolver cuellos de botella.',
        mensajes: [
          'Necesitamos unir ventas e inventario sin reprocesos',
          'En tu asesoría Plus trazamos el flujo y las integraciones',
          'Listo, iniciemos la implementación',
        ],
      },
      cardAcceso: {
        etiqueta: 'Ecosistema',
        titulo: 'Acceso Anticipado',
        subtitulo: 'Prueba nuevas soluciones antes de su lanzamiento abierto.',
        productos: [
          { nombre: 'PRISMA POS', nivelAcceso: 'Acceso anticipado' },
          { nombre: 'PRISMA OS', nivelAcceso: 'Pruebas tempranas' },
          { nombre: 'Prisma AI Chat', nivelAcceso: 'Beta abierta' },
        ],
      },
      cardDescuentos: {
        etiqueta: 'Servicios',
        titulo: 'Tarifa preferencial',
        subtitulo: 'Descuentos ampliados en software a medida y automatización.',
        nota: 'Aplicable en proyectos activos',
      },
      beneficiosLista: [
        'Todo lo incluido en Essential',
        'Asesorías tecnológicas 1 a 1',
        'Descuentos preferenciales en proyectos',
        'Acceso anticipado a nuevos productos',
      ],
    },
    {
      id: 'premium',
      tierOption: 'Premium',
      num: '03',
      nombre: 'Premium',
      publico: 'Empresas y organizaciones',
      resumen:
        'Acompañamiento técnico continuo y máxima cobertura en soluciones.',
      tipoAsesoria: 'Dirección técnica y acompañamiento continuo',
      accentColor: '#FF2FA8',
      cardPrincipal: {
        etiqueta: 'Nivel Premium',
        titulo: 'Transformación Integral',
        subtitulo:
          'Aliado tecnológico permanente en innovación y evolución digital.',
        modulos: [
          { titulo: 'Acompañamiento', estado: 'Continuo' },
          { titulo: 'Arquitectura', estado: 'Estratégica' },
          { titulo: 'Cobertura máxima', estado: 'Activa' },
          { titulo: 'Pilotos PRISMA', estado: 'Prioridad' },
        ],
        resumenFilas: [
          { label: 'Enfoque', valor: 'Transformación digital integral' },
          { label: 'Beneficio en servicios', valor: 'Mayor cobertura' },
        ],
      },
      cardAsesoria: {
        etiqueta: 'Dirección técnica',
        titulo: 'Aliado Constante',
        subtitulo: 'Acompañamiento continuo de principio a fin y post-entrega.',
        mensajes: [
          'Queremos modernizar toda la operación por etapas',
          'Diseñamos arquitectura, permisos y evolución continua',
          'Arranquemos con el plan completo',
        ],
      },
      cardAcceso: {
        etiqueta: 'Ecosistema',
        titulo: 'Prioridad Total',
        subtitulo: 'Participación preferente en pilotos y lanzamientos.',
        productos: [
          { nombre: 'PRISMA POS', nivelAcceso: 'Piloto prioritario' },
          { nombre: 'PRISMA OS', nivelAcceso: 'Acceso prioritario' },
          { nombre: 'Prisma AI Chat', nivelAcceso: 'Despliegue directo' },
        ],
      },
      cardDescuentos: {
        etiqueta: 'Servicios',
        titulo: 'Máxima cobertura',
        subtitulo: 'Las mejores condiciones en soluciones integrales a medida.',
        nota: 'Beneficio permanente de miembro',
      },
      beneficiosLista: [
        'Todo lo incluido en Plus',
        'Dirección técnica continua',
        'Mayor cobertura en soluciones',
        'Prioridad en pilotos y lanzamientos',
      ],
    },
  ];

  const comparativaGrupos: ComparativaGrupo[] = [
    {
      id: 'asesoria',
      titulo: 'Asesoría tecnológica y acompañamiento',
      destacado: true,
      filas: [
        {
          criterio: 'Tipo de asesoría tecnológica',
          descripcion: 'Nivel de profundidad técnica que recibe tu iniciativa.',
          essential: 'Orientación base y sesiones prácticas grupales',
          plus: 'Asesorías tecnológicas periódicas 1 a 1',
          premium: 'Dirección técnica y acompañamiento estratégico continuo',
        },
        {
          criterio: 'Alcance del diagnóstico',
          descripcion: 'Qué revisamos contigo al evaluar tu operación.',
          essential: 'Definición del punto de partida y herramientas',
          plus: 'Revisión de flujos, cuellos de botella e integraciones',
          premium: 'Arquitectura completa, datos y evolución por etapas',
        },
        {
          criterio: 'Seguimiento en proyectos',
          descripcion: 'Acompañamiento cuando decides construir con PRISMA.',
          essential: 'Guía inicial para estructurar el alcance',
          plus: 'Revisión técnica durante diseño y automatización',
          premium: 'Acompañamiento integral antes, durante y post-entrega',
        },
      ],
    },
    {
      id: 'beneficios',
      titulo: 'Beneficios en servicios y formación',
      filas: [
        {
          criterio: 'Descuentos en servicios PRISMA',
          descripcion: 'Condiciones especiales al contratar soluciones digitales.',
          essential: 'Descuentos iniciales en tu primer desarrollo o web',
          plus: 'Tarifa preferencial en software y automatización',
          premium: 'Mayor cobertura de descuentos en proyectos integrales',
        },
        {
          criterio: 'Capacitaciones y talleres',
          descripcion: 'Transferencia de conocimiento sin tecnicismos.',
          essential: 'Sesiones prácticas abiertas del ecosistema',
          plus: 'Talleres aplicados sobre procesos y herramientas',
          premium: 'Capacitación a medida para tu equipo operativo',
        },
      ],
    },
    {
      id: 'ecosistema',
      titulo: 'Herramientas y acceso al ecosistema',
      filas: [
        {
          criterio: 'Herramientas digitales',
          descripcion: 'Recursos listos para ordenar tu operación diaria.',
          essential: 'Kit de herramientas digitales base',
          plus: 'Herramientas operativas y plantillas avanzadas Plus',
          premium: 'Acceso completo a herramientas y utilidades PRISMA',
        },
        {
          criterio: 'Acceso anticipado (POS, OS, AI Chat)',
          descripcion: 'Disponibilidad de nuevos productos y lanzamientos.',
          essential: 'Novedades y avances del ecosistema',
          plus: 'Acceso anticipado a versiones beta y pruebas',
          premium: 'Prioridad total en pilotos y despliegues directos',
        },
        {
          criterio: 'Perfil recomendado',
          descripcion: 'Para quién genera mayor retorno cada nivel.',
          essential: 'Personas y emprendedores en etapa inicial',
          plus: 'Negocios en crecimiento buscando escalar con orden',
          premium: 'Empresas y organizaciones en transformación integral',
        },
      ],
    },
  ];

  const activeData =
    niveles.find((n) => n.id === selectedTier) || niveles[1];

  const handleStartProject = (
    tier: Exclude<SipTierOption, 'Sin membresía'>,
    interest = 'Software a medida'
  ) => {
    onNavigate('contacto', {
      interest,
      sipTier: tier,
    });
  };

  const handleTabKeyDown = (
    e: KeyboardEvent<HTMLButtonElement>,
    idx: number
  ) => {
    let nextIdx = idx;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      nextIdx = (idx + 1) % niveles.length;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      nextIdx = (idx - 1 + niveles.length) % niveles.length;
    }
    if (nextIdx !== idx) {
      setSelectedTier(niveles[nextIdx].id);
    }
  };

  const dudas = [
    {
      num: '01',
      pregunta: '¿Cómo conecto el SIP con un nuevo proyecto?',
      respuesta:
        'Elige Essential, Plus o Premium y haz clic en Empezar. Irás directo a Contacto con tu nivel preseleccionado para aplicar los beneficios desde el inicio.',
      initialOpen: true,
    },
    {
      num: '02',
      pregunta: '¿Qué diferencia la asesoría de cada nivel?',
      respuesta:
        'Essential ofrece orientación base en sesiones prácticas; Plus incluye asesorías tecnológicas 1 a 1 periódicas; Premium brinda dirección técnica y acompañamiento continuo.',
      initialOpen: false,
    },
    {
      num: '03',
      pregunta: '¿Cómo aplican los descuentos y el acceso anticipado?',
      respuesta:
        'Cada membresía activa condiciones especiales en servicios de software y automatización, además de visibilidad o prioridad en productos como PRISMA POS, PRISMA OS y Prisma AI Chat.',
      initialOpen: false,
    },
    {
      num: '04',
      pregunta: '¿Puedo empezar sin membresía o cambiar de nivel después?',
      respuesta:
        'Sí. Puedes iniciar un proyecto puntual sin membresía o escalar entre Essential, Plus y Premium conforme crezca tu operación.',
      initialOpen: false,
    },
  ];

  return (
    <div className="w-full bg-white text-[#0B0B0D]">
      {/* 1. Hero — Punto de entrada y selector rápido de nivel (Fondo blanco, 64px arriba / 64px abajo) */}
      <section className="w-full bg-white pt-[64px] pb-[64px]">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          <Reveal>
            <span className="inline-block text-[13px] uppercase font-semibold tracking-[0.16em] text-[#6E6E73] mb-6">
              Sistema Integral PRISMA · SIP
            </span>
          </Reveal>

          <Reveal delay={0.08}>
            <h1 className="text-[52px] sm:text-[80px] lg:text-[112px] xl:text-[128px] font-bold leading-[0.95] tracking-[-0.045em] text-[#0B0B0D] max-w-6xl">
              Impulsa tu proyecto
              <br />
              desde el <span className="brand-gradient-text">ecosistema.</span>
            </h1>
          </Reveal>

          <Reveal delay={0.18}>
            <p className="mt-8 text-[20px] md:text-[24px] leading-[1.4] text-[#424245] max-w-[700px]">
              Un programa de membresías en tres niveles —Essential, Plus y
              Premium— para conectar personas, emprendedores y empresas con la
              tecnología, asesorías y soluciones de PRISMA.
            </p>
          </Reveal>

          {/* Conversión directa conectada al nivel activo */}
          <Reveal delay={0.26}>
            <div className="mt-10 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <motion.button
                type="button"
                onClick={() => handleStartProject(activeData.tierOption)}
                whileHover={
                  shouldReduceMotion
                    ? undefined
                    : { scale: 1.03, filter: 'brightness(1.05)' }
                }
                whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                className="h-[54px] px-8 rounded-full brand-gradient text-[#0B0B0D] font-bold text-[17px] cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap transition-all"
              >
                <span>Empezar un proyecto ({activeData.nombre})</span>
                <span aria-hidden="true">→</span>
              </motion.button>

              <motion.button
                type="button"
                onClick={() => {
                  const el = document.getElementById('bento-sip');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
                whileHover={
                  shouldReduceMotion
                    ? undefined
                    : { scale: 1.03, filter: 'brightness(1.05)' }
                }
                whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                className="h-[54px] px-8 rounded-full bg-transparent border border-[#0B0B0D] text-[#0B0B0D] font-semibold text-[17px] cursor-pointer flex items-center justify-center whitespace-nowrap transition-all"
              >
                Explorar beneficios por nivel
              </motion.button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 2. Cuadrícula Bento interactiva inspirada en Proyectos (Fondo #F5F5F7, 120px vertical) */}
      <section id="bento-sip" className="w-full bg-[#F5F5F7] py-[100px] md:py-[120px]">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          {/* Encabezado + Selector de nivel tipo pestañas */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12 md:mb-14">
            <Reveal>
              <span className="block text-[13px] uppercase font-semibold tracking-[0.16em] text-[#6E6E73] mb-4">
                Desglose por nivel
              </span>
              <h2 className="text-[40px] md:text-[72px] font-bold leading-[1] tracking-[-0.04em] text-[#0B0B0D]">
                Lo que desbloqueas
                <br />
                al vincularte<span className="text-[#FF2FA8]">.</span>
              </h2>
            </Reveal>

            {/* Selector de nivel (Role Tablist) */}
            <div
              role="tablist"
              aria-label="Seleccionar nivel SIP"
              className="inline-flex flex-wrap gap-2.5 bg-white p-2 rounded-full border border-[#E8E8ED] self-start lg:self-end"
            >
              {niveles.map((nivel, idx) => {
                const isSelected = selectedTier === nivel.id;
                return (
                  <button
                    key={nivel.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    aria-controls={`bento-panel-${nivel.id}`}
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => setSelectedTier(nivel.id)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                    style={
                      isSelected
                        ? {
                            backgroundColor:
                              nivel.id === 'premium'
                                ? '#0B0B0D'
                                : nivel.accentColor,
                            color:
                              nivel.id === 'plus' || nivel.id === 'premium'
                                ? '#FFFFFF'
                                : '#0B0B0D',
                          }
                        : undefined
                    }
                    className={`px-5 py-2.5 rounded-full text-[14px] md:text-[15px] font-semibold tracking-tight cursor-pointer transition-all duration-250 flex items-center gap-2 whitespace-nowrap ${
                      isSelected
                        ? 'font-bold'
                        : 'text-[#6E6E73] hover:text-[#0B0B0D] bg-transparent'
                    }`}
                  >
                    <span className="font-mono text-xs opacity-75">
                      {nivel.num}
                    </span>
                    <span>{nivel.nombre}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Contenido Bento único e innovador por cada nivel */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`summary-${activeData.id}`}
              initial={
                shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }
              }
              animate={{ opacity: 1, y: 0 }}
              exit={
                shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -12 }
              }
              transition={{
                duration: shouldReduceMotion ? 0 : 0.35,
                ease: [0.16, 1, 0.3, 1],
              }}
              id={`bento-panel-${activeData.id}`}
              role="tabpanel"
            >
              {/* Encabezado contextual rápido del plan seleccionado */}
              <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white rounded-[28px] px-7 py-5 border border-[#E8E8ED]">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-[12px] uppercase font-bold tracking-[0.14em] text-[#6E6E73]">
                    {activeData.num} · {activeData.nombre}
                  </span>
                  <span aria-hidden="true" className="text-[#E8E8ED]">
                    |
                  </span>
                  <span className="text-[14px] font-bold text-[#0B0B0D]">
                    {activeData.publico}
                  </span>
                  <span aria-hidden="true" className="text-[#6E6E73]">
                    ·
                  </span>
                  <p className="text-[15px] md:text-[16px] text-[#424245]">
                    {activeData.resumen}
                  </p>
                </div>
              </div>

              {/* =================================================================
                  DISEÑO 01: ESSENTIAL — Modular, luminoso y didáctico (7/5 + 5/7)
                 ================================================================= */}
              {activeData.id === 'essential' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  {/* Card 1: Ruta de Despegue Digital (Blanco arquitectónico + Azul) */}
                  <motion.div
                    whileHover={
                      shouldReduceMotion ? undefined : { y: -6, scale: 1.015 }
                    }
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="lg:col-span-7 bg-white rounded-[44px] md:rounded-[50px] p-8 md:p-[44px] border border-[#DCE4FF] text-[#0B0B0D] flex flex-col justify-between min-h-[450px] transition-shadow duration-300 hover:shadow-[0_24px_54px_-18px_rgba(79,123,255,0.22)]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-4 mb-6">
                        <span className="text-[12px] uppercase font-bold tracking-[0.14em] text-[#2B5CE6]">
                          Ruta de inicio · Essential
                        </span>
                        <Compass className="w-5 h-5 text-[#4F7BFF]" />
                      </div>
                      <h3 className="text-[36px] sm:text-[44px] lg:text-[52px] font-bold leading-[1] tracking-[-0.04em] mb-3">
                        {activeData.cardPrincipal.titulo}
                      </h3>
                      <p className="text-[17px] text-[#424245] max-w-[460px]">
                        {activeData.cardPrincipal.subtitulo}
                      </p>
                    </div>

                    {/* Línea de ruta en 3 pasos claros para emprender con orden */}
                    <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {[
                        {
                          paso: 'Paso 01',
                          titulo: 'Diagnóstico base',
                          nota: 'Ordena tus herramientas',
                        },
                        {
                          paso: 'Paso 02',
                          titulo: 'Kit Essential',
                          nota: 'Plantillas y sesiones',
                        },
                        {
                          paso: 'Paso 03',
                          titulo: 'Primer lanzamiento',
                          nota: 'Descuento inicial activo',
                        },
                      ].map((etapa, eIdx) => {
                        const isHighlighted =
                          stepCycle % 3 === eIdx && !shouldReduceMotion;
                        return (
                          <div
                            key={etapa.paso}
                            className={`p-4 rounded-2xl border transition-colors ${
                              isHighlighted
                                ? 'bg-[#4F7BFF]/10 border-[#4F7BFF]'
                                : 'bg-[#F5F5F7] border-[#E8E8ED]'
                            }`}
                          >
                            <span className="block text-[11px] font-bold uppercase tracking-wider text-[#2B5CE6] mb-1 tabular-nums">
                              {etapa.paso}
                            </span>
                            <span className="block text-[15px] font-bold text-[#0B0B0D] mb-0.5">
                              {etapa.titulo}
                            </span>
                            <span className="block text-[13px] text-[#6E6E73]">
                              {etapa.nota}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>

                  {/* Card 2: Kit de Herramientas (Azul sólido #4F7BFF) */}
                  <motion.div
                    whileHover={
                      shouldReduceMotion ? undefined : { y: -6, scale: 1.015 }
                    }
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="lg:col-span-5 bg-[#4F7BFF] rounded-[44px] md:rounded-[50px] p-8 md:p-[44px] text-[#0B0B0D] flex flex-col justify-between min-h-[450px] transition-shadow duration-300 hover:shadow-[0_24px_54px_-18px_rgba(79,123,255,0.38)]"
                  >
                    <div>
                      <span className="block text-[12px] uppercase font-bold tracking-[0.14em] text-[#0B0B0D]/75 mb-4">
                        Módulos incluidos
                      </span>
                      <h3 className="text-[32px] sm:text-[38px] font-bold leading-[1.05] tracking-[-0.03em] mb-3">
                        Todo listo para empezar con orden.
                      </h3>
                    </div>

                    <div className="mt-6 grid grid-cols-2 gap-3">
                      {activeData.cardPrincipal.modulos.map((mod) => (
                        <div
                          key={mod.titulo}
                          className="bg-white rounded-2xl p-4 flex flex-col justify-between min-h-[104px]"
                        >
                          <span className="text-[14px] font-bold text-[#0B0B0D]">
                            {mod.titulo}
                          </span>
                          <span className="text-[12px] font-semibold text-[#2B5CE6]">
                            {mod.estado}
                          </span>
                        </div>
                      ))}
                    </div>
                  </motion.div>

                  {/* Card 3: Capacitaciones prácticas (Amarillo #FFC928) */}
                  <motion.div
                    whileHover={
                      shouldReduceMotion ? undefined : { y: -6, scale: 1.015 }
                    }
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="lg:col-span-5 bg-[#FFC928] rounded-[44px] md:rounded-[50px] p-8 md:p-[44px] text-[#0B0B0D] flex flex-col justify-between min-h-[300px] transition-shadow duration-300 hover:shadow-[0_24px_54px_-18px_rgba(255,201,40,0.35)]"
                  >
                    <div>
                      <span className="block text-[12px] uppercase font-bold tracking-[0.14em] text-[#0B0B0D]/75 mb-4">
                        {activeData.cardAsesoria.etiqueta}
                      </span>
                      <h3 className="text-[32px] sm:text-[38px] font-bold leading-[1.05] tracking-[-0.03em] mb-3">
                        {activeData.cardAsesoria.titulo}
                      </h3>
                      <p className="text-[16px] font-medium text-[#0B0B0D]/85">
                        {activeData.cardAsesoria.subtitulo}
                      </p>
                    </div>

                    <div className="mt-6 pt-5 border-t border-[#0B0B0D]/15 flex items-center justify-between gap-4">
                      <span className="text-[14px] font-bold">
                        Sesiones prácticas abiertas
                      </span>
                      <span className="text-[13px] font-semibold text-[#0B0B0D]/75">
                        Sin tecnicismos
                      </span>
                    </div>
                  </motion.div>

                  {/* Card 4: Descuento inicial + Novedades (Naranja #FF8A3D) */}
                  <motion.div
                    whileHover={
                      shouldReduceMotion ? undefined : { y: -6, scale: 1.015 }
                    }
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="lg:col-span-7 bg-[#FF8A3D] rounded-[44px] md:rounded-[50px] p-8 md:p-[44px] text-[#0B0B0D] flex flex-col justify-between min-h-[300px] transition-shadow duration-300 hover:shadow-[0_24px_54px_-18px_rgba(255,138,61,0.38)]"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
                      <div>
                        <span className="block text-[12px] uppercase font-bold tracking-[0.14em] text-[#0B0B0D]/75 mb-4">
                          {activeData.cardDescuentos.etiqueta} · Ecosistema
                        </span>
                        <h3 className="text-[32px] sm:text-[40px] font-bold leading-[1.02] tracking-[-0.03em] mb-3">
                          {activeData.cardDescuentos.titulo}
                        </h3>
                        <p className="text-[16px] md:text-[17px] font-medium text-[#0B0B0D]/85 max-w-[380px]">
                          {activeData.cardDescuentos.subtitulo}
                        </p>
                      </div>

                      <div className="bg-white/90 rounded-2xl p-4 sm:w-[220px] shrink-0">
                        <span className="block text-[11px] uppercase font-bold tracking-wider text-[#6E6E73] mb-2">
                          Avances incluidos
                        </span>
                        <div className="flex flex-col gap-1.5 text-[13px] font-semibold text-[#0B0B0D]">
                          {activeData.cardAcceso.productos.map((p) => (
                            <div
                              key={p.nombre}
                              className="flex justify-between gap-2"
                            >
                              <span>{p.nombre}</span>
                              <span className="text-[#6E6E73] font-normal">
                                {p.nivelAcceso}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="mt-8 flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-[#0B0B0D]/15">
                      <span className="text-[14px] font-semibold">
                        {activeData.cardDescuentos.nota}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleStartProject('Essential')}
                        className="px-5 py-2.5 rounded-full bg-[#0B0B0D] text-white text-[14px] font-semibold cursor-pointer inline-flex items-center gap-2 whitespace-nowrap hover:brightness-110 transition-all"
                      >
                        <span>Activar Essential</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                </div>
              )}

              {/* =================================================================
                  DISEÑO 02: PLUS — Impulso operativo 1 a 1 y flujos (Morado + Rosa)
                 ================================================================= */}
              {activeData.id === 'plus' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                  {/* Card 1: Centro de Flujos y Automatización (Morado #9B3CF5) */}
                  <motion.div
                    whileHover={
                      shouldReduceMotion ? undefined : { y: -6, scale: 1.015 }
                    }
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="lg:col-span-2 bg-[#9B3CF5] border-2 border-[#FF2FA8] rounded-[44px] md:rounded-[50px] p-8 md:p-[44px] text-white flex flex-col justify-between min-h-[520px] transition-shadow duration-300 hover:shadow-[0_24px_56px_-18px_rgba(155,60,245,0.36)]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-4 mb-6">
                        <span className="text-[12px] uppercase font-bold tracking-[0.14em] text-white/85">
                          Opción recomendada · {activeData.cardPrincipal.etiqueta}
                        </span>
                        <GitBranch className="w-5 h-5 text-white" />
                      </div>
                      <h3 className="text-[38px] sm:text-[48px] lg:text-[58px] font-bold leading-[1] tracking-[-0.04em] mb-3">
                        {activeData.cardPrincipal.titulo}
                      </h3>
                      <p className="text-[17px] md:text-[19px] text-white/90 max-w-[460px]">
                        {activeData.cardPrincipal.subtitulo}
                      </p>
                    </div>

                    {/* Visualizador de flujo conectado exclusivo del nivel Plus */}
                    <div className="mt-8 bg-white rounded-[28px] p-5 sm:p-7 text-[#0B0B0D]">
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <span className="text-[12px] uppercase font-bold tracking-wider text-[#6E6E73]">
                          Flujo operativo Plus
                        </span>
                        <span className="text-[12px] font-bold text-[#9B3CF5]">
                          Asesoría + Integraciones
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
                        {[
                          { label: '01 · Entrada', desc: 'Ventas y pedidos' },
                          { label: '02 · Conexión', desc: 'APIs y reglas 1 a 1' },
                          { label: '03 · Control', desc: 'Stock y alertas' },
                        ].map((node, nIdx) => {
                          const activeNode =
                            stepCycle % 3 === nIdx && !shouldReduceMotion;
                          return (
                            <div
                              key={node.label}
                              className={`p-3.5 rounded-2xl border transition-colors ${
                                activeNode
                                  ? 'bg-[#9B3CF5]/10 border-[#9B3CF5]'
                                  : 'bg-[#F5F5F7] border-[#E8E8ED]'
                              }`}
                            >
                              <span className="block text-[11px] font-bold text-[#9B3CF5] tabular-nums">
                                {node.label}
                              </span>
                              <span className="block text-[14px] font-bold text-[#0B0B0D] mt-0.5">
                                {node.desc}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      <div className="pt-4 border-t border-[#E8E8ED] flex flex-wrap items-center justify-between gap-3">
                        <span className="text-[14px] font-semibold text-[#424245]">
                          Incluye todo Essential + sesiones 1 a 1 periódicas
                        </span>
                        <button
                          type="button"
                          onClick={() => handleStartProject('Plus')}
                          className="px-5 py-2 rounded-full bg-[#0B0B0D] text-white text-[13px] font-bold cursor-pointer inline-flex items-center gap-2 whitespace-nowrap hover:brightness-110 transition-all"
                        >
                          <span>Activar Plus</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </motion.div>

                  {/* Card 2: Asesorías 1 a 1 (Rosa #FF2FA8) */}
                  <motion.div
                    whileHover={
                      shouldReduceMotion ? undefined : { y: -6, scale: 1.015 }
                    }
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="bg-[#FF2FA8] rounded-[44px] md:rounded-[50px] p-8 md:p-[44px] text-[#0B0B0D] flex flex-col justify-between min-h-[520px] transition-shadow duration-300 hover:shadow-[0_24px_56px_-18px_rgba(255,47,168,0.36)]"
                  >
                    <div>
                      <span className="block text-[12px] uppercase font-bold tracking-[0.14em] text-[#0B0B0D]/75 mb-4">
                        {activeData.cardAsesoria.etiqueta}
                      </span>
                      <h3 className="text-[34px] sm:text-[42px] font-bold leading-[1] tracking-[-0.04em] mb-3">
                        {activeData.cardAsesoria.titulo}
                      </h3>
                      <p className="text-[16px] md:text-[17px] font-medium text-[#0B0B0D]/85">
                        {activeData.cardAsesoria.subtitulo}
                      </p>
                    </div>

                    <div className="mt-8 flex flex-col gap-3">
                      <motion.div
                        animate={{
                          opacity: stepCycle >= 1 || shouldReduceMotion ? 1 : 0.35,
                          y: stepCycle >= 1 || shouldReduceMotion ? 0 : 6,
                        }}
                        transition={{ duration: 0.4 }}
                        className="self-end bg-[#0B0B0D] text-white px-4 py-3 rounded-2xl rounded-tr-sm text-[13px] font-medium max-w-[90%]"
                      >
                        {activeData.cardAsesoria.mensajes[0]}
                      </motion.div>
                      <motion.div
                        animate={{
                          opacity: stepCycle >= 2 || shouldReduceMotion ? 1 : 0.35,
                          y: stepCycle >= 2 || shouldReduceMotion ? 0 : 6,
                        }}
                        transition={{ duration: 0.4 }}
                        className="self-start bg-white text-[#0B0B0D] px-4 py-3 rounded-2xl rounded-tl-sm text-[13px] font-medium max-w-[90%]"
                      >
                        {activeData.cardAsesoria.mensajes[1]}
                      </motion.div>
                      <motion.div
                        animate={{
                          opacity: stepCycle >= 3 || shouldReduceMotion ? 1 : 0.35,
                          y: stepCycle >= 3 || shouldReduceMotion ? 0 : 6,
                        }}
                        transition={{ duration: 0.4 }}
                        className="self-end bg-[#0B0B0D] text-white px-4 py-3 rounded-2xl rounded-tr-sm text-[13px] font-medium max-w-[90%]"
                      >
                        {activeData.cardAsesoria.mensajes[2]}
                      </motion.div>
                    </div>
                  </motion.div>

                  {/* Card 3: Tarifa preferencial (Blanco crisp) */}
                  <motion.div
                    whileHover={
                      shouldReduceMotion ? undefined : { y: -6, scale: 1.015 }
                    }
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="bg-white rounded-[44px] md:rounded-[50px] p-8 md:p-[40px] border border-[#E8E8ED] text-[#0B0B0D] flex flex-col justify-between min-h-[280px] transition-shadow duration-300 hover:shadow-[0_24px_54px_-18px_rgba(11,11,13,0.14)]"
                  >
                    <div>
                      <span className="block text-[12px] uppercase font-bold tracking-[0.14em] text-[#9B3CF5] mb-3">
                        {activeData.cardDescuentos.etiqueta}
                      </span>
                      <h3 className="text-[32px] font-bold leading-[1.05] tracking-[-0.03em] mb-3">
                        {activeData.cardDescuentos.titulo}
                      </h3>
                      <p className="text-[15px] text-[#424245]">
                        {activeData.cardDescuentos.subtitulo}
                      </p>
                    </div>
                    <span className="mt-6 text-[13px] font-semibold text-[#6E6E73]">
                      {activeData.cardDescuentos.nota}
                    </span>
                  </motion.div>

                  {/* Card 4: Beta Lab & Acceso Anticipado (Azul #4F7BFF, col-span-2) */}
                  <motion.div
                    whileHover={
                      shouldReduceMotion ? undefined : { y: -6, scale: 1.015 }
                    }
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="lg:col-span-2 bg-[#4F7BFF] rounded-[44px] md:rounded-[50px] p-8 md:p-[40px] text-[#0B0B0D] flex flex-col lg:flex-row lg:items-center justify-between gap-8 min-h-[280px] transition-shadow duration-300 hover:shadow-[0_24px_54px_-18px_rgba(79,123,255,0.38)]"
                  >
                    <div>
                      <span className="block text-[12px] uppercase font-bold tracking-[0.14em] text-[#0B0B0D]/75 mb-3">
                        {activeData.cardAcceso.etiqueta}
                      </span>
                      <h3 className="text-[34px] sm:text-[42px] font-bold leading-[1] tracking-[-0.04em] mb-3">
                        {activeData.cardAcceso.titulo}
                      </h3>
                      <p className="text-[16px] font-medium text-[#0B0B0D]/85 max-w-[340px]">
                        {activeData.cardAcceso.subtitulo}
                      </p>
                    </div>

                    <div className="w-full lg:w-[340px] flex flex-col gap-2.5 shrink-0">
                      {activeData.cardAcceso.productos.map((prod) => (
                        <div
                          key={prod.nombre}
                          className="bg-white/90 px-5 py-3 rounded-2xl flex items-center justify-between text-[14px] font-bold text-[#0B0B0D]"
                        >
                          <span>{prod.nombre}</span>
                          <span className="text-[12px] font-semibold text-[#2B5CE6]">
                            {prod.nivelAcceso}
                          </span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                </div>
              )}

              {/* =================================================================
                  DISEÑO 03: PREMIUM — Arquitectura ejecutiva e integral (12 + 4/4/4)
                 ================================================================= */}
              {activeData.id === 'premium' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  {/* Card 1: Board Ejecutivo de Arquitectura Continua (Full-width Tinta #0B0B0D) */}
                  <motion.div
                    whileHover={
                      shouldReduceMotion ? undefined : { y: -6, scale: 1.01 }
                    }
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="lg:col-span-12 bg-[#0B0B0D] rounded-[44px] md:rounded-[50px] p-8 md:p-[48px] text-white border border-[#26262B] overflow-hidden transition-shadow duration-300 hover:shadow-[0_28px_64px_-20px_rgba(11,11,13,0.45)]"
                  >
                    <div className="w-20 h-1 rounded-full brand-gradient mb-7" />

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                      <div className="lg:col-span-6">
                        <span className="block text-[12px] uppercase font-bold tracking-[0.14em] text-[#FFC928] mb-3">
                          {activeData.cardPrincipal.etiqueta} · Dirección
                          técnica
                        </span>
                        <h3 className="text-[38px] sm:text-[48px] lg:text-[56px] font-bold leading-[1] tracking-[-0.04em] mb-4">
                          {activeData.cardPrincipal.titulo}
                        </h3>
                        <p className="text-[17px] md:text-[19px] text-white/80 max-w-[460px] mb-7">
                          {activeData.cardPrincipal.subtitulo}
                        </p>

                        <button
                          type="button"
                          onClick={() => handleStartProject('Premium')}
                          className="h-[50px] px-7 rounded-full brand-gradient text-[#0B0B0D] text-[15px] font-bold cursor-pointer inline-flex items-center gap-2 whitespace-nowrap hover:brightness-105 transition-all"
                        >
                          <span>Activar Premium</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Stack arquitectónico en 3 capas */}
                      <div className="lg:col-span-6 flex flex-col gap-3">
                        {[
                          {
                            capa: 'Capa 01 · Operación',
                            titulo: 'Flujos, permisos y automatización integral',
                            estado: 'Activa',
                          },
                          {
                            capa: 'Capa 02 · Datos e APIs',
                            titulo: 'Arquitectura conectada entre áreas',
                            estado: 'Estratégica',
                          },
                          {
                            capa: 'Capa 03 · Evolución',
                            titulo: 'Dirección técnica continua post-entrega',
                            estado: 'Permanente',
                          },
                        ].map((layer, lIdx) => {
                          const activeLayer =
                            stepCycle % 3 === lIdx && !shouldReduceMotion;
                          return (
                            <div
                              key={layer.capa}
                              className={`p-4 sm:p-5 rounded-2xl border flex items-center justify-between gap-4 transition-colors ${
                                activeLayer
                                  ? 'bg-white/10 border-[#FF2FA8]'
                                  : 'bg-white/5 border-white/10'
                              }`}
                            >
                              <div>
                                <span className="block text-[11px] uppercase font-bold tracking-wider text-[#FFC928] tabular-nums">
                                  {layer.capa}
                                </span>
                                <span className="block text-[15px] sm:text-[16px] font-bold text-white mt-0.5">
                                  {layer.titulo}
                                </span>
                              </div>
                              <span className="text-[12px] font-semibold text-white/80 shrink-0">
                                {layer.estado}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </motion.div>

                  {/* Card 2: Máxima cobertura (Degradado completo PRISMA) */}
                  <motion.div
                    whileHover={
                      shouldReduceMotion ? undefined : { y: -6, scale: 1.015 }
                    }
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="lg:col-span-4 brand-gradient rounded-[44px] md:rounded-[50px] p-8 md:p-[40px] text-[#0B0B0D] flex flex-col justify-between min-h-[290px] transition-shadow duration-300 hover:shadow-[0_24px_54px_-18px_rgba(255,47,168,0.32)]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <span className="text-[12px] uppercase font-bold tracking-[0.14em] text-[#0B0B0D]/80">
                          {activeData.cardDescuentos.etiqueta}
                        </span>
                        <ShieldCheck className="w-5 h-5 text-[#0B0B0D]" />
                      </div>
                      <h3 className="text-[32px] font-bold leading-[1.05] tracking-[-0.03em] mb-3">
                        {activeData.cardDescuentos.titulo}
                      </h3>
                      <p className="text-[15px] font-medium text-[#0B0B0D]/85">
                        {activeData.cardDescuentos.subtitulo}
                      </p>
                    </div>
                    <span className="mt-6 text-[13px] font-bold text-[#0B0B0D]">
                      {activeData.cardDescuentos.nota}
                    </span>
                  </motion.div>

                  {/* Card 3: Aliado constante (Blanco con borde limpio) */}
                  <motion.div
                    whileHover={
                      shouldReduceMotion ? undefined : { y: -6, scale: 1.015 }
                    }
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="lg:col-span-4 bg-white rounded-[44px] md:rounded-[50px] p-8 md:p-[40px] border border-[#E8E8ED] text-[#0B0B0D] flex flex-col justify-between min-h-[290px] transition-shadow duration-300 hover:shadow-[0_24px_54px_-18px_rgba(11,11,13,0.14)]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <span className="text-[12px] uppercase font-bold tracking-[0.14em] text-[#6E6E73]">
                          {activeData.cardAsesoria.etiqueta}
                        </span>
                        <Layers className="w-5 h-5 text-[#0B0B0D]" />
                      </div>
                      <h3 className="text-[32px] font-bold leading-[1.05] tracking-[-0.03em] mb-3">
                        {activeData.cardAsesoria.titulo}
                      </h3>
                      <p className="text-[15px] text-[#424245]">
                        {activeData.cardAsesoria.subtitulo}
                      </p>
                    </div>
                    <div className="mt-6 pt-4 border-t border-[#E8E8ED] flex justify-between text-[13px] font-semibold text-[#0B0B0D]">
                      <span>Antes · Durante · Post-entrega</span>
                    </div>
                  </motion.div>

                  {/* Card 4: Prioridad Total en Pilotos (Tinta oscura #16161B) */}
                  <motion.div
                    whileHover={
                      shouldReduceMotion ? undefined : { y: -6, scale: 1.015 }
                    }
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="lg:col-span-4 bg-[#16161B] rounded-[44px] md:rounded-[50px] p-8 md:p-[40px] border border-[#26262B] text-white flex flex-col justify-between min-h-[290px] transition-shadow duration-300 hover:shadow-[0_24px_56px_-18px_rgba(11,11,13,0.45)]"
                  >
                    <div>
                      <span className="block text-[12px] uppercase font-bold tracking-[0.14em] text-[#FFC928] mb-4">
                        {activeData.cardAcceso.etiqueta}
                      </span>
                      <h3 className="text-[32px] font-bold leading-[1.05] tracking-[-0.03em] mb-4">
                        {activeData.cardAcceso.titulo}
                      </h3>
                    </div>

                    <div className="flex flex-col gap-2">
                      {activeData.cardAcceso.productos.map((prod) => (
                        <div
                          key={prod.nombre}
                          className="bg-white/8 border border-white/10 px-4 py-2.5 rounded-xl flex items-center justify-between text-[13px] font-medium"
                        >
                          <span className="font-bold text-white">
                            {prod.nombre}
                          </span>
                          <span className="text-[#FFC928] font-semibold">
                            {prod.nivelAcceso}
                          </span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Barra de conversión debajo de la cuadrícula Bento con botón CTA degradado */}
          <div className="mt-10 md:mt-12 pt-8 border-t border-[#E8E8ED] flex flex-col md:flex-row md:items-center justify-between gap-6">
            <p className="text-[14px] md:text-[15px] text-[#6E6E73]">
              Las tarjetas ilustran cómo se integran los beneficios del nivel{' '}
              <strong className="text-[#0B0B0D]">{activeData.nombre}</strong>{' '}
              dentro de tu proyecto.
            </p>

            <motion.button
              type="button"
              onClick={() => handleStartProject(activeData.tierOption)}
              whileHover={
                shouldReduceMotion
                  ? undefined
                  : { scale: 1.03, filter: 'brightness(1.05)' }
              }
              whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
              className="h-[58px] px-9 rounded-full brand-gradient text-[#0B0B0D] font-bold text-[17px] cursor-pointer flex items-center justify-center gap-2.5 whitespace-nowrap transition-all shrink-0"
            >
              <span>Empezar un proyecto con {activeData.nombre}</span>
              <span aria-hidden="true" className="text-xl">
                →
              </span>
            </motion.button>
          </div>
        </div>
      </section>

      {/* 3. Escoge tu nivel — Glassmorphism sutil sobre lienzo #F5F5F7 con halos suaves */}
      <section
        id="elegir-nivel"
        className="relative overflow-hidden w-full bg-[#F5F5F7] py-[110px] md:py-[130px]"
      >
        {/* Halos sutiles para refracción glassmorphism */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-[8%] w-[380px] h-[380px] rounded-full bg-[#4F7BFF]/14 blur-[90px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 w-[440px] h-[440px] rounded-full bg-[#FF2FA8]/12 blur-[100px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-[8%] w-[380px] h-[380px] rounded-full bg-[#FF8A3D]/14 blur-[90px]"
        />

        <div className="relative z-10 max-w-[1440px] mx-auto px-6 md:px-12">
          <div className="text-center max-w-[680px] mx-auto mb-14 md:mb-16">
            <Reveal>
              <span className="block text-[13px] uppercase font-semibold tracking-[0.16em] text-[#6E6E73] mb-4">
                Planes de vinculación · SIP
              </span>
              <h2 className="text-[40px] md:text-[76px] font-bold leading-[1] tracking-[-0.04em] text-[#0B0B0D] mb-5">
                Escoge tu nivel<span className="text-[#FF2FA8]">.</span>
              </h2>
            </Reveal>

            <Reveal delay={0.1}>
              <p className="text-[17px] md:text-[19px] leading-[1.5] text-[#424245]">
                Tres caminos claros para empezar o escalar dentro de PRISMA,
                sin letras pequeñas.
              </p>
            </Reveal>
          </div>

          <div className="sip-card-container grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8 items-stretch max-w-[1220px] mx-auto">
            {niveles.map((nivel, idx) => {
              const isEssential = nivel.id === 'essential';
              const isFeatured = nivel.id === 'plus';
              const isPremium = nivel.id === 'premium';
              const stageSub = isEssential
                ? '/ inicio'
                : isFeatured
                  ? '/ periódicas'
                  : '/ integral';

              return (
                <Reveal
                  key={nivel.id}
                  delay={idx * 0.08}
                  className={`h-full ${isFeatured ? 'z-10 my-3 lg:my-0' : ''}`}
                >
                  <motion.article
                    whileHover={
                      shouldReduceMotion
                        ? undefined
                        : { y: isFeatured ? -8 : -5, scale: 1.015 }
                    }
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className={`relative rounded-[44px] md:rounded-[50px] p-8 md:p-10 flex flex-col justify-between h-full transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] text-[#0B0B0D] backdrop-blur-2xl ring-1 ring-inset ring-white/75 ${
                      isFeatured
                        ? 'bg-gradient-to-br from-[#FF2FA8]/14 via-white/75 to-[#9B3CF5]/12 lg:scale-[1.03] lg:-translate-y-2 border-2 border-[#FF2FA8] shadow-[0_24px_60px_-20px_rgba(11,11,13,0.14)] hover:shadow-[0_32px_72px_-18px_rgba(255,47,168,0.22)]'
                        : isPremium
                          ? 'bg-gradient-to-br from-[#FFB547]/16 via-white/65 to-[#FF7A2F]/12 border border-white/80 hover:border-[#0B0B0D]/20 hover:shadow-[0_20px_48px_-20px_rgba(11,11,13,0.12)]'
                          : 'bg-gradient-to-br from-[#4F7BFF]/14 via-white/65 to-white/55 border border-white/80 hover:border-[#0B0B0D]/20 hover:shadow-[0_20px_48px_-20px_rgba(11,11,13,0.12)]'
                    }`}
                  >
                    {isFeatured && (
                      <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full bg-[#FF2FA8] text-[#0B0B0D] text-[12px] font-semibold tracking-tight whitespace-nowrap">
                        Opción recomendada
                      </span>
                    )}

                    <div>
                      <h3 className="text-[26px] md:text-[28px] font-bold tracking-[-0.02em] leading-tight text-[#0B0B0D] text-center mb-5">
                        {nivel.nombre}
                      </h3>

                      {/* Bloque focal limpio (sin precios inventados) */}
                      <div className="mb-3 flex flex-wrap items-baseline justify-center gap-2 text-center">
                        <span className="text-[28px] md:text-[32px] font-bold tracking-[-0.03em] leading-tight text-[#0B0B0D]">
                          {isEssential
                            ? 'Orientación base'
                            : isFeatured
                              ? 'Asesorías 1 a 1'
                              : 'Dirección continua'}
                        </span>
                        <span className="text-[14px] font-medium text-[#6E6E73]">
                          {stageSub}
                        </span>
                      </div>

                      <p className="text-[15px] leading-relaxed text-[#424245] text-center">
                        {nivel.resumen}
                      </p>

                      {/* Línea divisoria limpia */}
                      <div className="my-7 border-t border-[#E8E8ED]" />

                      {/* Lista corta minimalista */}
                      <ul className="flex flex-col gap-3.5 mb-9">
                        {nivel.beneficiosLista.map((beneficio, bIdx) => (
                          <li
                            key={bIdx}
                            className="flex items-center gap-3 text-[15px] font-medium text-[#0B0B0D]"
                          >
                            <span
                              style={{
                                backgroundColor: isFeatured
                                  ? 'rgba(155, 60, 245, 0.14)'
                                  : isPremium
                                    ? 'rgba(255, 47, 168, 0.14)'
                                    : 'rgba(79, 123, 255, 0.14)',
                              }}
                              className="w-5 h-5 rounded-md flex items-center justify-center shrink-0 text-[#0B0B0D]"
                            >
                              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                            </span>
                            <span>{beneficio}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex flex-col items-center gap-3 pt-2">
                      <motion.button
                        type="button"
                        onClick={() => handleStartProject(nivel.tierOption)}
                        aria-label={`Empezar un proyecto con ${nivel.nombre} en Contacto`}
                        whileHover={
                          shouldReduceMotion
                            ? undefined
                            : { scale: 1.03, filter: 'brightness(1.05)' }
                        }
                        whileTap={
                          shouldReduceMotion ? undefined : { scale: 0.98 }
                        }
                        className={`w-full h-[52px] px-6 rounded-full font-bold text-[15px] cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap transition-all ${
                          isFeatured
                            ? 'brand-gradient text-[#0B0B0D]'
                            : 'bg-[#0B0B0D] text-white'
                        }`}
                      >
                        <span>Empezar con {nivel.nombre}</span>
                        <span aria-hidden="true">→</span>
                      </motion.button>

                      <button
                        type="button"
                        onClick={() =>
                          handleStartProject(
                            nivel.tierOption,
                            'Solo membresía SIP'
                          )
                        }
                        className="py-1 text-[13px] font-medium cursor-pointer transition-colors text-[#6E6E73] hover:text-[#0B0B0D]"
                      >
                        Solo solicitar membresía
                      </button>
                    </div>
                  </motion.article>
                </Reveal>
              );
            })}
          </div>

          {/* Botón centrado inferior hacia la comparativa detallada */}
          <div className="mt-12 flex justify-center">
            <button
              type="button"
              onClick={() => {
                const el = document.getElementById('comparativa-sip');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="h-[46px] px-7 rounded-full bg-[#F5F5F7] hover:bg-[#E8E8ED] border border-[#E8E8ED] text-[14px] font-semibold text-[#0B0B0D] cursor-pointer transition-colors"
            >
              Ver comparativa detallada ↓
            </button>
          </div>
        </div>
      </section>

      {/* 4. Comparativa detallada — Essential vs Plus vs Premium (Fondo #F5F5F7, 120px vertical) */}
      <section
        id="comparativa-sip"
        className="w-full bg-[#F5F5F7] py-[110px] md:py-[130px]"
      >
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12 md:mb-16">
            <Reveal>
              <span className="block text-[13px] uppercase font-semibold tracking-[0.16em] text-[#6E6E73] mb-4">
                Comparativa detallada
              </span>
              <h2 className="text-[40px] md:text-[76px] font-bold leading-[1] tracking-[-0.04em] text-[#0B0B0D]">
                Qué recibe cada nivel
                <br />
                en <span className="brand-gradient-text">detalle.</span>
              </h2>
            </Reveal>

            <Reveal delay={0.12}>
              <p className="text-[17px] md:text-[19px] leading-[1.5] text-[#424245] max-w-[460px]">
                Compara el tipo de asesoría tecnológica, los descuentos en
                servicios y el acceso al ecosistema PRISMA antes de decidir.
              </p>
            </Reveal>
          </div>

          <Reveal delay={0.15}>
            <div className="bg-white rounded-[50px] border border-[#E8E8ED] overflow-hidden">
              {/* Cabecera fija de escritorio para los 3 niveles */}
              <div className="hidden lg:grid lg:grid-cols-[1.25fr_1fr_1fr_1fr] border-b border-[#E8E8ED]">
                <div className="p-8 md:p-10 flex flex-col justify-end">
                  <span className="text-[13px] uppercase font-semibold tracking-[0.16em] text-[#6E6E73] mb-2">
                    Alcance y beneficios
                  </span>
                  <p className="text-[22px] font-bold tracking-tight text-[#0B0B0D]">
                    Matriz de capacidades SIP
                  </p>
                </div>

                {niveles.map((nivel) => {
                  const isActive = selectedTier === nivel.id;
                  return (
                    <div
                      key={`head-${nivel.id}`}
                      className={`p-8 md:p-9 border-l border-[#E8E8ED] flex flex-col justify-between transition-colors ${
                        isActive ? 'bg-[#F5F5F7]/70' : 'bg-white'
                      }`}
                    >
                      <div>
                        <div
                          style={
                            nivel.id === 'premium'
                              ? undefined
                              : { backgroundColor: nivel.accentColor }
                          }
                          className={`h-[6px] w-14 rounded-full mb-5 ${
                            nivel.id === 'premium' ? 'brand-gradient' : ''
                          }`}
                        />
                        <span className="block text-xs font-mono text-[#6E6E73] mb-1">
                          {nivel.num} · {nivel.publico}
                        </span>
                        <h3 className="text-[28px] font-bold tracking-tight text-[#0B0B0D]">
                          {nivel.nombre}
                        </h3>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleStartProject(nivel.tierOption)}
                        className={`mt-5 h-[42px] px-5 rounded-full text-[13px] font-bold cursor-pointer whitespace-nowrap transition-all flex items-center justify-center gap-1.5 ${
                          nivel.id === 'premium'
                            ? 'brand-gradient text-[#0B0B0D]'
                            : 'bg-[#0B0B0D] text-white hover:brightness-110'
                        }`}
                      >
                        <span>Elegir {nivel.nombre}</span>
                        <span aria-hidden="true">→</span>
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Grupos comparativos */}
              {comparativaGrupos.map((grupo, gIdx) => (
                <div
                  key={grupo.id}
                  className={gIdx > 0 ? 'border-t border-[#E8E8ED]' : ''}
                >
                  {/* Subtítulo del grupo */}
                  <div
                    className={`px-6 sm:px-8 md:px-10 py-5 border-b border-[#E8E8ED] flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                      grupo.destacado ? 'bg-[#F5F5F7]' : 'bg-[#F5F5F7]/50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-[13px] font-mono font-bold text-[#6E6E73]">
                        0{gIdx + 1}
                      </span>
                      <h3 className="text-[17px] md:text-[19px] font-bold tracking-tight text-[#0B0B0D]">
                        {grupo.titulo}
                      </h3>
                    </div>
                    {grupo.destacado && (
                      <span className="text-[12px] uppercase font-bold tracking-[0.14em] text-[#9B3CF5]">
                        Diferenciador clave
                      </span>
                    )}
                  </div>

                  {/* Filas */}
                  {grupo.filas.map((fila, fIdx) => (
                    <div
                      key={fila.criterio}
                      className={`grid grid-cols-1 lg:grid-cols-[1.25fr_1fr_1fr_1fr] ${
                        fIdx < grupo.filas.length - 1
                          ? 'border-b border-[#E8E8ED]'
                          : ''
                      }`}
                    >
                      {/* Criterio */}
                      <div className="p-6 sm:px-8 md:px-10 md:py-7 flex flex-col justify-center">
                        <h4 className="text-[17px] font-bold text-[#0B0B0D] mb-1">
                          {fila.criterio}
                        </h4>
                        <p className="text-[14px] text-[#6E6E73] leading-relaxed">
                          {fila.descripcion}
                        </p>
                      </div>

                      {/* Essential */}
                      <div
                        className={`px-6 pb-5 pt-2 lg:p-7 lg:border-l border-[#E8E8ED] flex flex-col justify-center ${
                          selectedTier === 'essential' ? 'lg:bg-[#F5F5F7]/50' : ''
                        }`}
                      >
                        <span className="lg:hidden text-[11px] uppercase font-bold tracking-[0.14em] text-[#424245] mb-1">
                          01 · Essential
                        </span>
                        <p className="text-[15px] font-medium text-[#424245] leading-relaxed">
                          {fila.essential}
                        </p>
                      </div>

                      {/* Plus */}
                      <div
                        className={`px-6 pb-5 pt-2 lg:p-7 lg:border-l border-[#E8E8ED] flex flex-col justify-center ${
                          selectedTier === 'plus' ? 'lg:bg-[#F5F5F7]/70' : ''
                        }`}
                      >
                        <span className="lg:hidden text-[11px] uppercase font-bold tracking-[0.14em] text-[#0B0B0D] mb-1">
                          02 · Plus
                        </span>
                        <p className="text-[15px] font-semibold text-[#0B0B0D] leading-relaxed">
                          {fila.plus}
                        </p>
                      </div>

                      {/* Premium */}
                      <div
                        className={`px-6 pb-6 pt-2 lg:p-7 lg:border-l border-[#E8E8ED] flex flex-col justify-center ${
                          selectedTier === 'premium' ? 'lg:bg-[#F5F5F7]/50' : ''
                        }`}
                      >
                        <span className="lg:hidden text-[11px] uppercase font-bold tracking-[0.14em] text-[#0B0B0D] mb-1">
                          03 · Premium
                        </span>
                        <p className="text-[15px] font-bold text-[#0B0B0D] leading-relaxed">
                          {fila.premium}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ))}

              {/* Barra inferior de cierre dentro de la comparativa */}
              <div className="p-6 sm:p-8 md:p-10 bg-[#F5F5F7]/70 border-t border-[#E8E8ED] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div>
                  <p className="text-[18px] font-bold text-[#0B0B0D]">
                    ¿Ya identificaste el nivel ideal para tu etapa actual?
                  </p>
                  <p className="text-[15px] text-[#424245]">
                    Lleva tu selección directo al formulario de Contacto para
                    aplicar los beneficios desde el inicio.
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <motion.button
                    type="button"
                    onClick={() => handleStartProject(activeData.tierOption)}
                    whileHover={
                      shouldReduceMotion
                        ? undefined
                        : { scale: 1.03, filter: 'brightness(1.05)' }
                    }
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                    className="h-[54px] px-8 rounded-full brand-gradient text-[#0B0B0D] font-bold text-[16px] cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap transition-all"
                  >
                    <span>Empezar proyecto con {activeData.nombre}</span>
                    <span aria-hidden="true">→</span>
                  </motion.button>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5. Dudas sobre el SIP — Acordeón editorial limpio y directo sobre blanco */}
      <section className="w-full bg-white py-[110px] md:py-[130px]">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 md:mb-16">
            <Reveal>
              <span className="block text-[13px] uppercase font-semibold tracking-[0.16em] text-[#6E6E73] mb-4">
                Preguntas frecuentes · SIP
              </span>
              <h2 className="text-[40px] md:text-[80px] font-bold leading-[1] tracking-[-0.04em] text-[#0B0B0D]">
                Dudas sobre el SIP<span className="text-[#FF2FA8]">.</span>
              </h2>
            </Reveal>

            <Reveal delay={0.1}>
              <p className="text-[17px] md:text-[19px] leading-[1.45] text-[#424245] max-w-[420px]">
                Respuestas claras sobre vinculación, asesorías tecnológicas y
                beneficios dentro del ecosistema PRISMA.
              </p>
            </Reveal>
          </div>

          <div className="flex flex-col border-t border-[#E8E8ED]">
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

      {/* 6. Franja final con degradado conectada a Empezar un proyecto */}
      <FranjaCTA
        layout="row"
        title="¿Empezamos tu proyecto con el respaldo del SIP?"
        buttonText={`Empezar un proyecto (${activeData.nombre})`}
        onButtonClick={() => handleStartProject(activeData.tierOption)}
      />

      {/* Pie de página real sobre #F5F5F7 */}
      <Footer onNavigate={onNavigate} />
    </div>
  );
}
