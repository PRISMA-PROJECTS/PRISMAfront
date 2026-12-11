import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';

export interface BandaItem {
  num: string;
  titulo: string;
  frase: string;
  colorBg: string; // hex
  textoBlanco?: boolean;
  etiquetas: string[];
  initialOpen?: boolean;
}

interface BandaProps {
  item: BandaItem;
}

export function Banda({ item }: BandaProps) {
  const [isOpen, setIsOpen] = useState(Boolean(item.initialOpen));
  const shouldReduceMotion = useReducedMotion();

  const isPurple = Boolean(item.textoBlanco);
  const textColor = isPurple ? 'text-white' : 'text-[#0B0B0D]';
  const subtextColor = isPurple ? 'text-white/80' : 'text-[#0B0B0D]/80';
  const circleBg = isPurple
    ? 'bg-white/15 text-white hover:bg-white/25 border border-white/20'
    : 'bg-[#0B0B0D]/10 text-[#0B0B0D] hover:bg-[#0B0B0D]/20 border border-[#0B0B0D]/15';
  const pillBorder = isPurple
    ? 'border-white text-white'
    : 'border-[#0B0B0D] text-[#0B0B0D]';

  return (
    <div
      style={{ backgroundColor: item.colorBg }}
      className={`w-full overflow-hidden md:transition-[filter] md:duration-300 md:hover:brightness-105 ${textColor}`}
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-7 md:py-9">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          className={`w-full text-left flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-8 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
            isPurple ? 'focus-visible:ring-white' : 'focus-visible:ring-[#0B0B0D]'
          }`}
        >
          {/* Top row / left content */}
          <div className="flex items-baseline md:items-center gap-6 md:gap-10 grow min-w-0">
            {/* Number 48px */}
            <span className="text-[32px] md:text-[48px] font-bold tracking-tight shrink-0 select-none opacity-90">
              {item.num}
            </span>

            {/* Title 64px on desktop, 32px on mobile */}
            <h3 className="text-[32px] sm:text-[44px] md:text-[64px] font-bold tracking-[-0.03em] leading-[1.05] grow min-w-0">
              {item.titulo}
            </h3>
          </div>

          {/* Right side: phrase (320px) and button (56px) */}
          <div className="flex items-center justify-between md:justify-end gap-6 shrink-0 md:w-[420px]">
            <p className={`text-[17px] md:text-[19px] font-medium max-w-[320px] ${subtextColor}`}>
              {item.frase}
            </p>

            {/* Circle 56px with + */}
            <div
              className={`w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center shrink-0 text-2xl font-light transition-transform duration-200 select-none ${circleBg}`}
            >
              <motion.span
                animate={{ rotate: isOpen ? 45 : 0 }}
                transition={
                  shouldReduceMotion
                    ? { duration: 0 }
                    : { duration: 0.24, ease: [0.16, 1, 0.3, 1] }
                }
                className="inline-block"
              >
                +
              </motion.span>
            </div>
          </div>
        </button>

        {/* Collapsible tags drawer */}
        <AnimatePresence initial={false}>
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
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { duration: 0.26, ease: [0.16, 1, 0.3, 1] }
              }
              className="overflow-hidden pt-6"
            >
              <div className="md:ml-[88px] flex flex-wrap gap-3 pb-2">
                {item.etiquetas.map((etiqueta, idx) => (
                  <span
                    key={idx}
                    className={`inline-flex items-center px-4 py-1.5 rounded-full text-[13px] md:text-[14px] font-semibold border-2 whitespace-nowrap bg-transparent ${pillBorder}`}
                  >
                    {etiqueta}
                  </span>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
