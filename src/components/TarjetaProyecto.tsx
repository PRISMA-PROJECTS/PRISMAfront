import { motion, useReducedMotion } from 'motion/react';
import { EtiquetaEstado, EstadoType } from './EtiquetaEstado.tsx';

interface TarjetaProyectoProps {
  colorBarra: string; // hex color for 6px top bar
  estado: EstadoType;
  titulo: string;
  descripcion: string;
  onClick?: () => void;
}

export function TarjetaProyecto({
  colorBarra,
  estado,
  titulo,
  descripcion,
  onClick,
}: TarjetaProyectoProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.article
      onClick={onClick}
      whileHover={shouldReduceMotion ? undefined : { y: -8 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="relative bg-white rounded-[50px] p-8 md:p-12 border border-[#E8E8ED] overflow-hidden flex flex-col justify-between cursor-pointer min-h-[320px] h-full"
    >
      {/* 6px top color bar */}
      <div
        style={{ backgroundColor: colorBarra }}
        className="absolute top-0 left-0 right-0 h-[6px]"
      />

      {/* Top section: Status badge */}
      <div className="flex items-center justify-between">
        <EtiquetaEstado estado={estado} colorBorder={colorBarra} />
      </div>

      {/* Content */}
      <div className="mt-8 flex flex-col gap-3 grow">
        <h3 className="text-[32px] sm:text-[36px] md:text-[40px] font-bold tracking-[-0.03em] text-[#0B0B0D] leading-[1.05]">
          {titulo}
        </h3>
        <p className="text-[17px] text-[#6E6E73] leading-relaxed">
          {descripcion}
        </p>
      </div>

      {/* Subtle indicator arrow / action */}
      <div className="mt-8 pt-4 border-t border-[#E8E8ED]/60 flex items-center gap-2 text-sm font-semibold text-[#0B0B0D]">
        <span>Ver en Proyectos</span>
        <span aria-hidden="true" className="text-[18px]">→</span>
      </div>
    </motion.article>
  );
}
