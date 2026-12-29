'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/logo';
import { useUser } from '@/context/UserContext';
import { cn } from '@/lib/utils';

// One field, one morning: nobody, then one person, then everyone.
const SCENES = [
  { time: '5:40 am', image: '/land/before.webp', title: 'The weeds are up. The hands aren’t.', text: 'Farm work turns up suddenly, and finding someone for a day means calling everyone you know.' },
  { time: '6:15 am', image: '/land/first.webp', title: 'Say what you need, and what you’ll pay.', text: 'Your job goes on the map for helpers near you. The first to slide across takes it.' },
  { time: '7:00 am', image: '/land/morning.webp', title: 'They’re already on your rows.', text: 'You see who took it and message them, then pay by mobile money or airtime when it’s done.' },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const { explore } = useUser();
  const [i, setI] = useState(0);
  const last = i === SCENES.length - 1;
  const go = useCallback((d: number) => setI(n => Math.min(SCENES.length - 1, Math.max(0, n + d))), []);

  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [go]);

  const look = () => { explore('user-1'); router.push('/dashboard'); };

  return (
    <motion.main className="relative flex min-h-dvh touch-pan-y flex-col overflow-hidden bg-[#1d1f1c] text-white" onPanEnd={(_, p) => Math.abs(p.offset.x) > 60 && go(p.offset.x < 0 ? 1 : -1)}>
      {SCENES.map((s, n) => (
        <motion.div key={s.image} className="absolute inset-0" initial={false} animate={{ opacity: n <= i ? 1 : 0 }} transition={{ duration: 0.9, ease: 'easeInOut' }}>
          <Image src={s.image} alt="" fill priority={n < 2} sizes="100vw" className="object-cover object-top" />
        </motion.div>
      ))}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0c140b]/70 via-[#0c140b]/20 via-30% to-[#0c140b]" />

      <header className="relative flex items-center justify-between p-5 pt-[max(1.25rem,env(safe-area-inset-top))] lg:p-8">
        <Logo />
        <button onClick={() => router.push('/login')} className="h-11 rounded-[14px] px-3 font-semibold hover:bg-white/10">Sign in</button>
      </header>

      <div className="relative mt-auto w-full max-w-xl px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] lg:p-14">
        <div aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={i} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}>
              <p className="text-lg font-semibold text-sun">{SCENES[i].time}</p>
              <h1 className="mt-2 text-[42px] font-bold leading-[1.02] tracking-[-0.03em] lg:text-[60px]">{SCENES[i].title}</h1>
              <p className="mt-3 min-h-[84px] max-w-md text-lg leading-snug text-white/90">{SCENES[i].text}</p>
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="mt-5 flex gap-2" role="group" aria-label="Story steps">
          {SCENES.map((s, n) => (
            <button key={s.time} onClick={() => setI(n)} aria-label={`Step ${n + 1} of ${SCENES.length}`} aria-current={n === i} className="h-8 flex-1"><span className={cn('block h-1.5 rounded-full transition-colors duration-300', n <= i ? 'bg-sun' : 'bg-white/30')} /></button>
          ))}
        </div>
        <div className="mt-2 grid gap-2.5">
          <Button size="lg" onClick={() => (last ? router.push('/login?new=1') : go(1))} className="bg-sun text-ink hover:bg-[#FFDD66]">{last ? 'Create an account' : 'Next'}</Button>
          <Button size="lg" onClick={look} className="bg-white/15 hover:bg-white/25">Look around first</Button>
        </div>
      </div>
    </motion.main>
  );
}
