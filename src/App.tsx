import { Suspense, lazy, useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Navbar } from './components/Navbar.tsx';
import { BarraProgreso } from './components/BarraProgreso.tsx';
import { LoadingSpinner } from './components/LoadingSpinner.tsx';
import { ToastProvider } from './components/ToastProvider.tsx';
import { Inicio } from './pages/Inicio.tsx';
import type { SipTierOption } from './pages/Contacto.tsx';

const Soluciones = lazy(() =>
  import('./pages/Soluciones.tsx').then((m) => ({ default: m.Soluciones }))
);
const SIA = lazy(() =>
  import('./pages/SIA.tsx').then((m) => ({ default: m.SIA }))
);
const Proyectos = lazy(() =>
  import('./pages/Proyectos.tsx').then((m) => ({ default: m.Proyectos }))
);
const Nosotros = lazy(() =>
  import('./pages/Nosotros.tsx').then((m) => ({ default: m.Nosotros }))
);
const Contacto = lazy(() =>
  import('./pages/Contacto.tsx').then((m) => ({ default: m.Contacto }))
);
const PortalWithAuth = lazy(() => import('./pages/PortalWithAuth.tsx'));

type PageId =
  | 'inicio'
  | 'soluciones'
  | 'sip'
  | 'proyectos'
  | 'nosotros'
  | 'contacto'
  | 'portal';

const VALID_PAGES = new Set<PageId>([
  'inicio',
  'soluciones',
  'sip',
  'proyectos',
  'nosotros',
  'contacto',
  'portal',
]);

export interface NavigateOptions {
  interest?: string;
  sipTier?: SipTierOption;
}

function normalizePageId(raw: string): PageId {
  const cleaned = raw.trim().replace(/^\/+|\/+$/g, '').toLowerCase();
  if (!cleaned) return 'inicio';
  if (VALID_PAGES.has(cleaned as PageId)) {
    return cleaned as PageId;
  }
  return 'inicio';
}

function getPathForPage(page: PageId): string {
  return page === 'inicio' ? '/' : `/${page}`;
}

function resolvePageFromLocation(): PageId {
  const hashRaw = window.location.hash.replace('#', '').trim().toLowerCase();
  if (hashRaw && VALID_PAGES.has(hashRaw as PageId)) {
    const targetPage = hashRaw as PageId;
    const cleanPath = getPathForPage(targetPage);
    if (window.location.pathname !== cleanPath || window.location.hash) {
      window.history.replaceState({ page: targetPage }, '', cleanPath);
    }
    return targetPage;
  }
  return normalizePageId(window.location.pathname);
}

function PageSuspenseFallback() {
  return (
    <div className="max-w-[1440px] mx-auto px-6 md:px-12 min-h-[55vh] flex items-center justify-center">
      <LoadingSpinner label="Cargando vista" size="md" />
    </div>
  );
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageId>(() =>
    resolvePageFromLocation()
  );
  const [selectedInterest, setSelectedInterest] = useState<string | undefined>(
    undefined
  );
  const [selectedSipTier, setSelectedSipTier] = useState<
    SipTierOption | undefined
  >(undefined);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const syncRoute = () => {
      setCurrentPage(resolvePageFromLocation());
    };

    syncRoute();
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  useEffect(() => {
    const titles: Record<PageId, string> = {
      inicio: 'PRISMA · Una idea entra. Un sistema sale.',
      soluciones: 'Soluciones · PRISMA · Cuatro caminos.',
      sip: 'SIA · Sistema Integral del Asociado.',
      proyectos: 'Proyectos · PRISMA · Lo que construimos.',
      nosotros: 'Nosotros · PRISMA · Tecnología sin humo.',
      contacto: 'Contacto · PRISMA · Empezar un proyecto.',
      portal: 'Portal SIA · PRISMA · Asociados y Contratos.',
    };
    document.title =
      titles[currentPage] || 'PRISMA · Tecnología, Automatización y Diseño';
  }, [currentPage]);

  const handleNavigate = (
    page: string,
    param?: string | NavigateOptions
  ) => {
    const target = normalizePageId(page);

    if (typeof param === 'string') {
      setSelectedInterest(param);
      setSelectedSipTier(undefined);
    } else if (param && typeof param === 'object') {
      setSelectedInterest(param.interest);
      setSelectedSipTier(param.sipTier);
    } else if (target !== 'contacto') {
      setSelectedInterest(undefined);
      setSelectedSipTier(undefined);
    }

    const nextPath = getPathForPage(target);
    if (window.location.pathname !== nextPath || window.location.hash) {
      window.history.pushState({ page: target }, '', nextPath);
    }
    setCurrentPage(target);
    const prefersInstant =
      shouldReduceMotion ||
      (typeof window !== 'undefined' && window.innerWidth < 768);
    window.scrollTo({
      top: 0,
      behavior: prefersInstant ? 'auto' : 'smooth',
    });
  };

  return (
    <ToastProvider>
      <div className="min-h-screen bg-white text-[#0B0B0D] flex flex-col font-sans selection:bg-[#FF2FA8] selection:text-[#0B0B0D]">
        {/* Scroll Progress Bar across the brand gradient */}
        <BarraProgreso />

        {/* Sticky Top Navbar */}
        <Navbar currentPage={currentPage} onNavigate={handleNavigate} />

        {/* Main page view with snappy GPU-friendly fade transition */}
        <main className="grow w-full relative">
          <Suspense fallback={<PageSuspenseFallback />}>
            <AnimatePresence mode="wait">
              <motion.div
                key={currentPage}
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0 }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.18,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="w-full"
              >
                {currentPage === 'inicio' && (
                  <Inicio onNavigate={handleNavigate} />
                )}
                {currentPage === 'soluciones' && (
                  <Soluciones onNavigate={handleNavigate} />
                )}
                {currentPage === 'sip' && <SIA onNavigate={handleNavigate} />}
                {currentPage === 'proyectos' && (
                  <Proyectos onNavigate={handleNavigate} />
                )}
                {currentPage === 'nosotros' && (
                  <Nosotros onNavigate={handleNavigate} />
                )}
                {currentPage === 'contacto' && (
                  <Contacto
                    onNavigate={handleNavigate}
                    initialInterest={selectedInterest}
                    initialSipTier={selectedSipTier}
                  />
                )}
                {currentPage === 'portal' && (
                  <PortalWithAuth onNavigate={handleNavigate} />
                )}
              </motion.div>
            </AnimatePresence>
          </Suspense>
        </main>
      </div>
    </ToastProvider>
  );
}
