import { cn } from '@/lib/utils';

/** Four ridges bending round one plot. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" className={cn('h-8 w-8', className)} aria-hidden>
      <path d="M4 9c7-5 17-5 24 0" /><path d="M4 16c7-5 17-5 24 0" /><path d="M4 23c7-5 17-5 24 0" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2 text-xl font-bold tracking-[-0.02em]', className)}>
      <Mark className="h-7 w-7" /> AgroLinker
    </span>
  );
}
