import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { FranjaCTA } from '../components/FranjaCTA.tsx';
import { Footer } from '../components/Footer.tsx';
import { Reveal } from '../components/Reveal.tsx';
import { Desplegable } from '../components/Desplegable.tsx';

interface NosotrosProps {
  onNavigate: (page: string) => void;
}

export function Nosotros({ onNavigate }: NosotrosProps) {
  const shouldReduceMotion = useReducedMotion();
  const [outlineHovered, setOutlineHovered] = useState(false);

  const principios = [
    {
      frase: 'Primero entender.',
      color: '#4F7BFF', // azul
      num: '01',
      detalle: 'Tu negocio y el problema real.',
    },
    {
      frase: 'Después diseñar.',
      color: '#9B3CF5', // morado
      num: '02',
      detalle: 'Flujos, datos y permisos.',
    },
    {
      frase: 'Luego construir y probar.',
      color: '#FF2FA8', // rosa
      num: '03',
      detalle: 'Por etapas que ves funcionando.',
    },
    {
      frase: 'Y seguir mejorando.',
      color: '#E8650F', // naranja oscuro
      num: '04',
      detalle: 'Soporte y mejora continua.',
    },
  ];

  const loQueSomos = ['Aliado.', 'Claro.', 'Directo.', 'Constante.'];

  const loQueNoSeremos = [
    'Solo código.',
    'Servicios sueltos.',
    'Promesas vacías.',
    'Proveedores que desaparecen.',
  ];

  const chipsEmpezando = [
    'PRISMA POS · En desarrollo',
    'PRISMA OS · En construcción',
    'Prisma AI Chat · Concepto',
  ];

  const preguntasFrecuentes = [
    {
      num: '01',
      pregunta: '¿Qué tipo de servicios desarrolla PRISMA?',
      respuesta:
        'Construimos software a medida, flujos de automatización operativa, integraciones entre herramientas e interfaces digitales enfocadas en uso real. Cada solución parte de entender la operación de tu negocio para resolver cuellos de botella concretos.',
      initialOpen: true,
    },
    {
      num: '02',
      pregunta:
        '¿Trabajan solo con empresas grandes o también con negocios en crecimiento?',
      respuesta:
        'Trabajamos tanto con emprendimientos y equipos pequeños que necesitan ordenar su operación como con empresas consolidadas que buscan conectar sistemas o automatizar procesos manuales sin fricción.',
      initialOpen: false,
    },
    {
      num: '03',
      pregunta: '¿Cómo se define el alcance y el avance de un proyecto?',
      respuesta:
        'Iniciamos con una etapa de descubrimiento para aterrizar flujos, datos y prioridades sin tecnicismos. A partir de ahí, construimos por entregas parciales que puedes revisar y probar funcionando antes de pasar a la siguiente fase.',
      initialOpen: false,
    },
    {
      num: '04',
      pregunta: '¿Pueden conectar herramientas que ya usamos en el día a día?',
      respuesta:
        'Sí. Integramos sistemas de ventas, inventario, facturación, mensajería o gestión mediante APIs y automatizaciones para centralizar la información y eliminar tareas repetitivas.',
      initialOpen: false,
    },
    {
      num: '05',
      pregunta: '¿Qué ocurre después de entregar la solución?',
      respuesta:
        'Capacitamos a tu equipo para que opere con autonomía y mantenemos canales de soporte y mejora continua. Además, si buscas acompañamiento periódico o evolución constante, puedes apoyarte en nuestro programa de membresías SIP.',
      initialOpen: false,
    },
    {
      num: '06',
      pregunta:
        '¿Debo tener claridad técnica antes de contactarlos para un proyecto?',
      respuesta:
        'No. Basta con que nos cuentes qué quieres resolver o mejorar en tu operación; te decimos con franqueza qué conviene construir, qué no hace falta todavía y cuál es la ruta más viable para empezar.',
      initialOpen: false,
    },
  ];

  return (
    <div className="w-full bg-white text-[#0B0B0D]">
      {/* 2. Hero (Blanco, 56 px arriba y 80 abajo) */}
      <section className="w-full bg-white pt-[56px] pb-[80px]">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          <Reveal>
            <span className="block text-[13px] uppercase font-semibold tracking-[0.16em] text-[#6E6E73] mb-6">
              Nosotros
            </span>
          </Reveal>

          {/* Titular de 200 px, espaciado -6 %, con contorno de tinta y paint-order stroke fill */}
          <div className="flex flex-col">
            <Reveal delay={0.1}>
              <span
                onMouseEnter={() => setOutlineHovered(true)}
                onMouseLeave={() => setOutlineHovered(false)}
                style={{
                  color: outlineHovered ? '#0B0B0D' : '#FFFFFF',
                  WebkitTextStroke: '4px #0B0B0D',
                  paintOrder: 'stroke fill',
                }}
                className="text-[52px] sm:text-[100px] md:text-[150px] lg:text-[200px] font-bold leading-[0.9] tracking-[-0.06em] cursor-pointer transition-colors duration-300 block select-none"
              >
                Tecnología
              </span>
            </Reveal>

            <Reveal delay={0.2}>
              <span className="text-[52px] sm:text-[100px] md:text-[150px] lg:text-[200px] font-bold leading-[0.9] tracking-[-0.06em] text-[#0B0B0D] block select-none">
                sin humo<span className="text-[#FF2FA8]">.</span>
              </span>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 3. Foto del equipo (Ancho completo, 460 px de alto, fondo #F5F5F7) */}
      <section className="w-full overflow-hidden">
        <div className="w-full h-[360px] md:h-[460px] bg-[#F5F5F7] border-y border-[#E8E8ED] flex flex-col items-center justify-center relative select-none">
          {/* Leve efecto de profundidad al hacer scroll */}
          <motion.div
            initial={{ y: 0 }}
            whileInView={{ y: shouldReduceMotion ? 0 : -18 }}
            transition={{ ease: 'linear', duration: 1 }}
            className="flex flex-col items-center gap-3 text-center px-6"
          >
            <div className="w-16 h-16 rounded-2xl bg-[#E8E8ED] flex items-center justify-center text-[#6E6E73] text-2xl font-mono">
              [P]
            </div>
            <span className="text-[20px] md:text-[24px] font-bold tracking-tight text-[#0B0B0D]">
              [FOTO DEL EQUIPO]
            </span>
            <span className="text-[13px] uppercase tracking-[0.16em] font-medium text-[#6E6E73]">
              Foto ancha · 2560 × 1000 px
            </span>
          </motion.div>
        </div>
      </section>

      {/* 4. Cómo pensamos (Fondo blanco, 40 px arriba, 36 px vertical entre filas) */}
      <section className="w-full bg-white pt-[40px] pb-24 md:pb-32">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          <div className="flex flex-col">
            {principios.map((p, idx) => (
              <div
                key={p.num}
                className="w-full border-t border-[#E8E8ED] py-[36px] flex flex-col lg:flex-row lg:items-center justify-between gap-6"
              >
                {/* Frase de 104 px (móvil 40 px) entra desde la izquierda (60 px) y se pinta en 500 ms */}
                <motion.div
                  initial={
                    shouldReduceMotion
                      ? { opacity: 1, x: 0 }
                      : { opacity: 0, x: -60 }
                  }
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.6,
                    delay: idx * 0.1,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="grow min-w-0"
                >
                  <motion.span
                    initial={
                      shouldReduceMotion
                        ? { color: p.color }
                        : { color: '#0B0B0D' }
                    }
                    whileInView={{ color: p.color }}
                    viewport={{ once: true }}
                    transition={{
                      duration: 0.5,
                      delay: idx * 0.1 + 0.1,
                    }}
                    className="text-[40px] sm:text-[64px] md:text-[84px] lg:text-[104px] font-bold leading-[0.95] tracking-[-0.04em] block text-balance"
                  >
                    {p.frase}
                  </motion.span>
                </motion.div>

                {/* Columna derecha de 240 px con número y línea de 18 px en gris */}
                <div className="w-full lg:w-[240px] shrink-0 flex flex-col gap-1.5 lg:text-left">
                  <span className="text-[18px] md:text-[20px] font-mono font-bold text-[#0B0B0D]">
                    {p.num}
                  </span>
                  <p className="text-[18px] text-[#6E6E73] leading-relaxed">
                    {p.detalle}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Lo que somos y lo que no (Fondo #F5F5F7, 140 px arriba y abajo) */}
      <section className="w-full bg-[#F5F5F7] py-[140px]">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-16 items-start">
            {/* Izquierda: Lo que somos */}
            <div className="flex flex-col">
              <Reveal>
                <span className="block text-[13px] uppercase font-semibold tracking-[0.16em] text-[#6E6E73] mb-8">
                  Lo que somos
                </span>
              </Reveal>

              <div className="flex flex-col gap-2 md:gap-4">
                {loQueSomos.map((item, idx) => (
                  <Reveal key={idx} delay={idx * 0.08}>
                    <span className="text-[52px] sm:text-[76px] lg:text-[104px] font-bold leading-[0.95] tracking-[-0.05em] text-[#0B0B0D] block">
                      {item}
                    </span>
                  </Reveal>
                ))}
              </div>
            </div>

            {/* Derecha: Lo que no seremos (tachadas con línea rosa de 4 px) */}
            <div className="flex flex-col">
              <Reveal>
                <span className="block text-[13px] uppercase font-semibold tracking-[0.16em] text-[#6E6E73] mb-8">
                  Lo que no seremos
                </span>
              </Reveal>

              <div className="flex flex-col gap-6 md:gap-8 pt-2">
                {loQueNoSeremos.map((item, idx) => (
                  <div key={idx} className="relative inline-block w-fit">
                    <span className="text-[32px] sm:text-[44px] lg:text-[52px] font-bold leading-[1.1] tracking-[-0.03em] text-[#6E6E73] block">
                      {item}
                    </span>

                    {/* Línea rosa de 4 px dibujándose de izquierda a derecha en 500 ms */}
                    <motion.span
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={{ once: true }}
                      transition={{
                        duration: shouldReduceMotion ? 0 : 0.5,
                        delay: shouldReduceMotion ? 0 : idx * 0.15,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      style={{ originX: 0 }}
                      className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[4px] bg-[#FF2FA8] pointer-events-none rounded-full"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. El equipo (Fondo blanco, 140 px arriba y abajo) */}
      <section className="w-full bg-white py-[140px]">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          <Reveal>
            <h2 className="text-[40px] md:text-[80px] font-bold leading-[1] tracking-[-0.04em] text-[#0B0B0D] mb-14 md:mb-16">
              El equipo<span className="text-[#FF2FA8]">.</span>
            </h2>
          </Reveal>

          {/* Dos tarjetas de #F5F5F7 con 50 px de radio */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[1, 2].map((member, idx) => (
              <Reveal key={member} delay={idx * 0.12}>
                <div className="bg-[#F5F5F7] rounded-[50px] p-8 md:p-12 border border-[#E8E8ED] flex flex-col sm:flex-row items-start sm:items-center gap-6 md:gap-8">
                  {/* Recuadro de foto de 104 px con 36 px de radio y la marca [FOTO] */}
                  <div className="w-[104px] h-[104px] rounded-[36px] bg-[#E8E8ED] flex items-center justify-center text-[#6E6E73] font-mono text-sm shrink-0 border border-[#0B0B0D]/5">
                    [FOTO]
                  </div>

                  {/* Nombre [NOMBRE] en 28 px y rol [ROL] en 18 px gris */}
                  <div className="flex flex-col gap-1">
                    <h3 className="text-[26px] md:text-[28px] font-bold text-[#0B0B0D] tracking-tight">
                      [NOMBRE]
                    </h3>
                    <p className="text-[18px] text-[#6E6E73]">
                      [ROL]
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Estamos empezando (Fondo #F5F5F7) */}
      <section className="w-full bg-[#F5F5F7] py-[120px]">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          <Reveal>
            <h2 className="text-[44px] sm:text-[64px] md:text-[96px] font-bold leading-[0.95] tracking-[-0.05em] text-[#0B0B0D] mb-10">
              Estamos empezando.
              <br />
              Y lo decimos.
            </h2>
          </Reveal>

          {/* Tres chips de borde fino y 18 px */}
          <div className="flex flex-wrap gap-4 pt-2">
            {chipsEmpezando.map((chip, idx) => (
              <Reveal key={chip} delay={idx * 0.08}>
                <span className="inline-flex items-center px-6 py-3 rounded-full border border-[#0B0B0D] bg-white text-[#0B0B0D] text-[16px] md:text-[18px] font-semibold tracking-tight">
                  {chip}
                </span>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Preguntas Frecuentes sobre los servicios (Fondo blanco, acordeón limpio) */}
      <section
        id="faq-servicios"
        className="w-full bg-white py-[110px] md:py-[130px]"
      >
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 md:mb-16">
            <Reveal>
              <span className="block text-[13px] uppercase font-semibold tracking-[0.16em] text-[#6E6E73] mb-4">
                Preguntas frecuentes · Servicios
              </span>
              <h2 className="text-[40px] md:text-[80px] font-bold leading-[1] tracking-[-0.04em] text-[#0B0B0D]">
                Dudas comunes<span className="text-[#FF2FA8]">.</span>
              </h2>
            </Reveal>

            <Reveal delay={0.1}>
              <p className="text-[17px] md:text-[19px] leading-[1.45] text-[#424245] max-w-[440px]">
                Respuestas directas sobre cómo trabajamos, qué desarrollamos y
                cómo acompañamos la evolución tecnológica de tu negocio.
              </p>
            </Reveal>
          </div>

          <div className="flex flex-col border-t border-[#E8E8ED]">
            {preguntasFrecuentes.map((item) => (
              <Desplegable
                key={item.num}
                numero={item.num}
                titulo={item.pregunta}
                contenido={item.respuesta}
                initialOpen={item.initialOpen}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 9. Franja final con degradado */}
      <FranjaCTA
        layout="row"
        title="¿Tienes algo que quieras mejorar?"
        buttonText="Empezar un proyecto"
        onButtonClick={() => onNavigate('contacto')}
      />

      {/* Pie de página real sobre #F5F5F7 */}
      <Footer onNavigate={onNavigate} />
    </div>
  );
}
