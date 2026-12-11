import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface FooterProps {
  onNavigate?: (page: string) => void;
  className?: string;
}

export function Footer({ onNavigate, className = '' }: FooterProps) {
  const [modalAvisoOpen, setModalAvisoOpen] = useState(false);

  const handleLink = (id: string) => {
    if (onNavigate) {
      onNavigate(id);
    } else {
      const nextPath = id === 'inicio' ? '/' : `/${id}`;
      window.history.pushState({ page: id }, '', nextPath);
      window.dispatchEvent(new PopStateEvent('popstate'));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const currentYear = new Date().getFullYear();

  return (
    <>
      <footer
        className={`w-full bg-[#F5F5F7] border-t border-[#E8E8ED] pt-16 pb-12 px-6 md:px-12 text-[#424245] ${className}`}
      >
        <div className="max-w-[1440px] mx-auto">
          {/* Four columns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 md:gap-12 pb-12">
            {/* Columna 1: PRISMA + Frase */}
            <div className="flex flex-col gap-4">
              <button
                type="button"
                onClick={() => handleLink('inicio')}
                className="flex items-center cursor-pointer text-left w-fit rounded-sm"
                aria-label="PRISMA Inicio"
              >
                <span className="text-[16px] font-bold tracking-[0.12em] text-[#0B0B0D]">
                  PRISMA
                </span>
              </button>
              <p className="text-[15px] md:text-[16px] text-[#6E6E73] leading-relaxed max-w-[260px]">
                Donde la visión se convierte en innovación.
              </p>
              <span className="text-xs text-[#6E6E73] font-medium">Colombia</span>
            </div>

            {/* Columna 2: Enlaces a las cinco páginas */}
            <div className="flex flex-col gap-3">
              <span className="text-[13px] font-semibold uppercase tracking-[0.16em] text-[#0B0B0D] mb-1">
                Navegación
              </span>
              {[
                { id: 'inicio', label: 'Inicio' },
                { id: 'soluciones', label: 'Soluciones' },
                { id: 'sip', label: 'SIP · Membresías' },
                { id: 'portal', label: 'Portal SIP' },
                { id: 'proyectos', label: 'Proyectos' },
                { id: 'nosotros', label: 'Nosotros' },
                { id: 'contacto', label: 'Contacto' },
              ].map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleLink(link.id)}
                  className="text-left text-[15px] text-[#424245] hover:text-[#0B0B0D] transition-colors cursor-pointer w-fit"
                >
                  {link.label}
                </button>
              ))}
            </div>

            {/* Columna 3: Contacto directo */}
            <div className="flex flex-col gap-3">
              <span className="text-[13px] font-semibold uppercase tracking-[0.16em] text-[#0B0B0D] mb-1">
                Contacto directo
              </span>
              <a
                href="https://wa.me/573202875610"
                target="_blank"
                rel="noopener noreferrer"
                className="h-[42px] px-5 rounded-full bg-[#0B0B0D] text-white text-[14px] font-semibold inline-flex items-center justify-center gap-2 hover:brightness-110 transition-all w-fit whitespace-nowrap"
              >
                <span>Escribir por WhatsApp</span>
                <span aria-hidden="true">→</span>
              </a>
              <a
                href="mailto:contacto@prisma.co"
                className="h-[42px] px-5 rounded-full bg-white border border-[#E8E8ED] hover:border-[#0B0B0D] text-[#0B0B0D] text-[14px] font-semibold inline-flex items-center justify-center transition-colors w-fit whitespace-nowrap"
              >
                Enviar correo
              </a>
              <p className="text-xs text-[#6E6E73] mt-1 leading-relaxed">
                Atención a empresas e iniciativas en Colombia y Latinoamérica.
              </p>
            </div>

            {/* Columna 4: Legal & Copyright */}
            <div className="flex flex-col gap-3">
              <span className="text-[13px] font-semibold uppercase tracking-[0.16em] text-[#0B0B0D] mb-1">
                Privacidad y Legal
              </span>
              <button
                type="button"
                onClick={() => setModalAvisoOpen(true)}
                className="text-left text-[15px] text-[#424245] hover:text-[#FF2FA8] underline underline-offset-4 cursor-pointer w-fit"
              >
                Aviso de datos personales
              </button>
              <p className="text-[14px] text-[#6E6E73] mt-4">
                © PRISMA [{currentYear}]. Todos los derechos reservados.
              </p>
            </div>
          </div>
        </div>
      </footer>

      {/* Modal accesible para Aviso de Datos Personales */}
      <AnimatePresence>
        {modalAvisoOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-aviso"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-[32px] p-8 md:p-10 max-w-lg w-full border border-[#E8E8ED] shadow-xl text-[#0B0B0D]"
            >
              <h3
                id="titulo-aviso"
                className="text-2xl font-bold tracking-tight mb-4"
              >
                Aviso de datos personales
              </h3>
              <p className="text-[15px] text-[#424245] leading-relaxed mb-6">
                En cumplimiento de la legislación colombiana (Ley 1581 de 2012),
                los datos proporcionados a través de nuestros canales de contacto
                son tratados de manera confidencial y exclusiva para responder a
                tu requerimiento, evaluar necesidades de software o
                automatización, y establecer comunicación directa. No
                compartimos información con terceros.
              </p>
              <button
                type="button"
                onClick={() => setModalAvisoOpen(false)}
                className="w-full h-12 rounded-full bg-[#0B0B0D] text-white font-semibold text-sm cursor-pointer"
              >
                Entendido
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
