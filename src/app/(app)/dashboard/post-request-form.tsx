'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useActionState, useEffect, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Minus, Plus } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { createHelpRequest, type FormState } from '@/app/actions';
import { Segments } from '@/components/app-shell';
import Counter from '@/components/reactbits/Counter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useRequest } from '@/context/RequestContext';
import { useUser } from '@/context/UserContext';
import { useToast } from '@/hooks/use-toast';
import { TASKS, naira } from '@/lib/jobs';
import type { RewardType, Skill } from '@/lib/types';
import { cn } from '@/lib/utils';

const KINDS: Skill[] = ['Transport', 'Labor', 'Harvesting', 'Planting', 'Repairs', 'Rentals'];
const TAGS = ['Urgent', 'High Paying', 'Wages'];
const TAG_LABEL: Record<string, string> = { Urgent: 'Urgent', 'High Paying': 'Pays well', Wages: 'Daily wage' };
const QUICK = [2000, 5000, 8000, 15000];
const EXAMPLE: Partial<Record<Skill, string>> = {
  Transport: 'Carry 10 bags of maize from my farm to Oja-Oba market',
  Labor: 'Two people to weed one acre of cassava',
  Harvesting: 'Three people to bring in maize before the rain',
  Planting: 'Set yam seedlings on ridges that are ready',
  Repairs: 'My water pump won’t start',
  Rentals: 'A tractor for half a day to open new ridges',
};

function Submit() {
  const { pending } = useFormStatus();
  return <Button type="submit" size="lg" disabled={pending} className="w-full">{pending ? 'Pinning it to your land' : 'Pin it to my land'}</Button>;
}

