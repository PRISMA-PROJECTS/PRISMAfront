import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';

interface DesplegableProps {
  numero: string;
  titulo: string;
  contenido: string;
  initialOpen?: boolean;
}

export function Desplegable({
  numero,
  titulo,
  contenido,
  initialOpen = false,
}: DesplegableProps) {
  const [isOpen, setIsOpen] = useState(initialOpen);
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="w-full border-b border-[#E8E8ED] bg-transparent transition-colors">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        className="w-full py-8 md:py-10 text-left flex items-start sm:items-center justify-between gap-6 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF2FA8]"
      >
        <div className="flex items-baseline md:items-center gap-6 md:gap-10 grow min-w-0">
          <span className="text-[20px] md:text-[24px] font-bold text-[#6E6E73] shrink-0 font-mono">
            {numero}
          </span>
          <h3 className="text-[28px] sm:text-[36px] md:text-[44px] font-bold tracking-[-0.03em] text-[#0B0B0D] leading-[1.1] text-balance">
            {titulo}
          </h3>
        </div>

        {/* Plus sign in pink #FF2FA8 */}
        <div className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 text-[#FF2FA8] text-3xl font-light">
          <motion.span
            animate={{ rotate: isOpen ? 45 : 0 }}
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : { duration: 0.45, ease: [0.16, 1, 0.3, 1] }
            }
            className="inline-block"
          >
            +
          </motion.span>
        </div>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={
              shouldReduceMotion
                ? { opacity: 1, height: 'auto' }
                : { opacity: 0, height: 0, y: -14 }
            }
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={
              shouldReduceMotion
                ? { opacity: 0, height: 0 }
                : { opacity: 0, height: 0, y: -14 }
            }
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : { duration: 0.45, ease: [0.16, 1, 0.3, 1] }
            }
            className="overflow-hidden"
          >
            <div className="pb-8 md:pb-10 pl-11 md:pl-16 max-w-2xl">
              <p className="text-[19px] md:text-[22px] text-[#424245] leading-relaxed">
                {contenido}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
