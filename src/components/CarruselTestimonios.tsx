import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  Pause,
  Play,
  ArrowUpRight,
} from 'lucide-react';
import { Reveal } from './Reveal.tsx';

interface MetricaImpacto {
  valor: string;
  etiqueta: string;
  detalle: string;
}

interface CasoExito {
  id: string;
  num: string;
  iniciales: string;
  nombre: string;
  cargo: string;
  empresa: string;
  ciudad: string;
  sector: string;
  categoria:
    | 'Software a medida'
    | 'Automatización'
    | 'Experiencia y diseño'
    | 'Integración y métricas';
  color: string;
  tintBg: string;
  cita: string;
  antes: string;
  cambio: string;
  metricas: [MetricaImpacto, MetricaImpacto, MetricaImpacto];
}

const casosExito: CasoExito[] = [
  {
    id: 'almacenes-septima',
    num: '01',
    iniciales: 'CR',
    nombre: 'Camilo Restrepo',
    cargo: 'Director de Operaciones',
    empresa: 'Almacenes La Séptima',
    ciudad: 'Bogotá, D.C.',
    sector: 'Comercio y Retail',
    categoria: 'Software a medida',
    color: '#4F7BFF',
    tintBg: 'rgba(79, 123, 255, 0.14)',
    cita: 'Dejamos atrás las hojas de cálculo sueltas entre sedes. Hoy todo el equipo ve las ventas, traslados y el inventario real en el mismo sistema sin esperar al cierre de la noche.',
    antes:
      'Control manual en archivos separados por punto de venta y conciliaciones tardías al final de cada jornada.',
    cambio:
      'Plataforma centralizada de inventario, traslados y caja diseñada para su operación multi-sede en Bogotá.',
    metricas: [
      {
        valor: '-78%',
        etiqueta: 'Tiempo de cierre diario',
        detalle: 'Bajó de 2 horas a 25 minutos',
      },
      {
        valor: '4 sedes',
        etiqueta: 'Inventario sincronizado',
        detalle: 'Actualización en vivo por caja',
      },
      {
        valor: '0',
        etiqueta: 'Descuadres mensuales',
        detalle: 'Trazabilidad por turno y usuario',
      },
    ],
  },
  {
    id: 'tostadora-andina',
    num: '02',
    iniciales: 'VG',
    nombre: 'Valentina Gómez',
    cargo: 'Gerente Administrativa',
    empresa: 'Tostadora & Distribuidora Andina',
    ciudad: 'Medellín, Antioquia',
    sector: 'Logística y Agroindustria',
    categoria: 'Automatización',
    color: '#9B3CF5',
    tintBg: 'rgba(155, 60, 245, 0.14)',
    cita: 'Pasábamos horas copiando pedidos de WhatsApp al sistema de facturación y bodega. La automatización nos devolvió el foco comercial y eliminó errores de despacho.',
    antes:
      'Toma de pedidos manual por chat y envío tardío de confirmaciones y remisiones al equipo de ruta.',
    cambio:
      'Flujo automatizado que valida pedidos recurrentes, genera órdenes en bodega y notifica al cliente.',
    metricas: [
      {
        valor: '1.450+',
        etiqueta: 'Pedidos procesados / mes',
        detalle: 'Sin transcripción manual',
      },
      {
        valor: '99,4%',
        etiqueta: 'Precisión en despachos',
        detalle: 'Validación automática de referencias',
      },
      {
        valor: '32 h',
        etiqueta: 'Ahorradas por semana',
        detalle: 'Reasignadas a atención comercial',
      },
    ],
  },
  {
    id: 'clinica-vitalia',
    num: '03',
    iniciales: 'AM',
    nombre: 'Andrés Felipe Morales',
    cargo: 'Cofundador',
    empresa: 'Clínica Integral Vitalia',
    ciudad: 'Cali, Valle del Cauca',
    sector: 'Salud y Bienestar',
    categoria: 'Experiencia y diseño',
    color: '#FF2FA8',
    tintBg: 'rgba(255, 47, 168, 0.14)',
    cita: 'Nuestros pacientes abandonaban la reserva porque el portal anterior era confuso desde el celular. Con la nueva experiencia web agendan y confirman en menos de un minuto.',
    antes:
      'Agenda saturada por teléfono y alta pérdida de espacios por inasistencias sin recordatorio previo.',
    cambio:
      'Portal web móvil simplificado en 3 pasos con confirmación y recordatorios automáticos por WhatsApp.',
    metricas: [
      {
        valor: '-38%',
        etiqueta: 'Inasistencia a citas',
        detalle: 'Recordatorios y reprogramación 1-clic',
      },
      {
        valor: '42 seg',
        etiqueta: 'Tiempo de reserva móvil',
        detalle: 'Flujo optimizado para 4G en celular',
      },
      {
        valor: '+61%',
        etiqueta: 'Citas por autogestión',
        detalle: 'Menos carga en recepción telefónica',
      },
    ],
  },
  {
    id: 'grupo-caribe',
    num: '04',
    iniciales: 'MO',
    nombre: 'Mariana Ospina',
    cargo: 'Directora Financiera',
    empresa: 'Grupo Logístico del Caribe',
    ciudad: 'Barranquilla, Atlántico',
    sector: 'Servicios B2B y Transporte',
    categoria: 'Integración y métricas',
    color: '#FF8A3D',
    tintBg: 'rgba(255, 138, 61, 0.14)',
    cita: 'Por primera vez conectamos cotizaciones, facturación electrónica y recaudo en un solo tablero. Tomamos decisiones de flujo de caja con cifras vivas cada mañana.',
    antes:
      'Información comercial, operativa y contable aislada en tres herramientas distintas sin conciliación automática.',
    cambio:
      'Integración directa vía API entre operación y facturación, más tablero ejecutivo diario de cartera.',
    metricas: [
      {
        valor: '-3 días',
        etiqueta: 'Ciclo promedio de recaudo',
        detalle: 'Alertas tempranas de vencimiento',
      },
      {
        valor: '100%',
        etiqueta: 'Facturas integradas',
        detalle: 'Sincronización automática vía API',
      },
      {
        valor: '18 min',
        etiqueta: 'Reporte gerencial listo',
        detalle: 'Antes tomaba 1 día completo',
      },
    ],
  },
  {
    id: 'la-mesa-santander',
    num: '05',
    iniciales: 'SV',
    nombre: 'Sebastián Villamizar',
    cargo: 'Socio Operativo',
    empresa: 'Grupo Gastronómico La Mesa',
    ciudad: 'Bucaramanga, Santander',
    sector: 'Gastronomía y Multi-punto',
    categoria: 'Software a medida',
    color: '#FFC928',
    tintBg: 'rgba(255, 201, 40, 0.22)',
    cita: 'Unificar comandas de salón, domicilios y costos de receta en seis locales nos permitió crecer sin perder control sobre los márgenes en horas pico.',
    antes:
      'Comandas duplicadas en cocina durante fines de semana y cálculo semanal tardío de consumo de insumos.',
    cambio:
      'Sistema operativo unificado de comandas en pantalla, descuento automático de inventario y márgenes por sede.',
    metricas: [
      {
        valor: '+29%',
        etiqueta: 'Pedidos atendidos en pico',
        detalle: 'Sin cuellos de botella en cocina',
      },
      {
        valor: '6 puntos',
        etiqueta: 'Operando en red',
        detalle: 'Control central de costos y menú',
      },
      {
        valor: '-19%',
        etiqueta: 'Merma de insumos',
        detalle: 'Descuento automático por receta',
      },
    ],
  },
];

