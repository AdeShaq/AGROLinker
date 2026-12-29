'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Mark } from '@/components/logo';

/** Night over the field for a moment, then the story starts. Tap to skip. */
export default function Home() {
  const router = useRouter();
  useEffect(() => {
    router.prefetch('/onboarding');
    const t = setTimeout(() => router.replace('/onboarding'), 1500);
    return () => clearTimeout(t);
  }, [router]);

  return (
    <button onClick={() => router.replace('/onboarding')} className="relative grid min-h-dvh w-full place-items-center overflow-hidden bg-[#1d1f1c] text-white">
      <Image src="/land/before.webp" alt="" fill priority sizes="100vw" className="object-cover" />
      <span className="relative flex flex-col items-center">
        <Mark className="h-20 w-20 text-sun" />
        <span className="mt-4 text-[44px] font-bold leading-none tracking-[-0.03em]">AgroLinker</span>
      </span>
    </button>
  );
}
