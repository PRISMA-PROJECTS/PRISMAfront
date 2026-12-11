import { ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface FranjaCTAProps {
  title?: ReactNode;
  buttonText?: string;
  onButtonClick?: () => void;
  layout?: 'stacked' | 'row';
}

export function FranjaCTA({
  title = (
    <>
      <span>Cuéntanos</span>
      <br />
      <span>qué quieres</span>
      <br />
      <span>mejorar.</span>
    </>
  ),
  buttonText = 'Empezar un proyecto',
  onButtonClick,
  layout = 'stacked',
}: FranjaCTAProps) {
  const shouldReduceMotion = useReducedMotion();

  const handleAction = () => {
    if (onButtonClick) {
      onButtonClick();
    } else {
      window.history.pushState({ page: 'contacto' }, '', '/contacto');
      window.dispatchEvent(new PopStateEvent('popstate'));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <section className="w-full brand-gradient text-[#0B0B0D] overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-20 md:py-28">
        {layout === 'row' ? (
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-10">
            <h2 className="text-[40px] sm:text-[56px] lg:text-[80px] font-bold leading-[1] tracking-[-0.04em] text-[#0B0B0D] max-w-[760px] text-balance">
              {title}
            </h2>
            <div className="shrink-0">
              <motion.button
                onClick={handleAction}
                whileHover={
                  shouldReduceMotion
                    ? undefined
                    : { scale: 1.03, filter: 'brightness(1.15)' }
                }
                whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                transition={{ duration: 0.2 }}
                className="h-[52px] md:h-[60px] px-8 md:px-10 rounded-full bg-[#0B0B0D] text-white font-semibold text-[17px] md:text-[19px] whitespace-nowrap shadow-none cursor-pointer flex items-center justify-center transition-all"
              >
                {buttonText}
              </motion.button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-start gap-10 md:gap-14">
            <h2 className="text-[52px] sm:text-[76px] lg:text-[112px] xl:text-[128px] font-bold leading-[0.95] tracking-[-0.045em] text-[#0B0B0D] text-balance">
              {title}
            </h2>
            <motion.button
              onClick={handleAction}
              whileHover={
                shouldReduceMotion
                  ? undefined
                  : { scale: 1.03, filter: 'brightness(1.15)' }
              }
              whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="h-[52px] md:h-[60px] px-8 md:px-10 rounded-full bg-[#0B0B0D] text-white font-semibold text-[17px] md:text-[19px] whitespace-nowrap shadow-none cursor-pointer flex items-center justify-center transition-all"
            >
              {buttonText}
            </motion.button>
          </div>
        )}
      </div>
    </section>
  );
}
