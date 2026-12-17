import { useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { ArrowRight, ChevronRight, Timer } from 'lucide-react';

const BG = 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260704_143500_a76b8e64-2c69-4683-80e7-2bb060a921d6.png&w=1280&q=85';

const OPTIONS = [
  { id: 1, label: 'Sleep quality' },
  { id: 2, label: 'Stress' },
  { id: 3, label: 'Weight' },
  { id: 4, label: 'Skin' },
];
const CARD_DELAYS = [0.4, 0.48, 0.56, 0.64];

const delay = (s: number) => ({ animationDelay: `${s}s` });

function SlideToConfirm() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [x, setX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const startRef = useRef({ px: 0, x: 0 });
  const THUMB = 44, PAD = 6;
  const maxX = () => (trackRef.current?.clientWidth ?? 0) - THUMB - PAD * 2;

  const down = (e: PointerEvent<HTMLDivElement>) => {
    (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
    startRef.current = { px: e.clientX, x };
    setDragging(true);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setX(Math.min(Math.max(0, startRef.current.x + e.clientX - startRef.current.px), maxX()));
  };
  const up = () => {
    if (!dragging) return;
    setDragging(false);
    const m = maxX();
    setX(x > m * 0.85 ? m : 0);
  };

  return (
    <div ref={trackRef} className="liquid-glass relative h-14 w-full rounded-full fade-up select-none" style={delay(0.85)}>
      <span className="absolute inset-0 flex items-center justify-center text-sm font-medium text-white/60 pointer-events-none">Done</span>
      <div className="absolute right-5 top-0 bottom-0 flex items-center pointer-events-none">
        <ChevronRight size={14} className="text-white/40" />
        <ChevronRight size={14} className="-ml-1.5 text-white/50" />
        <ChevronRight size={14} className="-ml-1.5 text-white/60" />
      </div>
      <div
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        className="absolute flex items-center justify-center rounded-full bg-white cursor-grab active:cursor-grabbing touch-none"
        style={{ width: THUMB, height: THUMB, left: PAD, top: PAD, transform: `translateX(${x}px)`, transition: dragging ? 'none' : 'transform 0.3s cubic-bezier(0.22,1,0.36,1)' }}
        role="slider" aria-label="Slide to confirm" aria-valuemin={0} aria-valuemax={100}
      >
        <ArrowRight size={20} className="text-gray-800" />
      </div>
    </div>
  );
}

export default function App() {
  const [selected, setSelected] = useState<number[]>([2, 4]);
  const toggle = (id: number) => setSelected(s => (s.includes(id) ? s.filter(i => i !== id) : [...s, id]));

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-10">
      <div
        className="relative overflow-hidden"
        style={{
          width: 375, height: 780, borderRadius: 52, background: '#8a9aaa',
          boxShadow: 'inset 0 0 0 2px rgba(255,255,255,0.08), 0 0 0 1px rgba(0,0,0,0.6), 0 0 0 10px #1a1a1e, 0 0 0 11px rgba(255,255,255,0.06), 0 0 60px rgba(0,0,0,0.5)',
        }}
      >
        <div className="absolute left-1/2 -translate-x-1/2 bg-black rounded-full" style={{ top: 12, width: 120, height: 32, zIndex: 50 }} />

        <div className="absolute inset-0" style={{ background: 'radial-gradient(circle at 30% 20%, #c9b87a 0%, #7f93a6 45%, #4d6275 100%)', transform: 'scale(1.1)' }} />
        <img src={BG} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ filter: 'blur(12px)', transform: 'scale(1.1)' }} />
        <div className="absolute inset-0" style={{ background: 'rgba(138,154,170,0.3)' }} />

        <div className="relative z-10 flex h-full flex-col" style={{ padding: '56px 24px 24px' }}>
          <div className="mb-10 fade-up" style={delay(0.1)}>
            <div className="liquid-glass inline-flex items-center gap-2 rounded-full" style={{ padding: '10px 12px' }}>
              <Timer size={12} className="text-white/80" />
              <span className="text-xs font-medium text-white/90">Vitaforge Daily</span>
            </div>
          </div>

          <div className="mb-8 fade-up" style={delay(0.25)}>
            <p className="text-sm text-white/60 mb-2">Choose all that apply</p>
            <h1 className="text-white font-normal leading-tight tracking-tight" style={{ fontSize: 28 }}>
              What aspects of your wellness would you like to boost?
            </h1>
          </div>

          <div className="grid grid-cols-2 gap-3 content-start flex-1">
            {OPTIONS.map((o, i) => {
              const on = selected.includes(o.id);
              return (
                <button
                  key={o.id} type="button" onClick={() => toggle(o.id)} aria-pressed={on}
                  className={`${on ? 'liquid-glass-selected' : 'liquid-glass'} fade-up flex flex-col justify-between text-left rounded-[32px] cursor-pointer`}
                  style={{ height: 100, padding: 16, ...delay(CARD_DELAYS[i]) }}
                >
                  <span className="text-[11px] font-medium text-white/50">{String(o.id).padStart(2, '0')}</span>
                  <span className="text-base font-medium text-white">{o.label}</span>
                </button>
              );
            })}
          </div>

          <div className="relative flex flex-col items-center my-6 fade-up" style={delay(0.7)}>
            <div className="absolute pointer-events-none" style={{ width: 220, height: 160, top: -40, background: 'radial-gradient(ellipse at center, rgba(220,200,80,0.5) 0%, rgba(180,160,40,0.2) 40%, transparent 70%)' }} />
            <button type="button" aria-label="Voice input" className="liquid-glass relative flex items-center justify-center rounded-full" style={{ width: 64, height: 64 }}>
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
                <line x1="4" y1="11" x2="4" y2="17" /><line x1="9" y1="7" x2="9" y2="21" /><line x1="14" y1="3" x2="14" y2="25" /><line x1="19" y1="8" x2="19" y2="20" /><line x1="24" y1="11" x2="24" y2="17" />
              </svg>
            </button>
            <span className="relative mt-2 text-xs text-white/70">voice</span>
          </div>

          <SlideToConfirm />
        </div>
      </div>
    </div>
  );
}