export default function PostRequestForm() {
  const { toast } = useToast();
  const { addRequest } = useRequest();
  const { currentUser } = useUser();
  const router = useRouter();
  const [state, dispatch] = useActionState(createHelpRequest, { message: null, type: 'error', errors: {} } as FormState);
  const [kind, setKind] = useState<Skill>('Transport');
  const [pay, setPay] = useState(5000);
  const [reward, setReward] = useState<RewardType>('Mobile Money');
  const [tags, setTags] = useState<string[]>([]);
  const [text, setText] = useState('');

  useEffect(() => {
    if (state.request) {
      // The job is made even when helper suggestions fail, so it always reaches the land.
      addRequest({ ...state.request, farmerId: currentUser?.id ?? state.request.farmerId });
      sessionStorage.setItem('agrolinker_fresh_pin', state.request.id);
      toast({ title: 'It’s on your land', description: 'Helpers nearby can see it now.' });
      router.push('/dashboard');
    }
    // Runs once per answer from the server.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const bump = (d: number) => setPay(p => Math.min(500000, Math.max(500, p + d)));

  return (
    <form action={dispatch} className="min-h-dvh bg-white lg:grid lg:grid-cols-[1fr_560px]">
      <input type="hidden" name="taskType" value={kind} />
      <input type="hidden" name="rewardType" value={reward} />
      {tags.map(t => <input key={t} type="hidden" name="tags" value={t} />)}

      {/* The plot changes with the work, and the pin fills in as you type. */}
      <div className="relative h-[270px] overflow-hidden bg-soil lg:sticky lg:top-0 lg:h-dvh">
        <AnimatePresence initial={false}>
          <motion.div key={kind} className="absolute inset-0" initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}>
            <Image src={TASKS[kind].image} alt="" fill priority sizes="(min-width:1024px) 60vw, 100vw" className="object-cover" />
          </motion.div>
        </AnimatePresence>
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#0c140b]/80 to-transparent" />
        <header className="on-land absolute inset-x-0 top-0 flex items-center gap-2 p-4 pt-[max(1rem,env(safe-area-inset-top))] text-white lg:p-8">
          <Link href="/dashboard" aria-label="Back to the farm" className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-ink transition-transform active:scale-90"><ArrowLeft className="h-6 w-6" /></Link>
          <h1 className="ml-1 text-[28px] font-bold lg:text-[40px]">Post a job</h1>
        </header>
        <div aria-hidden className="absolute bottom-16 left-1/2 max-w-[78%] -translate-x-1/2 rounded-2xl bg-sun px-4 pb-3 pt-2.5 shadow-[0_12px_20px_-8px_rgba(26,12,4,.75)] lg:bottom-auto lg:top-1/2">
          <p className="max-w-[260px] truncate font-bold">{text || TASKS[kind].label}</p>
          <p className="text-[15px]">{naira(pay)}, nobody yet</p>
          <span className="absolute -bottom-1.5 left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 rounded-[3px] bg-sun" />
        </div>
      </div>

      <div className="relative -mt-7 rounded-t-[28px] bg-white px-5 pb-32 pt-6 lg:mt-0 lg:rounded-none lg:px-10 lg:pb-10 lg:pt-10">
        <fieldset>
          <legend className="text-[21px] font-bold">What needs doing?</legend>
          <div className="mt-3 grid grid-cols-3 gap-2.5">
            {KINDS.map(k => (
              <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className="group text-left">
                <span className={cn('relative block aspect-[4/3] overflow-hidden rounded-[18px] outline outline-0 outline-offset-2 outline-leaf transition-[outline-width,transform] duration-150 group-active:scale-95', kind === k && 'outline-[3px]')}>
                  <Image src={TASKS[k].image} alt="" fill sizes="180px" className="object-cover" />
                </span>
                <span className={cn('mt-1.5 block text-[15px]', kind === k ? 'font-bold text-leaf' : 'font-medium')}>{TASKS[k].label}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <div className="mt-7">
          <label htmlFor="description" className="text-[21px] font-bold">Say it in a line</label>
          <Textarea id="description" name="description" required minLength={10} value={text} onChange={e => setText(e.target.value)} placeholder={EXAMPLE[kind]} aria-describedby="description-error" className="mt-3" />
          {state.errors?.description && <p id="description-error" className="mt-1.5 text-[15px] font-medium text-destructive">Use at least 10 letters, so helpers know what to bring.</p>}
        </div>

        <div className="mt-7">
          <label htmlFor="lga" className="text-[21px] font-bold">Where?</label>
          <Input id="lga" name="lga" required defaultValue={currentUser?.lga} placeholder="Your LGA, like Ilorin West" autoComplete="address-level2" className="mt-3" />
          {state.errors?.lga && <p className="mt-1.5 text-[15px] font-medium text-destructive">Add your LGA.</p>}
        </div>

        <div className="mt-7">
          <p id="pay-label" className="text-[21px] font-bold">What will you pay?</p>
          <div className="mt-2 flex items-center justify-between gap-3">
            <button type="button" aria-label="500 naira less" onClick={() => bump(-500)} className="grid h-14 w-14 shrink-0 place-items-center rounded-[18px] bg-husk transition-[background-color,transform] hover:bg-leaf-soft active:scale-90"><Minus className="h-6 w-6" /></button>
            <div className="relative" aria-hidden><Counter value={pay} prefix="₦" fontSize={50} fontWeight={700} textColor="#142016" gap={0} padding={2} intro={false} locale="en-NG" /></div>
            <button type="button" aria-label="500 naira more" onClick={() => bump(500)} className="grid h-14 w-14 shrink-0 place-items-center rounded-[18px] bg-husk transition-[background-color,transform] hover:bg-leaf-soft active:scale-90"><Plus className="h-6 w-6" /></button>
          </div>
          <input type="hidden" name="budget" value={pay} />
          <div className="mt-3 grid grid-cols-4 gap-2">
            {QUICK.map(q => <button key={q} type="button" onClick={() => setPay(q)} aria-pressed={pay === q} className={cn('h-11 rounded-[14px] text-[15px] font-semibold transition-[background-color,color,transform] active:scale-95', pay === q ? 'bg-leaf text-white' : 'bg-husk hover:bg-leaf-soft')}>{naira(q)}</button>)}
          </div>
          <p className="sr-only" role="status">{naira(pay)}</p>
        </div>

        <div className="mt-7">
          <p className="mb-3 text-[21px] font-bold">How will they get it?</p>
          <Segments id="reward" label="How will they get it?" value={reward} onChange={setReward} options={[{ value: 'Mobile Money', label: 'Mobile money' }, { value: 'Airtime', label: 'Airtime' }]} />
        </div>

        <div className="mt-7">
          <p className="mb-3 text-[21px] font-bold">Anything to flag? <span className="text-base font-normal text-ink-soft">If you like</span></p>
          <div className="flex flex-wrap gap-2">
            {TAGS.map(t => {
              const on = tags.includes(t);
              return <button key={t} type="button" aria-pressed={on} onClick={() => setTags(on ? tags.filter(x => x !== t) : [...tags, t])} className={cn('h-11 rounded-[14px] px-4 text-base font-semibold transition-[background-color,color,transform] active:scale-95', on ? 'bg-leaf text-white' : 'bg-husk hover:bg-leaf-soft')}>{TAG_LABEL[t]}</button>;
            })}
          </div>
        </div>

        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-ink/10 bg-white px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 lg:static lg:mt-9 lg:border-0 lg:p-0"><Submit /></div>
      </div>
    </form>
  );
}
