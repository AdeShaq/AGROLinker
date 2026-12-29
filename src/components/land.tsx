'use client';

import type { CSSProperties, ReactNode } from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export type Pin = { id: string; title: string; line: string; state: 'open' | 'accepted' | 'completed' | 'flagged'; walker?: string; fresh?: boolean; onClick?: () => void };

// Where a pin's point rests, as a share of the land: [phone x, phone y, wide x, wide y].
const SPOTS = [
  [13, 47, 20, 36],
  [55, 38, 52, 33],
  [19, 77, 17, 74],
  [57, 68, 50, 72],
  [12, 30, 77, 66],
  [60, 54, 80, 27],
];

const LOOK = {
  open: 'bg-sun text-ink',
  accepted: 'bg-ink text-white',
  completed: 'bg-white text-ink',
  flagged: 'bg-soil text-white',
};

/** The farm from above. Jobs are pinned to it, and a job someone has taken gets a person walking its rows. */
export function Land({ pins = [], resting, className, children }: { pins?: Pin[]; resting?: boolean; className?: string; children?: ReactNode }) {
  return (
    <div className={cn('relative isolate overflow-hidden bg-[#6b3a22]', className)}>
      <picture>
        <source media="(min-width: 1024px)" srcSet="/land/home-wide.webp" />
        {/* A <picture> so phones never download the wide drawing. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/land/home.webp" alt="" fetchPriority="high" className={cn('absolute inset-0 h-full w-full object-cover transition-[filter] duration-500', resting && 'brightness-[.42] saturate-[.6]')} />
      </picture>
      <div className="absolute inset-x-0 top-0 h-52 bg-gradient-to-b from-[#0c140b]/85 via-[#0c140b]/45 to-transparent" />
      {pins.slice(0, SPOTS.length).map((p, i) => {
        const [x, y, wx, wy] = SPOTS[i];
        const at = { '--x': `${x}%`, '--y': `${y}%`, '--wx': `${wx}%`, '--wy': `${wy}%` } as CSSProperties;
        return (
          <div key={p.id} style={at} className={cn('absolute left-[--x] top-[--y] lg:left-[--wx] lg:top-[--wy]', i > 3 && 'hidden lg:block')}>
            {p.walker && (
              <div className="walker-path pointer-events-none absolute left-5 top-2" style={{ '--dx': i % 2 ? '84px' : '16px', '--dy': i % 2 ? '12px' : '58px', '--walk': `${34 + i * 5}s` } as CSSProperties}>
                <div className="walker w-[150px] lg:w-[172px]" style={{ backgroundImage: `url("${p.walker}")` }} />
              </div>
            )}
            <button
              onClick={p.onClick}
              className={cn('absolute bottom-0 left-0 -ml-6 max-w-[210px] rounded-2xl px-3.5 pb-2.5 pt-2 text-left shadow-[0_12px_20px_-8px_rgba(26,12,4,.75)] transition-transform duration-150 hover:-translate-y-0.5 active:scale-95', LOOK[p.state], p.fresh && 'animate-pin-drop')}
              style={p.fresh ? { animationDelay: '.35s' } : undefined}
            >
              <span className="block truncate text-[15px] font-bold leading-tight">{p.title}</span>
              <span className="mt-0.5 flex items-center gap-1 whitespace-nowrap text-[13px] leading-tight">
                {p.state === 'completed' && <Check className="h-3.5 w-3.5 text-leaf" strokeWidth={3} />}
                {p.line}
              </span>
              <span className={cn('absolute -bottom-1.5 left-5 h-3.5 w-3.5 rotate-45 rounded-[3px]', LOOK[p.state])} />
            </button>
          </div>
        );
      })}
      {children}
    </div>
  );
}
