import { useEffect, useRef, useState } from 'react';
import { Eraser, PenLine } from 'lucide-react';

import type { SignaturePoint } from '@/types/enterprise';

function inkColor(): string {
  if (typeof window === 'undefined') return '#080a0f';
  const raw = getComputedStyle(document.documentElement).getPropertyValue('--text-primary').trim();
  return raw || '#080a0f';
}

export function SignaturePad({
  onChange,
  height = 180,
}: {
  onChange: (points: SignaturePoint[]) => void;
  height?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const pointsRef = useRef<SignaturePoint[]>([]);
  const [hasInk, setHasInk] = useState(false);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = c.getBoundingClientRect();
    c.width = rect.width * dpr;
    c.height = rect.height * dpr;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.scale(dpr, dpr);
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = inkColor();
    }
  }, []);

  const pos = (e: React.PointerEvent): SignaturePoint => {
    const c = canvasRef.current!;
    const rect = c.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const down = (e: React.PointerEvent) => {
    e.preventDefault();
    drawing.current = true;
    (e.target as Element).setPointerCapture(e.pointerId);
    const ctx = canvasRef.current!.getContext('2d');
    if (ctx) {
      ctx.strokeStyle = inkColor();
      ctx.beginPath();
      const p = pos(e);
      ctx.moveTo(p.x, p.y);
    }
    pointsRef.current.push(pos(e));
  };

  const move = (e: React.PointerEvent) => {
    if (!drawing.current) return;
    const ctx = canvasRef.current!.getContext('2d');
    const p = pos(e);
    if (ctx) {
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }
    pointsRef.current.push(p);
    if (!hasInk) setHasInk(true);
    onChange(pointsRef.current.slice());
  };

  const up = () => {
    drawing.current = false;
  };

  const clear = () => {
    const c = canvasRef.current;
    const ctx = c?.getContext('2d');
    if (c && ctx) ctx.clearRect(0, 0, c.width, c.height);
    pointsRef.current = [];
    setHasInk(false);
    onChange([]);
  };

  return (
    <div>
      <div
        className="sig-pad relative w-full overflow-hidden rounded-[var(--r-md)] border border-dashed border-[var(--border-strong)] bg-[var(--bg-secondary)]"
        style={{ height }}
      >
        <canvas
          ref={canvasRef}
          className="h-full w-full touch-none"
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerLeave={up}
        />
        {!hasInk && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1 text-[var(--text-muted)]">
            <PenLine className="h-5 w-5" />
            <span className="text-xs">Sign above with your finger or stylus</span>
          </div>
        )}
      </div>
      <div className="mt-2 flex items-center justify-between">
        <span className="text-xs text-[var(--text-muted)]">{hasInk ? 'Signature captured' : 'No signature yet'}</span>
        <button
          type="button"
          onClick={clear}
          disabled={!hasInk}
          className="inline-flex items-center gap-1.5 rounded-[var(--r-sm)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)] transition hover:bg-[var(--bg-secondary)] disabled:opacity-40"
        >
          <Eraser className="h-3.5 w-3.5" /> Clear
        </button>
      </div>
    </div>
  );
}
