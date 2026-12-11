import { useState, useEffect } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { EtiquetaEstado } from '../components/EtiquetaEstado.tsx';
import { FranjaCTA } from '../components/FranjaCTA.tsx';
import { Footer } from '../components/Footer.tsx';
import { Reveal } from '../components/Reveal.tsx';
import { CarruselTestimonios } from '../components/CarruselTestimonios.tsx';
import type { NavigateOptions } from '../App.tsx';

interface ProyectosProps {
  onNavigate: (page: string, options?: string | NavigateOptions) => void;
}

export function Proyectos({ onNavigate }: ProyectosProps) {
  const shouldReduceMotion = useReducedMotion();

  // Filter chips in the hero (real filtering matching card stages)
  const [selectedChip, setSelectedChip] = useState<string>('Todos');
  const chips = ['Todos', 'Concepto', 'En desarrollo', 'En construcción'];

  const showPos =
    selectedChip === 'Todos' || selectedChip === 'En desarrollo';
  const showChat = selectedChip === 'Todos' || selectedChip === 'Concepto';
  const showOs =
    selectedChip === 'Todos' || selectedChip === 'En construcción';
  const showConsultorios =
    selectedChip === 'Todos' || selectedChip === 'Concepto';

  // Subtle 8s loop micro-animation cycle
  const [stepCycle, setStepCycle] = useState(0);

  useEffect(() => {
    if (shouldReduceMotion) return;
    const interval = setInterval(() => {
      setStepCycle((prev) => (prev + 1) % 4);
    }, 2000); // 4 steps x 2s = 8s loop with settle
    return () => clearInterval(interval);
  }, [shouldReduceMotion]);

  return (
    <div className="w-full bg-white text-[#0B0B0D]">
      {/* 2. Hero (Blanco, 64 px arriba y 56 abajo) */}
      <section className="w-full bg-white pt-[64px] pb-[56px]">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          <Reveal>
            <h1 className="text-[52px] sm:text-[80px] lg:text-[112px] xl:text-[128px] font-bold leading-[0.95] tracking-[-0.045em] text-[#0B0B0D]">
              Lo que
              <br />
              construimos<span className="text-[#FF2FA8]">.</span>
            </h1>
          </Reveal>

          {/* Chips de filtro funcional */}
          <Reveal delay={0.2}>
            <div className="mt-10 flex flex-wrap gap-2.5 sm:gap-3">
              {chips.map((chip) => {
                const isSelected = selectedChip === chip;
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() =>
                      setSelectedChip(
                        chip === 'Todos'
                          ? 'Todos'
                          : isSelected
                            ? 'Todos'
                            : chip
                      )
                    }
                    className={`px-4 py-2 rounded-full border text-[14px] font-medium tracking-tight cursor-pointer transition-all duration-200 select-none whitespace-nowrap shrink-0 ${
                      isSelected
                        ? 'border-[#0B0B0D] bg-[#0B0B0D] text-white'
                        : 'border-[#E8E8ED] bg-white text-[#6E6E73] hover:border-[#0B0B0D] hover:text-[#0B0B0D]'
                    }`}
                  >
                    {chip}
                  </button>
                );
              })}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3. Cuadrícula bento (Fondo #F5F5F7, 48 px de margen abajo) */}
      <section className="w-full bg-[#F5F5F7] pt-16 pb-[48px]">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          {/* 3 columnas iguales, 3 filas de 310 px (~640 px para 2 filas), 20 px separación */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* POS (columnas 1 a 2, filas 1 a 2, azul, texto tinta) */}
            {showPos && (
            <motion.div
              whileHover={shouldReduceMotion ? undefined : { y: -8 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-2 relative bg-[#4F7BFF] rounded-[50px] p-8 md:p-[44px] text-[#0B0B0D] overflow-hidden flex flex-col justify-between min-h-[580px] lg:min-h-[640px]"
            >
              <div className="relative z-10">
                <div className="mb-6">
                  <EtiquetaEstado
                    estado="En desarrollo"
                    className="border-[#0B0B0D] text-[#0B0B0D]"
                  />
                </div>
                <h3 className="text-[40px] sm:text-[50px] lg:text-[60px] font-bold leading-[1] tracking-[-0.04em] mb-3">
                  PRISMA POS
                </h3>
                <p className="text-[17px] md:text-[19px] font-medium text-[#0B0B0D]/85 max-w-[340px]">
                  Un punto de venta para cada negocio.
                </p>
              </div>

              {/* Ventana blanca de ejemplo que sale cortada por el borde inferior (a 48 px de los lados, 330 px de alto) */}
              <div className="mt-8 lg:mt-0 relative w-full lg:w-[calc(100%-96px)] lg:mx-auto h-[290px] sm:h-[330px] bg-white rounded-t-[28px] p-5 sm:p-7 shadow-sm border border-black/5 flex flex-col sm:flex-row gap-5 overflow-hidden">
                {/* Cuatro teclas de producto a la izquierda */}
                <div className="grid grid-cols-2 gap-2.5 sm:w-1/2 shrink-0">
                  <div className="p-3 bg-[#F5F5F7] rounded-xl flex flex-col justify-between border border-[#E8E8ED]">
                    <span className="text-xs sm:text-sm font-semibold text-[#0B0B0D]">
                      Hamburguesa
                    </span>
                    <span className="text-xs font-mono text-[#6E6E73]">$18.000</span>
                  </div>
                  <div className="p-3 bg-[#F5F5F7] rounded-xl flex flex-col justify-between border border-[#E8E8ED]">
                    <span className="text-xs sm:text-sm font-semibold text-[#0B0B0D]">
                      Papas criollas
                    </span>
                    <span className="text-xs font-mono text-[#6E6E73]">$9.000</span>
                  </div>
                  <div className="p-3 bg-[#F5F5F7] rounded-xl flex flex-col justify-between border border-[#E8E8ED]">
                    <span className="text-xs sm:text-sm font-semibold text-[#0B0B0D]">
                      Limonada
                    </span>
                    <span className="text-xs font-mono text-[#6E6E73]">$8.500</span>
                  </div>
                  <div className="p-3 bg-[#F5F5F7] rounded-xl flex flex-col justify-between border border-[#E8E8ED]">
                    <span className="text-xs sm:text-sm font-semibold text-[#0B0B0D]">
                      Brownie
                    </span>
                    <span className="text-xs font-mono text-[#6E6E73]">$6.500</span>
                  </div>
                </div>

                {/* Pedido a la derecha */}
                <div className="sm:w-1/2 flex flex-col justify-between border-t sm:border-t-0 sm:border-l border-[#E8E8ED] pt-3 sm:pt-0 sm:pl-5">
                  <div className="flex flex-col gap-2">
                    <span className="text-xs uppercase font-semibold text-[#6E6E73] tracking-wider">
                      Pedido actual
                    </span>
                    <div className="flex flex-col gap-1.5 text-xs sm:text-sm font-medium">
                      <motion.div
                        animate={{
                          opacity: stepCycle >= 1 || shouldReduceMotion ? 1 : 0.3,
                          x: stepCycle >= 1 || shouldReduceMotion ? 0 : -6,
                        }}
                        className="flex justify-between"
                      >
                        <span>2 × Hamburguesa</span>
                        <span className="font-mono text-[#6E6E73]">$36.000</span>
                      </motion.div>
                      <motion.div
                        animate={{
                          opacity: stepCycle >= 2 || shouldReduceMotion ? 1 : 0.3,
                          x: stepCycle >= 2 || shouldReduceMotion ? 0 : -6,
                        }}
                        className="flex justify-between"
                      >
                        <span>1 × Limonada</span>
                        <span className="font-mono text-[#6E6E73]">$8.500</span>
                      </motion.div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#E8E8ED] flex items-center justify-between">
                    <div>
                      <span className="text-xs text-[#6E6E73] block">Total</span>
                      <span className="text-lg font-bold font-mono text-[#0B0B0D]">
                        $44.500
                      </span>
                    </div>
                    <button
                      type="button"
                      className="px-5 py-2 rounded-full bg-[#0B0B0D] text-white text-xs sm:text-sm font-semibold transition-all"
                    >
                      Cobrar
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
            )}

            {/* Chat (columna 3, filas 1 a 2, rosa, texto tinta) */}
            {showChat && (
            <motion.div
              whileHover={shouldReduceMotion ? undefined : { y: -8 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="relative bg-[#FF2FA8] rounded-[50px] p-8 md:p-[44px] text-[#0B0B0D] overflow-hidden flex flex-col justify-between min-h-[580px] lg:min-h-[640px]"
            >
              <div className="relative z-10">
                <div className="mb-6">
                  <EtiquetaEstado
                    estado="Concepto"
                    className="border-[#0B0B0D] text-[#0B0B0D]"
                  />
                </div>
                <h3 className="text-[40px] sm:text-[50px] lg:text-[60px] font-bold leading-[1] tracking-[-0.04em] mb-3">
                  Prisma AI Chat
                </h3>
                <p className="text-[17px] md:text-[19px] font-medium text-[#0B0B0D]/85 max-w-[340px]">
                  Atiende pedidos por WhatsApp.
                </p>
              </div>

              {/* Tres globos de conversación */}
              <div className="mt-8 flex flex-col gap-3 max-w-sm">
                {/* Cliente (negro) */}
                <motion.div
                  animate={{
                    opacity: stepCycle >= 1 || shouldReduceMotion ? 1 : 0.2,
                    y: stepCycle >= 1 || shouldReduceMotion ? 0 : 8,
                  }}
                  transition={{ duration: 0.4 }}
                  className="self-end bg-[#0B0B0D] text-white px-4 py-3 rounded-2xl rounded-tr-sm text-sm font-medium max-w-[85%]"
                >
                  Quiero 2 hamburguesas y una limonada
                </motion.div>

                {/* Asistente (blanco) */}
                <motion.div
                  animate={{
                    opacity: stepCycle >= 2 || shouldReduceMotion ? 1 : 0.2,
                    y: stepCycle >= 2 || shouldReduceMotion ? 0 : 8,
                  }}
                  transition={{ duration: 0.4 }}
                  className="self-start bg-white text-[#0B0B0D] px-4 py-3 rounded-2xl rounded-tl-sm text-sm font-medium max-w-[85%] shadow-sm"
                >
                  Total $44.500. ¿Confirmas?
                </motion.div>

                {/* Cliente (negro) */}
                <motion.div
                  animate={{
                    opacity: stepCycle >= 3 || shouldReduceMotion ? 1 : 0.2,
                    y: stepCycle >= 3 || shouldReduceMotion ? 0 : 8,
                  }}
                  transition={{ duration: 0.4 }}
                  className="self-end bg-[#0B0B0D] text-white px-4 py-3 rounded-2xl rounded-tr-sm text-sm font-medium max-w-[85%]"
                >
                  Sí, confirmo
                </motion.div>
              </div>
            </motion.div>
            )}

            {/* OS (columnas 1 a 2, fila 3, morado, texto blanco) */}
            {showOs && (
            <motion.div
              whileHover={shouldReduceMotion ? undefined : { y: -8 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-2 relative bg-[#9B3CF5] rounded-[50px] p-8 md:p-[44px] text-white overflow-hidden flex flex-col lg:flex-row lg:items-center justify-between gap-8 min-h-[310px]"
            >
              <div>
                <div className="mb-6">
                  <EtiquetaEstado
                    estado="En construcción"
                    invert
                  />
                </div>
                <h3 className="text-[40px] sm:text-[50px] lg:text-[60px] font-bold leading-[1] tracking-[-0.04em] mb-3">
                  PRISMA OS
                </h3>
                <p className="text-[17px] md:text-[19px] font-medium text-white/85 max-w-[340px]">
                  Clientes y proyectos en un lugar.
                </p>
              </div>

              {/* Tres filas translúcidas (340 px de ancho) */}
              <div className="w-full lg:w-[340px] flex flex-col gap-2.5 shrink-0">
                <motion.div
                  animate={{
                    x: stepCycle >= 1 || shouldReduceMotion ? 0 : 16,
                    opacity: stepCycle >= 1 || shouldReduceMotion ? 1 : 0.4,
                  }}
                  className="bg-white/15 backdrop-blur-sm px-5 py-3 rounded-2xl flex items-center justify-between text-sm font-medium border border-white/10"
                >
                  <span>Sitio web</span>
                  <span className="text-white/70">Diseño</span>
                </motion.div>

                <motion.div
                  animate={{
                    x: stepCycle >= 2 || shouldReduceMotion ? 0 : 16,
                    opacity: stepCycle >= 2 || shouldReduceMotion ? 1 : 0.4,
                  }}
                  className="bg-white/15 backdrop-blur-sm px-5 py-3 rounded-2xl flex items-center justify-between text-sm font-medium border border-white/10"
                >
                  <span>Punto de venta</span>
                  <span className="text-white/70">Pruebas</span>
                </motion.div>

                <motion.div
                  animate={{
                    x: stepCycle >= 3 || shouldReduceMotion ? 0 : 16,
                    opacity: stepCycle >= 3 || shouldReduceMotion ? 1 : 0.4,
                  }}
                  className="bg-white/15 backdrop-blur-sm px-5 py-3 rounded-2xl flex items-center justify-between text-sm font-medium border border-white/10"
                >
                  <span>Automatización</span>
                  <span className="text-white/70">Entrega</span>
                </motion.div>
              </div>
            </motion.div>
            )}

            {/* Consultorios (columna 3, fila 3, amarillo, texto tinta, título 42 px) */}
            {showConsultorios && (
            <motion.div
              whileHover={shouldReduceMotion ? undefined : { y: -8 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="relative bg-[#FFC928] rounded-[50px] p-8 md:p-[44px] text-[#0B0B0D] overflow-hidden flex flex-col justify-between min-h-[310px]"
            >
              <div>
                <div className="mb-6">
                  <EtiquetaEstado
                    estado="Concepto"
                    className="border-[#0B0B0D] text-[#0B0B0D]"
                  />
                </div>
                <h3 className="text-[34px] sm:text-[38px] lg:text-[42px] font-bold leading-[1] tracking-[-0.04em] mb-3">
                  Consultorios
                </h3>
                <p className="text-[17px] md:text-[19px] font-medium text-[#0B0B0D]/85 max-w-[340px]">
                  Atención inicial y citas.
                </p>
              </div>

              <div className="mt-6 flex items-center gap-2 text-sm font-semibold opacity-75">
                <span>Arquitectura de turnos y agenda</span>
              </div>
            </motion.div>
            )}
          </div>

          {/* Debajo de la cuadrícula a 28 px: nota de 14 px en gris */}
          <div className="mt-7 text-center lg:text-left">
            <p className="text-[14px] text-[#6E6E73]">
              Las pantallas son ejemplos ilustrativos.
            </p>
          </div>
        </div>
      </section>

      {/* 4. Casos de éxito y métricas reales en Colombia */}
      <CarruselTestimonios
        onStartProject={(interest) => onNavigate('contacto', { interest })}
      />

      {/* 5. Franja final con degradado */}
      <FranjaCTA
        layout="row"
        title="¿Tienes un proyecto en mente?"
        buttonText="Empezar un proyecto"
        onButtonClick={() => onNavigate('contacto')}
      />

      {/* Pie de página real sobre #F5F5F7 */}
      <Footer onNavigate={onNavigate} />
    </div>
  );
}