const categoriasFiltro = [
  'Todos',
  'Software a medida',
  'Automatización',
  'Experiencia y diseño',
  'Integración y métricas',
] as const;

type CategoriaFiltro = (typeof categoriasFiltro)[number];

interface CarruselTestimoniosProps {
  onStartProject?: (interest?: string) => void;
}

export function CarruselTestimonios({
  onStartProject,
}: CarruselTestimoniosProps) {
  const shouldReduceMotion = useReducedMotion();
  const [selectedCategoria, setSelectedCategoria] =
    useState<CategoriaFiltro>('Todos');
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isHoveredOrFocused, setIsHoveredOrFocused] = useState(false);
  const [isAutoPaused, setIsAutoPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const filteredCasos = useMemo(() => {
    if (selectedCategoria === 'Todos') return casosExito;
    return casosExito.filter((caso) => caso.categoria === selectedCategoria);
  }, [selectedCategoria]);

  const total = filteredCasos.length;
  const safeIndex = activeIndex < total ? activeIndex : 0;
  const activeCaso = filteredCasos[safeIndex];

  useEffect(() => {
    if (isHoveredOrFocused || isAutoPaused || shouldReduceMotion || total <= 1) {
      return;
    }

    const timer = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      setDirection(1);
      setActiveIndex((prev) => (prev + 1) % total);
    }, 7500);

    return () => clearInterval(timer);
  }, [isHoveredOrFocused, isAutoPaused, shouldReduceMotion, total]);

  const handleSelectCategoria = (categoria: CategoriaFiltro) => {
    setSelectedCategoria(categoria);
    setDirection(1);
    setActiveIndex(0);
  };

  const handleSelect = (index: number) => {
    if (index === safeIndex) return;
    setDirection(index > safeIndex ? 1 : -1);
    setActiveIndex(index);
  };

  const handlePrev = () => {
    if (total <= 1) return;
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const handleNext = () => {
    if (total <= 1) return;
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % total);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handlePrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleNext();
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const deltaX = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(deltaX) < 42) return;
    if (deltaX < 0) {
      handleNext();
    } else {
      handlePrev();
    }
  };

  return (
    <section
      aria-label="Casos de éxito y testimonios en Colombia"
      className="mobile-offscreen-auto w-full bg-[#F5F5F7] py-[96px] md:py-[130px]"
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-12">
        {/* Encabezado y controles del carrusel */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 md:mb-10">
          <Reveal>
            <span className="block text-[13px] uppercase font-semibold tracking-[0.16em] text-[#6E6E73] mb-4">
              Colombia · Casos de éxito y métricas reales
            </span>
            <h2 className="text-[38px] md:text-[68px] font-bold leading-[1.02] tracking-[-0.04em] text-[#0B0B0D] max-w-3xl text-balance">
              Resultados medidos en empresas reales
              <span className="text-[#FF2FA8]">.</span>
            </h2>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="flex items-center gap-3 self-start lg:self-end">
              <span className="text-[14px] font-semibold tabular-nums text-[#6E6E73] mr-1">
                0{safeIndex + 1} / 0{total}
              </span>

              <button
                type="button"
                onClick={() => setIsAutoPaused((prev) => !prev)}
                aria-label={
                  isAutoPaused
                    ? 'Reanudar cambio automático'
                    : 'Pausar cambio automático'
                }
                aria-pressed={isAutoPaused}
                className="w-11 h-11 rounded-full bg-white border border-[#E8E8ED] hover:border-[#0B0B0D] text-[#0B0B0D] flex items-center justify-center transition-colors cursor-pointer"
              >
                {isAutoPaused ? (
                  <Play className="w-4 h-4 fill-current" />
                ) : (
                  <Pause className="w-4 h-4" />
                )}
              </button>

              <button
                type="button"
                onClick={handlePrev}
                disabled={total <= 1}
                aria-label="Ver caso anterior"
                className="w-11 h-11 rounded-full bg-white border border-[#E8E8ED] hover:border-[#0B0B0D] disabled:opacity-40 text-[#0B0B0D] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                disabled={total <= 1}
                aria-label="Ver siguiente caso"
                className="w-11 h-11 rounded-full bg-white border border-[#E8E8ED] hover:border-[#0B0B0D] disabled:opacity-40 text-[#0B0B0D] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </Reveal>
        </div>

        {/* Filtros por línea de solución */}
        <div
          role="tablist"
          aria-label="Filtrar casos por tipo de solución"
          className="flex flex-wrap items-center gap-2 mb-8"
        >
          {categoriasFiltro.map((cat) => {
            const isSelected = selectedCategoria === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleSelectCategoria(cat)}
                className={`px-4 py-2 rounded-full text-[13px] sm:text-[14px] font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? 'bg-[#0B0B0D] border-[#0B0B0D] text-white'
                    : 'bg-white border-[#E8E8ED] text-[#424245] hover:border-[#0B0B0D] hover:text-[#0B0B0D]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Contenedor interactivo con teclado y swipe táctil */}
        <div
          tabIndex={0}
          onKeyDown={handleKeyDown}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onMouseEnter={() => setIsHoveredOrFocused(true)}
          onMouseLeave={() => setIsHoveredOrFocused(false)}
          onFocusCapture={() => setIsHoveredOrFocused(true)}
          onBlurCapture={() => setIsHoveredOrFocused(false)}
          className="focus:outline-none"
        >
          <div className="relative">
            <AnimatePresence mode="wait">
              <motion.article
                key={activeCaso.id}
                initial={
                  shouldReduceMotion
                    ? { opacity: 1 }
                    : { opacity: 0, x: direction * 12 }
                }
                animate={{ opacity: 1, x: 0 }}
                exit={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, x: direction * -12 }
                }
                transition={
                  shouldReduceMotion
                    ? { duration: 0 }
                    : { duration: 0.24, ease: [0.16, 1, 0.3, 1] }
                }
                className="bg-white rounded-[32px] border border-[#E8E8ED] p-7 sm:p-10 md:p-12"
              >
                {/* Barra superior de identidad cromática y metadatos de Colombia */}
                <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-7 border-b border-[#E8E8ED]">
                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      style={{ backgroundColor: activeCaso.color }}
                      className="w-10 h-[5px] rounded-full shrink-0"
                    />
                    <span className="text-[13px] font-bold uppercase tracking-[0.12em] text-[#0B0B0D]">
                      {activeCaso.categoria}
                    </span>
                    <span aria-hidden="true" className="text-[#6E6E73]">
                      ·
                    </span>
                    <span className="text-[13px] font-medium text-[#6E6E73]">
                      {activeCaso.sector}
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#424245]">
                    <MapPin className="w-3.5 h-3.5 text-[#6E6E73]" />
                    {activeCaso.ciudad}, Colombia
                  </span>
                </div>

                {/* Bloque de 3 métricas reales de impacto */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-9">
                  {activeCaso.metricas.map((metrica, mIdx) => (
                    <div
                      key={mIdx}
                      className="rounded-[24px] bg-[#F5F5F7] border border-[#E8E8ED] p-5 flex flex-col justify-between"
                    >
                      <div className="flex items-center gap-2.5 mb-2">
                        <span
                          style={{ backgroundColor: activeCaso.color }}
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                        />
                        <span className="text-[12px] font-semibold uppercase tracking-[0.1em] text-[#6E6E73]">
                          {metrica.etiqueta}
                        </span>
                      </div>
                      <p className="text-[32px] md:text-[40px] font-bold tracking-[-0.03em] leading-none text-[#0B0B0D] tabular-nums mb-2">
                        {metrica.valor}
                      </p>
                      <p className="text-[14px] text-[#424245] leading-snug">
                        {metrica.detalle}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                  {/* Columna izquierda: cita y vocero */}
                  <div className="lg:col-span-7 flex flex-col justify-between gap-7">
                    <blockquote className="text-[21px] sm:text-[26px] md:text-[30px] font-bold leading-[1.24] tracking-[-0.03em] text-[#0B0B0D] text-balance">
                      “{activeCaso.cita}”
                    </blockquote>

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                      <div className="flex items-center gap-4">
                        <div
                          style={{ backgroundColor: activeCaso.tintBg }}
                          className="w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-[15px] text-[#0B0B0D] shrink-0"
                        >
                          {activeCaso.iniciales}
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[17px] font-bold text-[#0B0B0D] tracking-tight">
                            {activeCaso.nombre}
                          </span>
                          <span className="text-[14px] sm:text-[15px] text-[#6E6E73]">
                            {activeCaso.cargo} · {activeCaso.empresa}
                          </span>
                        </div>
                      </div>

                      {onStartProject && (
                        <button
                          type="button"
                          onClick={() => onStartProject(activeCaso.categoria)}
                          className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#0B0B0D] hover:text-[#FF2FA8] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <span>Cotizar solución similar</span>
                          <ArrowUpRight className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Columna derecha: Antes -> Con PRISMA */}
                  <div className="lg:col-span-5 flex flex-col gap-5 pt-6 border-t border-[#E8E8ED] lg:border-t-0 lg:border-l lg:pl-8 lg:pt-0">
                    <div>
                      <span className="block text-[12px] uppercase tracking-[0.14em] font-semibold text-[#6E6E73] mb-1.5">
                        Situación inicial
                      </span>
                      <p className="text-[15px] text-[#424245] leading-relaxed">
                        {activeCaso.antes}
                      </p>
                    </div>

                    <div className="pt-5 border-t border-[#E8E8ED]">
                      <span className="block text-[12px] uppercase tracking-[0.14em] font-semibold text-[#6E6E73] mb-1.5">
                        Implementación PRISMA
                      </span>
                      <p className="text-[15px] text-[#0B0B0D] font-medium leading-relaxed">
                        {activeCaso.cambio}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.article>
            </AnimatePresence>
          </div>

          {/* Selectores directos de casos */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mt-5">
            {filteredCasos.map((caso, idx) => {
              const isActive = idx === safeIndex;
              return (
                <button
                  key={caso.id}
                  type="button"
                  onClick={() => handleSelect(idx)}
                  aria-pressed={isActive}
                  className={`text-left px-4 py-3.5 rounded-[20px] border transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                    isActive
                      ? 'bg-white border-[#0B0B0D] text-[#0B0B0D]'
                      : 'bg-white/70 border-[#E8E8ED] text-[#6E6E73] hover:bg-white hover:text-[#0B0B0D]'
                  }`}
                >
                  <div className="min-w-0">
                    <span className="block text-[14px] font-bold truncate">
                      {caso.empresa}
                    </span>
                    <span className="block text-[12px] text-[#6E6E73] truncate">
                      {caso.ciudad} · {caso.metricas[0].valor}
                    </span>
                  </div>
                  <span
                    style={
                      isActive ? { backgroundColor: caso.color } : undefined
                    }
                    className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                      isActive ? '' : 'bg-[#D2D2D7]'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
