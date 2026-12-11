export type EstadoType =
  | 'Concepto'
  | 'Prototipo'
  | 'En desarrollo'
  | 'Piloto'
  | 'En producción'
  | 'En construcción';

interface EtiquetaEstadoProps {
  estado: EstadoType;
  colorBorder?: string;
  className?: string;
  invert?: boolean;
}

export function EtiquetaEstado({
  estado,
  colorBorder,
  className = '',
  invert = false,
}: EtiquetaEstadoProps) {
  const borderStyle = colorBorder
    ? { borderColor: colorBorder }
    : undefined;

  return (
    <span
      style={borderStyle}
      className={`inline-flex items-center px-3.5 py-1 rounded-full text-[13px] font-semibold tracking-wide border-2 whitespace-nowrap transition-colors ${
        invert
          ? 'border-white/80 text-white'
          : !colorBorder
          ? 'border-[#0B0B0D] text-[#0B0B0D]'
          : ''
      } ${className}`}
    >
      {estado}
    </span>
  );
}
