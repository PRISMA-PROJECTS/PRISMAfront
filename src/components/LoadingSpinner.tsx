interface LoadingSpinnerProps {
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<LoadingSpinnerProps['size']>, string> = {
  sm: 'w-6 h-6',
  md: 'w-9 h-9',
  lg: 'w-11 h-11',
};

export function LoadingSpinner({
  label = 'Cargando vista',
  size = 'md',
  className = '',
}: LoadingSpinnerProps) {
  return (
    <div
      role="status"
      aria-label={label}
      className={`inline-flex items-center justify-center ${className}`}
    >
      <svg
        viewBox="0 0 36 36"
        className={`${SIZE_CLASSES[size]} animate-spin`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id="prisma-spinner-gradient"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop offset="0%" stopColor="#4F7BFF" />
            <stop offset="50%" stopColor="#FF2FA8" />
            <stop offset="100%" stopColor="#FF8A3D" />
          </linearGradient>
        </defs>
        <circle
          cx="18"
          cy="18"
          r="14"
          fill="none"
          stroke="#E8E8ED"
          strokeWidth="3.2"
        />
        <circle
          cx="18"
          cy="18"
          r="14"
          fill="none"
          stroke="url(#prisma-spinner-gradient)"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeDasharray="62 28"
        />
      </svg>
      <span className="sr-only">{label}</span>
    </div>
  );
}
