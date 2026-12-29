import Image from 'next/image';
import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

const TONES = ['#A8431F', '#23539C', '#5F6E1C', '#7A3B69', '#0F6B66', '#8A5A00'];

/** A person's photo, or their initials on a colour that stays theirs. */
export function Person({ name, avatar, className }: { name: string; avatar?: string; className?: string }) {
  const photo = avatar && !avatar.includes('placehold');
  const tone = TONES[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % TONES.length];
  const initials = name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase() || '?';
  return (
    <span className={cn('relative grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-[15px] text-[17px] font-bold text-white', className)} style={{ background: tone }}>
      {photo ? <Image src={avatar} alt="" fill sizes="96px" className="object-cover" unoptimized /> : <span aria-hidden>{initials}</span>}
    </span>
  );
}

export function Rating({ value, className }: { value?: number; className?: string }) {
  if (!value) return <span className={cn('text-ink-soft', className)}>New here</span>;
  return (
    <span className={cn('inline-flex items-center gap-1 font-semibold', className)}>
      <Star className="h-[1em] w-[1em] fill-sun text-sun-deep" strokeWidth={1.6} aria-hidden />
      {value.toFixed(1)}<span className="sr-only"> out of 5</span>
    </span>
  );
}
