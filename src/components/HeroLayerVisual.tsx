interface HeroLayerVisualProps {
  /** Ruta local de la imagen recortada (PNG transparente) que irá entre las capas de texto */
  imageSrc?: string | null;
  webpSrc?: string | null;
  imageAlt?: string;
}

export function HeroLayerVisual({
  imageSrc = null,
  webpSrc = null,
  imageAlt = 'Ilustración 3D de creador construyendo software y productos digitales en PRISMA',
}: HeroLayerVisualProps) {
  return (
    <div
      aria-hidden={!imageSrc}
      className={
        imageSrc
          ? 'pointer-events-none relative z-20 mx-auto -mt-[114px] -mb-[84px] w-[355px] max-w-[94vw] sm:mx-0 sm:mt-0 sm:mb-0 sm:absolute sm:-top-20 sm:-right-8 sm:w-[410px] md:-top-24 md:-right-6 md:w-[500px] lg:-top-32 lg:-right-6 lg:w-[600px] xl:-top-40 xl:-right-4 xl:w-[710px] drop-shadow-[0_12px_18px_rgba(11,11,13,0.14)] md:drop-shadow-[0_24px_34px_rgba(11,11,13,0.18)]'
          : 'pointer-events-none absolute -top-24 -right-6 sm:-top-28 sm:-right-4 lg:-top-36 lg:right-0 w-[260px] sm:w-[360px] lg:w-[470px] xl:w-[520px] z-20 drop-shadow-[0_28px_36px_rgba(11,11,13,0.45)]'
      }
    >
      {imageSrc ? (
        <picture>
          {webpSrc && <source srcSet={webpSrc} type="image/webp" />}
          <img
            src={imageSrc}
            alt={imageAlt}
            width={864}
            height={1130}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            className="w-full h-auto object-contain select-none"
          />
        </picture>
      ) : (
        <svg viewBox="0 0 420 460" className="w-full h-auto overflow-visible">
          <defs>
            <linearGradient
              id="hero-prism-body"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#35373E" />
              <stop offset="45%" stopColor="#191A1E" />
              <stop offset="100%" stopColor="#09090B" />
            </linearGradient>

            <linearGradient
              id="hero-prism-bevel"
              x1="0%"
              y1="0%"
              x2="0%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#4A4D56" />
              <stop offset="50%" stopColor="#232429" />
              <stop offset="100%" stopColor="#0F0F12" />
            </linearGradient>

            <linearGradient
              id="hero-prism-glass"
              x1="15%"
              y1="10%"
              x2="85%"
              y2="90%"
            >
              <stop offset="0%" stopColor="#2D3039" />
              <stop offset="45%" stopColor="#101116" />
              <stop offset="100%" stopColor="#050507" />
            </linearGradient>

            <linearGradient
              id="hero-prism-spectrum"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#4F7BFF" />
              <stop offset="35%" stopColor="#9B3CF5" />
              <stop offset="68%" stopColor="#FF2FA8" />
              <stop offset="100%" stopColor="#FF8A3D" />
            </linearGradient>

            <linearGradient id="hero-strap" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#141518" />
              <stop offset="50%" stopColor="#2B2D33" />
              <stop offset="100%" stopColor="#101114" />
            </linearGradient>
          </defs>

          {/* Correa trenzada superior derecha */}
          <g transform="rotate(24 350 40)">
            <rect
              x="332"
              y="-95"
              width="32"
              height="180"
              rx="10"
              fill="url(#hero-strap)"
              stroke="#09090B"
              strokeWidth="1.5"
            />
            {Array.from({ length: 12 }).map((_, i) => (
              <path
                key={i}
                d={`M 334 ${-76 + i * 13} Q 348 ${-69 + i * 13} 362 ${-76 + i * 13}`}
                fill="none"
                stroke="#3C3F47"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            ))}
            <rect
              x="328"
              y="78"
              width="40"
              height="58"
              rx="14"
              fill="url(#hero-prism-bevel)"
              stroke="#52555E"
              strokeWidth="1.2"
            />
            <circle
              cx="348"
              cy="116"
              r="10"
              fill="#17181C"
              stroke="#4F525C"
              strokeWidth="1.5"
            />
            <line
              x1="348"
              y1="126"
              x2="342"
              y2="178"
              stroke="#121316"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </g>

          {/* Cuerpo óptico inclinado */}
          <g transform="translate(38, 138) rotate(-22 180 150)">
            <path
              d="M278 44 L306 24 L318 40 L292 64 Z"
              fill="#1E1F24"
              stroke="#494B54"
              strokeWidth="1.2"
            />
            <circle
              cx="304"
              cy="36"
              r="6"
              fill="#0B0B0D"
              stroke="#626570"
              strokeWidth="1.5"
            />

            <path
              d="M72 86 C72 68 85 54 103 52 L286 36 C306 34 322 49 322 69 L322 222 C322 242 306 258 286 258 L108 258 C88 258 72 242 72 222 Z"
              fill="url(#hero-prism-body)"
              stroke="#4E515B"
              strokeWidth="1.4"
            />

            <path
              d="M266 38 L286 36 C306 34 322 49 322 69 L322 222 C322 242 306 258 286 258 L266 258 Z"
              fill="url(#hero-prism-bevel)"
              opacity="0.72"
            />

            <ellipse
              cx="278"
              cy="94"
              rx="22"
              ry="22"
              fill="#17181C"
              stroke="#5C606C"
              strokeWidth="1.5"
            />
            <ellipse
              cx="278"
              cy="94"
              rx="14"
              ry="14"
              fill="#2A2C33"
              stroke="#717582"
              strokeWidth="1"
            />
            <line
              x1="278"
              y1="80"
              x2="278"
              y2="88"
              stroke="#FFFFFF"
              strokeWidth="1.5"
              opacity="0.75"
            />

            <rect
              x="270"
              y="148"
              width="24"
              height="42"
              rx="8"
              fill="#131417"
              stroke="#464952"
              strokeWidth="1.2"
            />
            <circle cx="282" cy="160" r="3" fill="#FF2FA8" />

            <g transform="translate(-14, 18)">
              <rect
                x="18"
                y="92"
                width="174"
                height="122"
                rx="14"
                fill="#141519"
                stroke="#3F424B"
                strokeWidth="1.4"
              />
              {Array.from({ length: 18 }).map((_, i) => (
                <line
                  key={i}
                  x1="62"
                  y1={100 + i * 6}
                  x2="132"
                  y2={100 + i * 6}
                  stroke="#2B2D35"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              ))}
              <rect
                x="138"
                y="92"
                width="24"
                height="122"
                fill="#23252C"
                stroke="#4C4F5A"
                strokeWidth="1"
              />
              <ellipse
                cx="26"
                cy="153"
                rx="22"
                ry="61"
                fill="url(#hero-prism-glass)"
                stroke="#5B5E69"
                strokeWidth="2"
              />
              <path
                d="M14 114 C24 102 36 116 38 148 C39 178 29 198 16 192"
                fill="none"
                stroke="url(#hero-prism-spectrum)"
                strokeWidth="2.4"
                strokeLinecap="round"
                opacity="0.88"
              />
              <polygon
                points="22,132 34,158 14,166"
                fill="url(#hero-prism-spectrum)"
                opacity="0.22"
              />
            </g>

            <path
              d="M90 56 L284 39"
              stroke="#FFFFFF"
              strokeWidth="1.2"
              strokeLinecap="round"
              opacity="0.32"
            />
          </g>
        </svg>
      )}
    </div>
  );
}
