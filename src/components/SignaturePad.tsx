import { useCallback, useEffect, useRef, useState } from 'react';
import { Eraser, PenLine, Undo2 } from 'lucide-react';

interface StrokePoint {
  x: number;
  y: number;
}

interface SignatureStroke {
  color: string;
  points: StrokePoint[];
}

interface SignaturePadProps {
  onChange: (dataUrl: string | null) => void;
  disabled?: boolean;
  signerName?: string;
}

const INK_OPTIONS = [
  { id: 'negro', label: 'Tinta negra', hex: '#0B0B0D' },
  { id: 'azul', label: 'Tinta azul', hex: '#1D4ED8' },
] as const;

function drawSmoothStroke(
  ctx: CanvasRenderingContext2D,
  stroke: SignatureStroke,
  width: number,
  height: number
) {
  if (stroke.points.length === 0) return;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = stroke.color;
  ctx.fillStyle = stroke.color;

  const toPixel = (pt: StrokePoint) => ({
    x: pt.x * width,
    y: pt.y * height,
  });

  if (stroke.points.length === 1) {
    const p = toPixel(stroke.points[0]);
    ctx.beginPath();
    ctx.arc(p.x, p.y, 1.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  ctx.beginPath();
  const first = toPixel(stroke.points[0]);
  ctx.moveTo(first.x, first.y);

  for (let i = 1; i < stroke.points.length - 1; i++) {
    const curr = toPixel(stroke.points[i]);
    const next = toPixel(stroke.points[i + 1]);
    const midX = (curr.x + next.x) / 2;
    const midY = (curr.y + next.y) / 2;
    ctx.quadraticCurveTo(curr.x, curr.y, midX, midY);
  }

  const last = toPixel(stroke.points[stroke.points.length - 1]);
  ctx.lineTo(last.x, last.y);
  ctx.stroke();
  ctx.restore();
}

export function SignaturePad({
  onChange,
  disabled = false,
  signerName,
}: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const strokesRef = useRef<SignatureStroke[]>([]);
  const activeStrokeRef = useRef<SignatureStroke | null>(null);
  const sizeRef = useRef<{ width: number; height: number }>({
    width: 360,
    height: 184,
  });
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const [inkColor, setInkColor] = useState<string>(INK_OPTIONS[0].hex);
  const [strokeCount, setStrokeCount] = useState(0);
  const [isDrawing, setIsDrawing] = useState(false);

  const redrawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = sizeRef.current;
    ctx.clearRect(0, 0, width, height);

    for (const stroke of strokesRef.current) {
      drawSmoothStroke(ctx, stroke, width, height);
    }
    if (activeStrokeRef.current) {
      drawSmoothStroke(ctx, activeStrokeRef.current, width, height);
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const syncDimensions = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(rect.width, 280);
      const height = Math.max(rect.height, 180);

      sizeRef.current = { width, height };
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      redrawCanvas();
    };

    syncDimensions();

    const observer = new ResizeObserver(() => {
      syncDimensions();
    });
    observer.observe(canvas);

    return () => observer.disconnect();
  }, [redrawCanvas]);

  const emitChange = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || strokesRef.current.length === 0) {
      onChangeRef.current(null);
      return;
    }
    onChangeRef.current(canvas.toDataURL('image/png'));
  }, []);

  const getNormalizedPoint = (
    event: React.PointerEvent<HTMLCanvasElement>
  ): StrokePoint => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(rect.width, 1);
    const height = Math.max(rect.height, 1);
    return {
      x: Math.min(1, Math.max(0, (event.clientX - rect.left) / width)),
      y: Math.min(1, Math.max(0, (event.clientY - rect.top) / height)),
    };
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (disabled || event.button > 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    try {
      canvas.setPointerCapture(event.pointerId);
    } catch {
      // Ignore synthetic pointer events without active pointerId
    }

    const pt = getNormalizedPoint(event);
    activeStrokeRef.current = {
      color: inkColor,
      points: [pt],
    };
    setIsDrawing(true);
    redrawCanvas();
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!activeStrokeRef.current || disabled) return;
    const pt = getNormalizedPoint(event);
    const points = activeStrokeRef.current.points;
    const prev = points[points.length - 1];
    const { width, height } = sizeRef.current;
    const dx = (pt.x - prev.x) * width;
    const dy = (pt.y - prev.y) * height;
    if (dx * dx + dy * dy < 1.5) return;

    points.push(pt);
    redrawCanvas();
  };

  const finishStroke = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!activeStrokeRef.current) return;
    const canvas = canvasRef.current;
    if (canvas) {
      try {
        if (canvas.hasPointerCapture(event.pointerId)) {
          canvas.releasePointerCapture(event.pointerId);
        }
      } catch {
        // Ignore if capture already released
      }
    }

    strokesRef.current = [...strokesRef.current, activeStrokeRef.current];
    activeStrokeRef.current = null;
    setIsDrawing(false);
    setStrokeCount(strokesRef.current.length);
    redrawCanvas();
    emitChange();
  };

  const handleUndo = () => {
    if (disabled || strokesRef.current.length === 0) return;
    strokesRef.current = strokesRef.current.slice(0, -1);
    setStrokeCount(strokesRef.current.length);
    redrawCanvas();
    emitChange();
  };

  const handleClear = () => {
    if (disabled) return;
    strokesRef.current = [];
    activeStrokeRef.current = null;
    setIsDrawing(false);
    setStrokeCount(0);
    redrawCanvas();
    onChangeRef.current(null);
  };

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[13px] font-semibold text-[#0B0B0D] flex items-center gap-2">
          <PenLine className="w-4 h-4 text-[#FF2FA8] shrink-0" />
          <span>Firma manuscrita en pantalla</span>
        </span>

        <div className="flex items-center gap-3">
          {/* Selector discreto de tinta */}
          <div
            role="group"
            aria-label="Color de tinta"
            className="inline-flex items-center gap-1 p-0.5 rounded-full bg-[#F5F5F7] border border-[#E8E8ED]"
          >
            {INK_OPTIONS.map((ink) => {
              const selected = inkColor === ink.hex;
              return (
                <button
                  key={ink.id}
                  type="button"
                  disabled={disabled}
                  title={ink.label}
                  aria-label={ink.label}
                  aria-pressed={selected}
                  onClick={() => setInkColor(ink.hex)}
                  className={`w-6 h-6 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
                    selected ? 'bg-white shadow-sm' : 'hover:bg-white/60'
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: ink.hex }}
                  />
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleUndo}
            disabled={disabled || strokeCount === 0}
            className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#6E6E73] hover:text-[#0B0B0D] disabled:opacity-40 cursor-pointer transition-colors whitespace-nowrap shrink-0"
          >
            <Undo2 className="w-3.5 h-3.5" />
            Deshacer
          </button>

          <button
            type="button"
            onClick={handleClear}
            disabled={disabled || strokeCount === 0}
            className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#6E6E73] hover:text-[#0B0B0D] disabled:opacity-40 cursor-pointer transition-colors whitespace-nowrap shrink-0"
          >
            <Eraser className="w-3.5 h-3.5" />
            Limpiar
          </button>
        </div>
      </div>

      <div
        className={`relative rounded-2xl border bg-white overflow-hidden transition-colors ${
          isDrawing
            ? 'border-[#0B0B0D]'
            : 'border-[#D4D4DB] hover:border-[#A1A1AA]'
        } ${disabled ? 'opacity-60' : ''}`}
      >
        <canvas
          ref={canvasRef}
          aria-label="Área interactiva para dibujar firma digital del contrato virtual"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
          className="w-full h-[184px] touch-none cursor-crosshair block select-none"
        />

        {strokeCount === 0 && !isDrawing && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-[#8E8E93]">
            <span className="text-[13px] font-medium">
              Traza tu firma aquí con mouse, trackpad o dedo
            </span>
          </div>
        )}

        {/* Línea guía de firma como documento físico */}
        <div className="pointer-events-none absolute bottom-3.5 left-5 right-5 flex flex-col gap-1">
          <div className="flex items-end gap-2">
            <span className="text-[12px] font-semibold text-[#A1A1AA] leading-none">
              ×
            </span>
            <div className="flex-1 border-b border-dashed border-[#D4D4DB]" />
          </div>
          {signerName?.trim() && (
            <span className="pl-4 text-[11px] text-[#6E6E73] truncate">
              {signerName.trim()}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between text-[12px] text-[#6E6E73]">
        <span>
          {strokeCount > 0
            ? 'Firma capturada en formato digital PNG'
            : 'Requerido para activar tu membresía SIP'}
        </span>
        {strokeCount > 0 && (
          <span className="font-mono tabular-nums">
            {strokeCount} {strokeCount === 1 ? 'trazo' : 'trazos'}
          </span>
        )}
      </div>
    </div>
  );
}
