import { ShieldCheck, UserCheck } from 'lucide-react';

interface AdminModeBarProps {
  viewMode: 'portal' | 'admin';
  onChangeMode: (mode: 'portal' | 'admin') => void;
  adminEmail: string;
}

export function AdminModeBar({
  viewMode,
  onChangeMode,
  adminEmail,
}: AdminModeBarProps) {
  return (
    <div className="w-full border-b border-[#E8E8ED] bg-[#F5F5F7]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-2 h-2 rounded-full bg-[#FF2FA8] shrink-0" />
          <span className="text-[12px] font-semibold text-[#6E6E73] truncate">
            Sesión administrativa ·{' '}
            <strong className="text-[#0B0B0D]">{adminEmail}</strong>
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Cambiar entre Portal Asociado y Consola Admin"
          className="inline-flex items-center p-1 rounded-full bg-white border border-[#E8E8ED]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'portal'}
            onClick={() => onChangeMode('portal')}
            className={`h-8 px-4 rounded-full text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
              viewMode === 'portal'
                ? 'bg-[#0B0B0D] text-white'
                : 'text-[#6E6E73] hover:text-[#0B0B0D]'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            Portal Asociado
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'admin'}
            onClick={() => onChangeMode('admin')}
            className={`h-8 px-4 rounded-full text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
              viewMode === 'admin'
                ? 'bg-[#0B0B0D] text-white'
                : 'text-[#6E6E73] hover:text-[#0B0B0D]'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#FF2FA8]" />
            Consola Admin
          </button>
        </div>
      </div>
    </div>
  );
}
