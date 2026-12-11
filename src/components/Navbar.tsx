import { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';

interface NavbarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export function Navbar({ currentPage, onNavigate }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  // Prevent background scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [mobileMenuOpen]);

  const navLinks = [
    { id: 'inicio', label: 'Inicio' },
    { id: 'soluciones', label: 'Soluciones' },
    { id: 'sip', label: 'SIP' },
    { id: 'proyectos', label: 'Proyectos' },
    { id: 'nosotros', label: 'Nosotros' },
    { id: 'contacto', label: 'Contacto' },
  ];

  const handleLinkClick = (id: string) => {
    setMobileMenuOpen(false);
    onNavigate(id);
  };

  return (
    <>
      <header className="sticky top-0 z-50 w-full h-[72px] bg-white/90 backdrop-blur-md border-b border-[#E8E8ED] transition-colors">
        <div className="max-w-[1440px] h-full mx-auto px-6 md:px-12 flex items-center justify-between">
          {/* Left: PRISMA wordmark */}
          <button
            type="button"
            onClick={() => handleLinkClick('inicio')}
            className="flex items-center cursor-pointer text-left rounded-sm py-1"
            aria-label="PRISMA Inicio"
          >
            <span className="text-[16px] font-bold tracking-[0.12em] text-[#0B0B0D] select-none">
              PRISMA
            </span>
          </button>

          {/* Center: Navegación principal */}
          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-5 lg:gap-8 text-[14px]"
          >
            {navLinks.map((link) => {
              const isActive = currentPage === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleLinkClick(link.id)}
                  className={`relative py-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    isActive
                      ? 'text-[#0B0B0D] font-bold'
                      : 'text-[#6E6E73] font-medium hover:text-[#0B0B0D]'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-indicator"
                      className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#FF2FA8]"
                      transition={{ duration: 0.25 }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right: Portal SIP + Pink Button "Empezar un proyecto" (44px height) */}
          <div className="hidden md:flex items-center gap-3">
            <button
              type="button"
              onClick={() => handleLinkClick('portal')}
              className={`h-[44px] px-4 rounded-full text-[13px] font-semibold tracking-tight whitespace-nowrap shrink-0 cursor-pointer transition-colors border ${
                currentPage === 'portal'
                  ? 'bg-[#0B0B0D] text-white border-[#0B0B0D]'
                  : 'bg-[#F5F5F7] text-[#0B0B0D] border-[#E8E8ED] hover:border-[#0B0B0D]/30'
              }`}
            >
              Portal SIP
            </button>
            <motion.button
              type="button"
              onClick={() => handleLinkClick('contacto')}
              whileHover={
                shouldReduceMotion
                  ? undefined
                  : { scale: 1.03, filter: 'brightness(1.05)' }
              }
              whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
              className="h-[44px] px-6 rounded-full bg-[#FF2FA8] text-[#0B0B0D] text-[14px] font-semibold tracking-tight whitespace-nowrap shrink-0 cursor-pointer transition-all"
            >
              Empezar un proyecto
            </motion.button>
          </div>

          {/* Mobile: Hamburger Button */}
          <div className="flex md:hidden items-center">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={mobileMenuOpen}
              className="w-11 h-11 flex flex-col items-center justify-center gap-1.5 rounded-lg"
            >
              <span
                className={`w-6 h-0.5 bg-[#0B0B0D] transition-transform duration-300 ${
                  mobileMenuOpen ? 'rotate-45 translate-y-2' : ''
                }`}
              />
              <span
                className={`w-6 h-0.5 bg-[#0B0B0D] transition-opacity duration-300 ${
                  mobileMenuOpen ? 'opacity-0' : ''
                }`}
              />
              <span
                className={`w-6 h-0.5 bg-[#0B0B0D] transition-transform duration-300 ${
                  mobileMenuOpen ? '-rotate-45 -translate-y-2' : ''
                }`}
              />
            </button>
          </div>
        </div>
      </header>

      {/* Full-screen Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 top-[72px] z-40 bg-white flex flex-col justify-between px-6 py-10 md:hidden"
          >
            <div className="flex flex-col gap-5">
              {navLinks.map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleLinkClick(link.id)}
                  className={`text-left text-3xl font-bold py-2 ${
                    currentPage === link.id ? 'text-[#FF2FA8]' : 'text-[#0B0B0D]'
                  }`}
                >
                  {link.label}
                </button>
              ))}
            </div>

            <div className="pt-8 border-t border-[#E8E8ED] flex flex-col gap-3">
              <button
                type="button"
                onClick={() => handleLinkClick('portal')}
                className="w-full h-[50px] rounded-full bg-[#0B0B0D] text-white text-[15px] font-semibold cursor-pointer"
              >
                Portal SIP
              </button>
              <button
                type="button"
                onClick={() => handleLinkClick('contacto')}
                className="w-full h-[52px] rounded-full bg-[#FF2FA8] text-[#0B0B0D] text-[16px] font-semibold cursor-pointer"
              >
                Empezar un proyecto
              </button>
              <p className="text-xs text-[#6E6E73] text-center font-mono">
                PRISMA · Colombia
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
