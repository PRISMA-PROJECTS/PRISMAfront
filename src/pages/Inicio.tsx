import { motion, useReducedMotion } from 'motion/react';
import { Check } from 'lucide-react';
import { Cinta } from '../components/Cinta.tsx';
import { Banda, BandaItem } from '../components/Banda.tsx';
import { TarjetaProyecto } from '../components/TarjetaProyecto.tsx';
import { FranjaCTA } from '../components/FranjaCTA.tsx';
import { Footer } from '../components/Footer.tsx';
import { Reveal } from '../components/Reveal.tsx';
import { CarruselTestimonios } from '../components/CarruselTestimonios.tsx';
import { HeroLayerVisual } from '../components/HeroLayerVisual.tsx';
import type { NavigateOptions } from '../App.tsx';

interface InicioProps {
  onNavigate: (page: string, options?: string | NavigateOptions) => void;
}

const HERO_OVERLAY_IMAGE_SRC =
  '/assets/aistudio/Gemini_Generated_Image_v9uvxpv9uvxpv9uv_80ce8184.png';
const HERO_OVERLAY_WEBP_SRC = '/assets/hero-character.webp';

export function Inicio({ onNavigate }: InicioProps) {
  const shouldReduceMotion = useReducedMotion();

  const heroLineOne = 'UNA IDEA ENTRA.';
  const heroLineTwoPrefix = 'UN SISTEMA SALE';

  const bandasData: BandaItem[] = [
    {
      num: '01',
      titulo: 'Software a medida',
      frase: 'Plataformas hechas para ti.',
      colorBg: '#4F7BFF', // azul = software
      etiquetas: ['Plataformas', 'Sistemas internos', 'Portales y APIs'],
      initialOpen: true,
    },
    {
      num: '02',
      titulo: 'Automatización',
      frase: 'Menos tareas manuales.',
      colorBg: '#9B3CF5', // morado = automatización
      textoBlanco: true,
      etiquetas: [
        'Tareas repetitivas',
        'Avisos y documentos',
        'Asistentes con IA',
      ],
      initialOpen: false,
    },
    {
      num: '03',
      titulo: 'Experiencia',
      frase: 'Interfaces claras.',
      colorBg: '#FF2FA8', // rosa = experiencia
      etiquetas: ['Interfaces', 'Sitios web', 'Identidad visual'],
      initialOpen: false,
    },
    {
      num: '04',
      titulo: 'Conexión',
      frase: 'Tus herramientas unidas.',
      colorBg: '#FF8A3D', // naranja = conexión
      etiquetas: ['Ventas e inventario', 'Un solo lugar'],
      initialOpen: false,
    },
    {
      num: '05',
      titulo: 'Control y métricas',
      frase: 'Ve cómo va tu operación.',
      colorBg: '#FFC928', // amarillo = control y métricas
      etiquetas: ['Paneles', 'Reportes'],
      initialOpen: false,
    },
  ];

  const caminoPasos = [
    {
      num: '01',
      color: '#4F7BFF',
      outlineClass: 'text-outline-num-blue',
      titulo: 'Descubrimiento',
      texto: 'Entendemos tu negocio y el problema real.',
    },
    {
      num: '02',
      color: '#9B3CF5',
      outlineClass: 'text-outline-num-purple',
      titulo: 'Diseño',
      texto: 'Definimos flujos, datos y permisos.',
    },
    {
      num: '03',
      color: '#FF2FA8',
      outlineClass: 'text-outline-num-pink',
      titulo: 'Construcción',
      texto: 'Avanzamos por etapas que puedes ver funcionando.',
    },
    {
      num: '04',
      color: '#FF8A3D',
      outlineClass: 'text-outline-num-orange',
      titulo: 'Entrega y mejora',
      texto: 'Capacitamos, damos soporte y seguimos mejorando.',
    },
  ];

  return (
    <div className="w-full bg-white text-[#0B0B0D]">
      {/* 2. Hero unificado con estética luminosa PRISMA y composición en 3 capas */}
      <section
        className="w-full relative overflow-hidden pt-[48px] md:pt-[64px] pb-[88px] border-b border-[#E8E8ED]"
        style={{
          background:
            'radial-gradient(circle at 72% 38%, #FFFFFF 0%, #F5F5F7 58%, #EAECEF 100%)',
        }}
      >
        {/* Textura sutil de estudio */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              'radial-gradient(rgba(11,11,13,0.85) 0.75px, transparent 0.75px)',
            backgroundSize: '4px 4px',
          }}
        />

        <div className="relative z-10 max-w-[1440px] mx-auto px-6 md:px-12 text-left">
          {/* Ornamento superior + etiqueta */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-7 md:mb-10">
            <span className="inline-block text-[13px] uppercase font-semibold tracking-[0.16em] text-[#6E6E73]">
              Tecnología · Automatización · Diseño
            </span>

            <svg
              aria-hidden="true"
              viewBox="0 0 220 20"
              className="w-[140px] sm:w-[175px] h-5 text-[#0B0B0D]/30"
              fill="currentColor"
            >
              <polygon points="0,6 9,10 0,14" />
              <line
                x1="8"
                y1="10"
                x2="94"
                y2="10"
                stroke="currentColor"
                strokeWidth="1.2"
              />
              <path
                d="M110 2 L112.6 8 L119 10 L112.6 12 L110 18 L107.4 12 L101 10 L107.4 8 Z"
                fill="#FF2FA8"
              />
              <line
                x1="126"
                y1="10"
                x2="212"
                y2="10"
                stroke="currentColor"
                strokeWidth="1.2"
              />
              <polygon points="220,6 211,10 220,14" />
            </svg>
          </div>

          {/* Bloque tipográfico en 3 capas (Sólido tinta detrás -> Ilustración 3D quieta en medio -> Contorno al frente) */}
          <div className="relative">
            <div className="relative">
              {/* CAPA 1 (ATRÁS): Titular sólido PRISMA Ink (render inmediato para LCP óptimo en móvil) */}
              <h1
                className="relative z-10 font-extrabold uppercase tracking-[-0.048em] leading-[0.9] text-[#0B0B0D] max-w-6xl select-none"
                style={{
                  WebkitTextStroke: '1.5px #0B0B0D',
                  paintOrder: 'stroke fill',
                }}
              >
                <span className="block text-[clamp(2.35rem,7.8vw,6.9rem)]">
                  {heroLineOne}
                </span>
                <span className="block text-[clamp(2.35rem,7.8vw,6.9rem)] mt-1.5">
                  {heroLineTwoPrefix}
                  <span
                    className="text-[#FF2FA8]"
                    style={{ WebkitTextStroke: '1.5px #FF2FA8' }}
                  >
                    .
                  </span>
                </span>
              </h1>

              {/* CAPA 2 (MEDIO): Personaje 3D estático */}
              <HeroLayerVisual
                imageSrc={HERO_OVERLAY_IMAGE_SRC}
                webpSrc={HERO_OVERLAY_WEBP_SRC}
              />

              {/* CAPA 3 (FRENTE): Contorno nítido cruzando sobre la ilustración */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 right-0 z-30 font-extrabold uppercase tracking-[-0.048em] leading-[0.9] max-w-6xl select-none"
                style={{
                  color: 'transparent',
                  WebkitTextStroke: '1.5px rgba(11, 11, 13, 0.92)',
                }}
              >
                <span className="block text-[clamp(2.35rem,7.8vw,6.9rem)]">
                  {heroLineOne}
                </span>
                <span className="block text-[clamp(2.35rem,7.8vw,6.9rem)] mt-1.5">
                  {heroLineTwoPrefix}
                  <span style={{ WebkitTextStroke: '1.5px #FF2FA8' }}>.</span>
                </span>
              </div>
            </div>
          </div>

          <p className="relative z-30 mt-6 sm:mt-12 text-[18px] sm:text-[19px] md:text-[22px] font-normal leading-[1.45] text-[#424245] max-w-[540px]">
            Tomamos lo que tu negocio necesita y lo convertimos en software,
            automatización y diseño que sí se usan.
          </p>

          <div className="relative z-30 mt-8 sm:mt-9 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
            <motion.button
              onClick={() => onNavigate('contacto')}
              whileHover={
                shouldReduceMotion
                  ? undefined
                  : { scale: 1.03, filter: 'brightness(1.05)' }
              }
              whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
              className="h-[52px] px-8 rounded-full bg-[#FF2FA8] text-[#0B0B0D] font-semibold text-[16px] cursor-pointer flex items-center justify-center whitespace-nowrap transition-all"
            >
              Empezar un proyecto
            </motion.button>

            <motion.button
              onClick={() => {
                const el = document.getElementById('camino-de-la-luz');
                el?.scrollIntoView({
                  behavior:
                    typeof window !== 'undefined' && window.innerWidth < 768
                      ? 'auto'
                      : 'smooth',
                });
              }}
              whileHover={
                shouldReduceMotion
                  ? undefined
                  : { scale: 1.03, filter: 'brightness(1.02)' }
              }
              whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
              className="h-[52px] px-8 rounded-full bg-white hover:bg-[#F5F5F7] border border-[#0B0B0D]/15 text-[#0B0B0D] font-semibold text-[16px] cursor-pointer flex items-center justify-center whitespace-nowrap transition-all"
            >
              Ver cómo trabajamos
            </motion.button>
          </div>

          {/* Franja editorial inferior */}
          <div className="relative z-30 mt-12 sm:mt-16 pt-7 border-t border-[#0B0B0D]/10 grid grid-cols-1 sm:grid-cols-3 gap-6">
              <button
                type="button"
                onClick={() => onNavigate('sip')}
                className="group text-left flex items-center justify-between gap-4 cursor-pointer"
              >
                <div>
                  <span className="block text-[12px] font-semibold text-[#6E6E73] mb-0.5">
                    Membresías
                  </span>
                  <span className="text-[15px] font-bold text-[#0B0B0D] group-hover:text-[#FF2FA8] transition-colors">
                    Sistema Integral del Asociado (SIA)
                  </span>
                </div>
                <span
                  aria-hidden="true"
                  className="text-[#6E6E73] group-hover:text-[#0B0B0D] group-hover:translate-x-1 transition-all"
                >
                  →
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('portal')}
                className="group text-left flex items-center justify-between gap-4 cursor-pointer"
              >
                <div>
                  <span className="block text-[12px] font-semibold text-[#6E6E73] mb-0.5">
                    Asociados
                  </span>
                  <span className="text-[15px] font-bold text-[#0B0B0D] group-hover:text-[#FF2FA8] transition-colors">
                    Portal de contratos y beneficios
                  </span>
                </div>
                <span
                  aria-hidden="true"
                  className="text-[#6E6E73] group-hover:text-[#0B0B0D] group-hover:translate-x-1 transition-all"
                >
                  →
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('proyectos')}
                className="group text-left flex items-center justify-between gap-4 cursor-pointer"
              >
                <div>
                  <span className="block text-[12px] font-semibold text-[#6E6E73] mb-0.5">
                    Portafolio
                  </span>
                  <span className="text-[15px] font-bold text-[#0B0B0D] group-hover:text-[#FF2FA8] transition-colors">
                    Sistemas y prototipos en marcha
                  </span>
                </div>
                <span
                  aria-hidden="true"
                  className="text-[#6E6E73] group-hover:text-[#0B0B0D] group-hover:translate-x-1 transition-all"
                >
                  →
                </span>
              </button>
            </div>
        </div>
      </section>

      {/* 3. Cinta (Fondo #F5F5F7, 28 px espacio arriba y abajo) */}
      <Cinta />

      {/* 4. Lo que hacemos (Fondo blanco, 120 px espacio arriba) */}
      <section className="mobile-offscreen-auto w-full bg-white pt-[100px] md:pt-[120px] pb-0">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 mb-12 md:mb-16">
          <Reveal>
            <span className="block text-[13px] uppercase font-semibold tracking-[0.16em] text-[#6E6E73] mb-4">
              Lo que hacemos
            </span>
            <h2 className="text-[40px] md:text-[80px] font-bold leading-[1] tracking-[-0.04em] text-[#0B0B0D]">
              Una luz.
              <br />
              Cinco resultados.
            </h2>
          </Reveal>
        </div>

        {/* Cinco bandas desplegables sin separación entre sí */}
        <div className="w-full">
          {bandasData.map((banda) => (
            <Banda key={banda.num} item={banda} />
          ))}
        </div>
      </section>

      {/* 5. Manifiesto (Fondo #F5F5F7, 140 px arriba y abajo) */}
      <section className="mobile-offscreen-auto w-full bg-[#F5F5F7] py-[110px] md:py-[140px]">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          <Reveal>
            <h2 className="text-[56px] sm:text-[96px] md:text-[140px] lg:text-[176px] font-bold leading-[0.9] tracking-[-0.05em] text-[#0B0B0D] mb-8">
              Tecnología
              <br />
              sin humo<span className="text-[#FF2FA8]">.</span>
            </h2>
          </Reveal>

          <Reveal delay={0.15}>
            <p className="text-[20px] md:text-[24px] leading-[1.4] text-[#424245] max-w-[680px] mb-16 md:mb-20">
              Te decimos qué está listo y qué no. Sin promesas infladas y sin
              proyectos interminables.
            </p>
          </Reveal>

          {/* Tres columnas con línea superior de 2 px tinta */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12">
            <Reveal delay={0.2}>
              <div className="pt-6 border-t-2 border-[#0B0B0D]">
                <h3 className="text-[26px] md:text-[30px] font-bold tracking-tight text-[#0B0B0D] mb-3">
                  Claridad
                </h3>
                <p className="text-[17px] text-[#6E6E73] leading-relaxed">
                  Alcances, tiempos y costos sin tecnicismos.
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.28}>
              <div className="pt-6 border-t-2 border-[#0B0B0D]">
                <h3 className="text-[26px] md:text-[30px] font-bold tracking-tight text-[#0B0B0D] mb-3">
                  Integridad
                </h3>
                <p className="text-[17px] text-[#6E6E73] leading-relaxed">
                  No prometemos lo que todavía no está listo.
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.36}>
              <div className="pt-6 border-t-2 border-[#0B0B0D]">
                <h3 className="text-[26px] md:text-[30px] font-bold tracking-tight text-[#0B0B0D] mb-3">
                  Responsabilidad
                </h3>
                <p className="text-[17px] text-[#6E6E73] leading-relaxed">
                  Datos protegidos y pruebas reales.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 6. El camino de la luz (Fondo blanco, 140 px arriba y abajo) */}
      <section
        id="camino-de-la-luz"
        className="mobile-offscreen-auto w-full bg-white py-[110px] md:py-[140px]"
      >
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          <Reveal>
            <h2 className="text-[40px] md:text-[80px] font-bold leading-[1] tracking-[-0.04em] text-[#0B0B0D] mb-16 md:mb-20">
              El camino
              <br />
              de la luz.
            </h2>
          </Reveal>

          {/* Cuatro columnas con línea superior de 4 px, una de cada color */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-10">
            {caminoPasos.map((paso, index) => (
              <Reveal key={paso.num} delay={index * 0.08}>
                <div
                  style={{ borderTopColor: paso.color }}
                  className="pt-6 border-t-4 flex flex-col justify-between h-full"
                >
                  <div>
                    {/* Numeral de 120 px con color directo de marca para evitar repintado por scroll en móvil */}
                    <div className="mb-4">
                      <span
                        style={{
                          color: paso.color,
                          WebkitTextStroke: `2px ${paso.color}`,
                          paintOrder: 'stroke fill',
                        }}
                        className="text-[80px] md:text-[120px] font-bold leading-none select-none tracking-tighter"
                      >
                        {paso.num}
                      </span>
                    </div>

                    <h3 className="text-[24px] md:text-[26px] font-bold tracking-tight text-[#0B0B0D] mb-3">
                      {paso.titulo}
                    </h3>
                  </div>

                  <p className="text-[17px] text-[#6E6E73] leading-relaxed mt-2">
                    {paso.texto}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Proyectos (Fondo #F5F5F7, 140 px arriba y abajo) */}
      <section className="mobile-offscreen-auto w-full bg-[#F5F5F7] py-[110px] md:py-[140px]">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          <Reveal>
            <h2 className="text-[40px] md:text-[80px] font-bold leading-[1] tracking-[-0.04em] text-[#0B0B0D] mb-14 md:mb-16">
              En lo que
              <br />
              trabajamos.
            </h2>
          </Reveal>

          {/* Tres tarjetas del mismo tamaño con 50 px de radio y barra de 6 px */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
            <Reveal delay={0.08} className="h-full">
              <TarjetaProyecto
                colorBarra="#4F7BFF"
                estado="En desarrollo"
                titulo="PRISMA POS"
                descripcion="Un punto de venta para cada negocio."
                onClick={() => onNavigate('proyectos')}
              />
            </Reveal>

            <Reveal delay={0.16} className="h-full">
              <TarjetaProyecto
                colorBarra="#9B3CF5"
                estado="En construcción"
                titulo="PRISMA OS"
                descripcion="Nuestra plataforma para gestionar clientes y proyectos."
                onClick={() => onNavigate('proyectos')}
              />
            </Reveal>

            <Reveal delay={0.24} className="h-full">
              <TarjetaProyecto
                colorBarra="#FF2FA8"
                estado="Concepto"
                titulo="Prisma AI Chat"
                descripcion="Asistente que atiende pedidos por WhatsApp."
                onClick={() => onNavigate('proyectos')}
              />
            </Reveal>
          </div>
        </div>
      </section>

      {/* 8. Sistema Integral PRISMA - SIA (Minimalista y limpio sobre blanco, con Plus en morado sólido) */}
      <section className="mobile-offscreen-auto w-full bg-white py-[96px] md:py-[130px]">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          <div className="text-center max-w-[700px] mx-auto mb-14 md:mb-16">
            <Reveal>
              <span className="block text-[13px] uppercase font-semibold tracking-[0.16em] text-[#6E6E73] mb-4">
                Programa de membresías · SIA
              </span>
              <h2 className="text-[40px] md:text-[76px] font-bold leading-[1] tracking-[-0.04em] text-[#0B0B0D] mb-5">
                Sistema Integral{' '}
                <span className="brand-gradient-text">PRISMA.</span>
              </h2>
            </Reveal>

            <Reveal delay={0.1}>
              <p className="text-[17px] md:text-[19px] leading-[1.5] text-[#424245]">
                Conecta personas, emprendedores y empresas con asesorías
                tecnológicas, descuentos en servicios y acceso anticipado.
              </p>
            </Reveal>
          </div>

          {/* Tres niveles: Essential y Premium en blanco limpio, Plus resaltado en morado sólido */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8 items-stretch max-w-[1220px] mx-auto">
            {[
              {
                num: '01',
                nombre: 'Essential',
                sipTier: 'Essential' as const,
                enfoque: 'Orientación base',
                subEnfoque: '/ inicio',
                texto:
                  'Tu puerta de entrada al ecosistema, herramientas base y formación.',
                accentColor: '#4F7BFF',
                beneficios: [
                  'Kit de herramientas digitales base',
                  'Capacitaciones prácticas',
                  'Descuentos iniciales en servicios',
                  'Novedades del ecosistema',
                ],
                featured: false,
                isPremium: false,
              },
              {
                num: '02',
                nombre: 'Plus',
                sipTier: 'Plus' as const,
                enfoque: 'Asesorías 1 a 1',
                subEnfoque: '/ periódicas',
                texto:
                  'Asesorías 1 a 1, tarifas preferenciales y acceso anticipado.',
                accentColor: '#9B3CF5',
                beneficios: [
                  'Todo lo incluido en Essential',
                  'Asesorías tecnológicas 1 a 1',
                  'Descuentos preferenciales en proyectos',
                  'Acceso anticipado a nuevos productos',
                ],
                featured: true,
                isPremium: false,
              },
              {
                num: '03',
                nombre: 'Premium',
                sipTier: 'Premium' as const,
                enfoque: 'Dirección continua',
                subEnfoque: '/ integral',
                texto:
                  'Acompañamiento técnico continuo y máxima cobertura en soluciones.',
                accentColor: '#FF2FA8',
                beneficios: [
                  'Todo lo incluido en Plus',
                  'Dirección técnica continua',
                  'Mayor cobertura en soluciones',
                  'Prioridad en pilotos y lanzamientos',
                ],
                featured: false,
                isPremium: true,
              },
            ].map((tier, idx) => (
              <Reveal key={tier.num} delay={idx * 0.08} className="h-full">
                <motion.article
                  whileHover={shouldReduceMotion ? undefined : { y: -6 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className={`relative rounded-[44px] md:rounded-[50px] p-8 md:p-10 flex flex-col justify-between h-full transition-colors ${
                    tier.featured
                      ? 'bg-[#9B3CF5] text-white'
                      : 'bg-[#F5F5F7] border border-[#E8E8ED] text-[#0B0B0D]'
                  }`}
                >
                  {tier.featured && (
                    <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full text-[12px] font-semibold bg-[#FF2FA8] text-[#0B0B0D] whitespace-nowrap">
                      Mejor opción
                    </span>
                  )}

                  <div>
                    <h3
                      className={`text-[26px] md:text-[28px] font-bold tracking-[-0.02em] leading-tight text-center mb-5 ${
                        tier.featured ? 'text-white' : 'text-[#0B0B0D]'
                      }`}
                    >
                      {tier.nombre}
                    </h3>

                    <div className="mb-3 flex flex-wrap items-baseline justify-center gap-2 text-center">
                      <span
                        className={`text-[28px] md:text-[32px] font-bold tracking-[-0.03em] leading-tight ${
                          tier.featured ? 'text-white' : 'text-[#0B0B0D]'
                        }`}
                      >
                        {tier.enfoque}
                      </span>
                      <span
                        className={`text-[14px] font-medium ${
                          tier.featured ? 'text-white/80' : 'text-[#6E6E73]'
                        }`}
                      >
                        {tier.subEnfoque}
                      </span>
                    </div>

                    <p
                      className={`text-[15px] leading-relaxed text-center ${
                        tier.featured ? 'text-white/85' : 'text-[#424245]'
                      }`}
                    >
                      {tier.texto}
                    </p>

                    <div
                      className={`my-7 border-t ${
                        tier.featured ? 'border-white/20' : 'border-[#E8E8ED]'
                      }`}
                    />

                    <ul className="flex flex-col gap-3.5 mb-9">
                      {tier.beneficios.map((beneficio, bIdx) => (
                        <li
                          key={bIdx}
                          className={`flex items-center gap-3 text-[15px] font-medium ${
                            tier.featured ? 'text-white' : 'text-[#0B0B0D]'
                          }`}
                        >
                          <span
                            style={
                              tier.featured
                                ? undefined
                                : {
                                    backgroundColor: tier.isPremium
                                      ? 'rgba(255, 47, 168, 0.14)'
                                      : 'rgba(79, 123, 255, 0.14)',
                                  }
                            }
                            className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${
                              tier.featured
                                ? 'bg-white text-[#9B3CF5]'
                                : 'text-[#0B0B0D]'
                            }`}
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
                      onClick={() =>
                        onNavigate('contacto', {
                          interest: 'Software a medida',
                          sipTier: tier.sipTier,
                        })
                      }
                      whileHover={
                        shouldReduceMotion
                          ? undefined
                          : { scale: 1.03, filter: 'brightness(1.05)' }
                      }
                      whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                      className={`w-full h-[52px] px-6 rounded-full font-bold text-[15px] cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap transition-all ${
                        tier.featured
                          ? 'bg-white text-[#0B0B0D]'
                          : 'bg-[#0B0B0D] text-white'
                      }`}
                    >
                      <span>Empezar con {tier.nombre}</span>
                      <span aria-hidden="true">→</span>
                    </motion.button>

                    <button
                      type="button"
                      onClick={() => onNavigate('sip')}
                      className={`py-1 text-[13px] font-medium cursor-pointer transition-colors ${
                        tier.featured
                          ? 'text-white/85 hover:text-white'
                          : 'text-[#6E6E73] hover:text-[#0B0B0D]'
                      }`}
                    >
                      Ver detalles del nivel
                    </button>
                  </div>
                </motion.article>
              </Reveal>
            ))}
          </div>

          <div className="mt-12 flex justify-center">
            <motion.button
              type="button"
              onClick={() => onNavigate('sip')}
              whileHover={
                shouldReduceMotion
                  ? undefined
                  : { scale: 1.03, filter: 'brightness(1.03)' }
              }
              whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
              className="h-[46px] px-7 rounded-full bg-[#F5F5F7] hover:bg-[#E8E8ED] border border-[#E8E8ED] text-[14px] font-semibold text-[#0B0B0D] cursor-pointer transition-colors"
            >
              Explorar el SIA y comparativa →
            </motion.button>
          </div>
        </div>
      </section>

      {/* 9. Testimonios de Clientes en Colombia */}
      <CarruselTestimonios
        onStartProject={(interest) => onNavigate('contacto', { interest })}
      />

      {/* 10. Franja final con degradado */}
      <FranjaCTA
        title={
          <>
            <span>Cuéntanos</span>
            <br />
            <span>qué quieres</span>
            <br />
            <span>mejorar.</span>
          </>
        }
        buttonText="Empezar un proyecto"
        onButtonClick={() => onNavigate('contacto')}
      />

      {/* Pie de página real sobre #F5F5F7 */}
      <Footer onNavigate={onNavigate} />
    </div>
  );
}
