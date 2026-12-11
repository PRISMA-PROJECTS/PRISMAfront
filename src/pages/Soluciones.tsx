import { useState, useRef, KeyboardEvent } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { FranjaCTA } from '../components/FranjaCTA.tsx';
import { Footer } from '../components/Footer.tsx';
import { Reveal } from '../components/Reveal.tsx';

interface SolucionesProps {
  onNavigate: (page: string) => void;
}

interface SolucionItem {
  id: string;
  num: string;
  nombre: string;
  colorBg: string;
  textoBlanco?: boolean;
  titulo: string;
  filas: string[];
}

export function Soluciones({ onNavigate }: SolucionesProps) {
  const [activeTab, setActiveTab] = useState(0);
  const [mobileExpanded, setMobileExpanded] = useState<number | null>(0);
  const shouldReduceMotion = useReducedMotion();
  const tabsRef = useRef<(HTMLButtonElement | null)[]>([]);

  const soluciones: SolucionItem[] = [
    {
      id: 'crear',
      num: '01',
      nombre: 'Crear',
      colorBg: '#4F7BFF', // azul = software
      titulo: 'Software a tu medida.',
      filas: [
        'Plataformas y sistemas internos',
        'Portales de clientes y APIs',
        'Hechos para tu forma de trabajar.',
      ],
    },
    {
      id: 'automatizar',
      num: '02',
      nombre: 'Automatizar',
      colorBg: '#9B3CF5', // morado = automatización
      textoBlanco: true,
      titulo: 'Menos tareas repetidas.',
      filas: [
        'Avisos y documentos automáticos',
        'Asistentes con IA',
        'Trazabilidad y control.',
      ],
    },
    {
      id: 'mejorar',
      num: '03',
      nombre: 'Mejorar',
      colorBg: '#FF2FA8', // rosa = experiencia
      titulo: 'Que confíen en ti.',
      filas: ['Interfaces y experiencia', 'Sitios web', 'Identidad visual.'],
    },
    {
      id: 'conectar',
      num: '04',
      nombre: 'Conectar',
      colorBg: '#FF8A3D', // naranja = conexión
      titulo: 'Todo en un lugar.',
      filas: [
        'Ventas, clientes e inventario',
        'Tus herramientas unidas',
        'Diagnóstico tecnológico.',
      ],
    },
  ];

  const pasos = [
    { nombre: 'Entender', color: '#4F7BFF' },
    { nombre: 'Diseñar', color: '#9B3CF5' },
    { nombre: 'Construir', color: '#FF2FA8' },
    { nombre: 'Mejorar', color: '#FF8A3D' },
  ];

  // Keyboard navigation for tablist (ArrowUp, ArrowDown)
  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex = index;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      nextIndex = (index + 1) % soluciones.length;
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      nextIndex = (index - 1 + soluciones.length) % soluciones.length;
    } else if (e.key === 'Home') {
      e.preventDefault();
      nextIndex = 0;
    } else if (e.key === 'End') {
      e.preventDefault();
      nextIndex = soluciones.length - 1;
    }
    if (nextIndex !== index) {
      setActiveTab(nextIndex);
      tabsRef.current[nextIndex]?.focus();
    }
  };

  const current = soluciones[activeTab];
  const isPurple = Boolean(current.textoBlanco);

  return (
    <div className="w-full bg-white text-[#0B0B0D]">
      {/* 2. Hero (Fondo blanco, 64 px arriba y 56 abajo) */}
      <section className="w-full bg-white pt-[64px] pb-[56px]">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 md:gap-12">
            {/* Left: 128px in 2 lines with "caminos." gradient */}
            <Reveal>
              <h1 className="text-[52px] sm:text-[80px] lg:text-[112px] xl:text-[128px] font-bold leading-[0.95] tracking-[-0.045em] text-[#0B0B0D]">
                Cuatro
                <br />
                <span className="brand-gradient-text">caminos.</span>
              </h1>
            </Reveal>

            {/* Right: aligned to base, 24px, max-w 320 */}
            <Reveal delay={0.2}>
              <p className="text-[20px] md:text-[24px] leading-[1.4] text-[#424245] max-w-[320px] lg:pb-3">
                Elige uno. Nosotros ordenamos el resto.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 3. Selector (Fondo #F5F5F7, 120 px abajo) */}
      <section className="w-full bg-[#F5F5F7] pb-[120px] pt-16">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          {/* Desktop view: 2-column layout (1fr, 1.15fr with 24px gap) */}
          <div className="hidden lg:grid grid-cols-[1fr_1.15fr] gap-6 items-stretch">
            {/* Left column: stacked options (role tablist) occupying almost panel height */}
            <div
              role="tablist"
              aria-label="Caminos de PRISMA"
              aria-orientation="vertical"
              className="flex flex-col justify-between py-2"
            >
              {soluciones.map((sol, index) => {
                const isActive = activeTab === index;
                return (
                  <button
                    key={sol.id}
                    ref={(el) => {
                      tabsRef.current[index] = el;
                    }}
                    role="tab"
                    id={`tab-${sol.id}`}
                    aria-selected={isActive}
                    aria-controls={`panel-${sol.id}`}
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => setActiveTab(index)}
                    onKeyDown={(e) => handleKeyDown(e, index)}
                    className="relative text-left cursor-pointer rounded-2xl group transition-all"
                  >
                    <motion.div
                      animate={{
                        x: isActive ? (shouldReduceMotion ? 0 : 18) : 0,
                        color: isActive ? '#0B0B0D' : '#8E8E93',
                      }}
                      transition={{
                        duration: shouldReduceMotion ? 0 : 0.3,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="flex items-baseline gap-4 select-none"
                    >
                      <span className="text-[15px] font-mono font-bold tracking-tight">
                        {sol.num}
                      </span>
                      <span className="text-[64px] xl:text-[88px] font-bold leading-[0.95] tracking-[-0.05em]">
                        {sol.nombre}
                      </span>
                    </motion.div>
                  </button>
                );
              })}
            </div>

            {/* Right column: panel with 560px min height, 50px radius and active background */}
            <div className="relative min-h-[560px] rounded-[50px] overflow-hidden flex flex-col">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  id={`panel-${current.id}`}
                  role="tabpanel"
                  aria-labelledby={`tab-${current.id}`}
                  initial={
                    shouldReduceMotion
                      ? { opacity: 1 }
                      : { opacity: 0, x: 20 }
                  }
                  animate={{ opacity: 1, x: 0 }}
                  exit={
                    shouldReduceMotion
                      ? { opacity: 0 }
                      : { opacity: 0, x: -20 }
                  }
                  transition={{
                    duration: shouldReduceMotion ? 0 : 0.5,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  style={{ backgroundColor: current.colorBg }}
                  className={`w-full h-full p-10 xl:p-14 rounded-[50px] flex flex-col justify-between ${
                    isPurple ? 'text-white' : 'text-[#0B0B0D]'
                  }`}
                >
                  {/* Top: title 64px */}
                  <div>
                    <h3 className="text-[44px] xl:text-[64px] font-bold leading-[1.05] tracking-[-0.03em] mb-10 text-balance">
                      {current.titulo}
                    </h3>

                    {/* Three rows of 30px with 2px top border, staggered (A4) */}
                    <div className="flex flex-col gap-6">
                      {current.filas.map((fila, fIdx) => (
                        <motion.div
                          key={fIdx}
                          initial={
                            shouldReduceMotion
                              ? { opacity: 1, y: 0 }
                              : { opacity: 0, y: 12 }
                          }
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.35,
                            delay: shouldReduceMotion ? 0 : fIdx * 0.08,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          className={`pt-5 border-t-2 ${
                            isPurple ? 'border-white/30' : 'border-[#0B0B0D]/20'
                          }`}
                        >
                          <p className="text-[24px] xl:text-[30px] font-semibold tracking-tight">
                            {fila}
                          </p>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  {/* Bottom: button "Hablemos →" with inverted colors of the panel */}
                  <div className="pt-10">
                    <motion.button
                      onClick={() => onNavigate('contacto')}
                      whileHover={
                        shouldReduceMotion
                          ? undefined
                          : { scale: 1.03, filter: 'brightness(1.1)' }
                      }
                      whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                      className={`h-[52px] px-8 rounded-full font-semibold text-[17px] tracking-tight cursor-pointer flex items-center gap-2 whitespace-nowrap shadow-none transition-all ${
                        isPurple
                          ? 'bg-white text-[#9B3CF5]'
                          : 'bg-[#0B0B0D] text-white'
                      }`}
                    >
                      <span>Hablemos</span>
                      <span aria-hidden="true" className="text-xl">→</span>
                    </motion.button>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Mobile view (390px): full-width expandable colored cards */}
          <div className="lg:hidden flex flex-col gap-4">
            {soluciones.map((sol, index) => {
              const isOpen = mobileExpanded === index;
              const isSolPurple = Boolean(sol.textoBlanco);

              return (
                <div
                  key={sol.id}
                  style={{ backgroundColor: sol.colorBg }}
                  className={`rounded-[36px] overflow-hidden ${
                    isSolPurple ? 'text-white' : 'text-[#0B0B0D]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setMobileExpanded(isOpen ? null : index)
                    }
                    className="w-full p-6 text-left flex items-center justify-between gap-4 cursor-pointer focus:outline-none"
                    aria-expanded={isOpen}
                  >
                    <div className="flex items-center gap-4">
                      <span className="text-sm font-mono font-bold opacity-80">
                        {sol.num}
                      </span>
                      <span className="text-3xl font-bold tracking-tight">
                        {sol.nombre}
                      </span>
                    </div>
                    <span className="text-2xl font-light">
                      {isOpen ? '×' : '+'}
                    </span>
                  </button>

                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={
                          shouldReduceMotion
                            ? { opacity: 1, height: 'auto' }
                            : { opacity: 0, height: 0 }
                        }
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={
                          shouldReduceMotion
                            ? { opacity: 0, height: 0 }
                            : { opacity: 0, height: 0 }
                        }
                        transition={{ duration: 0.35 }}
                        className="px-6 pb-6 pt-2"
                      >
                        <h4 className="text-2xl font-bold mb-4">
                          {sol.titulo}
                        </h4>
                        <div className="flex flex-col gap-3 mb-6">
                          {sol.filas.map((f, idx) => (
                            <p
                              key={idx}
                              className={`text-base pt-2 border-t ${
                                isSolPurple
                                  ? 'border-white/20'
                                  : 'border-[#0B0B0D]/15'
                              }`}
                            >
                              {f}
                            </p>
                          ))}
                        </div>
                        <button
                          onClick={() => onNavigate('contacto')}
                          className={`w-full h-12 rounded-full font-semibold text-sm flex items-center justify-center gap-2 ${
                            isSolPurple
                              ? 'bg-white text-[#9B3CF5]'
                              : 'bg-[#0B0B0D] text-white'
                          }`}
                        >
                          <span>Hablemos</span>
                          <span>→</span>
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Barra de pasos (Blanca, con línea fina arriba y abajo, 40 px de espacio) */}
      <section className="w-full bg-white border-y border-[#E8E8ED] py-10">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          {/* Desktop row, mobile 2 columns */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 items-center justify-between">
            {pasos.map((paso, idx) => (
              <Reveal key={paso.nombre} delay={idx * 0.1}>
                <div className="flex items-center gap-3">
                  <span
                    style={{ backgroundColor: paso.color }}
                    className="w-3.5 h-3.5 rounded-full shrink-0"
                    aria-hidden="true"
                  />
                  <span className="text-[22px] md:text-[30px] font-bold text-[#0B0B0D] tracking-tight">
                    {paso.nombre}
                  </span>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Franja final con degradado */}
      <FranjaCTA
        layout="row"
        title="¿Cuál es tu proceso más pesado?"
        buttonText="Empezar un proyecto"
        onButtonClick={() => onNavigate('contacto')}
      />

      {/* Pie de página real sobre #F5F5F7 */}
      <Footer onNavigate={onNavigate} />
    </div>
  );
}
