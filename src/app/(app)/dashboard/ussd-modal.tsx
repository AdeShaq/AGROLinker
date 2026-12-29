'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const CODE = '*384*0519#';

/** The no-data way in. It used to be a pop-up on every visit; now it waits at the end of the page. */
export default function UssdCard() {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CODE);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast({ title: 'Couldn’t copy it', description: `Dial ${CODE} yourself.` });
    }
  };

  return (
    <section className="mt-8 rounded-[22px] bg-ink p-5 text-white">
      <h2 className="text-lg font-bold">No data on your phone?</h2>
      <p className="mt-1 text-[15px] text-white/80">Soon you’ll dial this for the same jobs.</p>
      <button onClick={copy} className="mt-3 flex w-full items-center justify-between rounded-2xl bg-white/10 py-3 pl-4 pr-3 text-left transition-[background-color,transform] hover:bg-white/15 active:scale-[.98]">
        <span className="text-[26px] font-bold tracking-wide text-sun">{CODE}</span>
        <span className="flex h-9 items-center gap-1.5 px-2 text-[15px] font-semibold">{copied ? <><Check className="h-[18px] w-[18px]" /> Copied</> : <><Copy className="h-[18px] w-[18px]" /> Copy</>}</span>
      </button>
    </section>
  );
}
