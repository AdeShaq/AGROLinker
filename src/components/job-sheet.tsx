'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Check, MapPin } from 'lucide-react';
import { useEffect, useState } from 'react';
import { SheetPanel } from './sheet-panel';
import { Person, Rating } from './person';
import { Button } from './ui/button';
import SlideCommit from './reactbits/SlideCommit';
import { useUser } from '@/context/UserContext';
import { useRequest } from '@/context/RequestContext';
import { ago, firstName, jobTitle, naira, payLabel, skillList, taskOf } from '@/lib/jobs';
import type { HelpRequest, User } from '@/lib/types';
import { cn } from '@/lib/utils';

/** One job: the plot, the pay, and the one thing you can do about it. */
export function JobSheet({ job, onClose }: { job: HelpRequest | null; onClose: () => void }) {
  const { users, currentUser } = useUser();
  const { updateRequest } = useRequest();
  const router = useRouter();
  const [shown, setShown] = useState(job);
  const [width, setWidth] = useState(350);
  useEffect(() => { if (job) setShown(job); }, [job]);
  useEffect(() => {
    const fit = () => setWidth(Math.min(window.innerWidth, 460) - 40);
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);
  if (!shown || !currentUser) return null;

  const farmer = users.find(u => u.id === shown.farmerId);
  const helper = users.find(u => u.id === shown.assignedHelperId);
  const own = farmer?.id === currentUser.id;
  const canTake = currentUser.role === 'helper' && shown.status === 'open';
  const other = own ? helper : farmer;
  const steps = [
    { label: 'Posted', note: ago(shown.createdAt), done: true },
    { label: helper ? `${helper.id === currentUser.id ? 'You' : firstName(helper)} took it` : 'Waiting for someone', note: helper ? '' : 'Helpers nearby can see it', done: !!helper },
    { label: 'Work done', note: shown.status === 'completed' ? `Paid ${payLabel(shown)}` : '', done: shown.status === 'completed' },
  ];

  return (
    <SheetPanel
      open={!!job}
      onClose={onClose}
      title={jobTitle(shown)}
      hideTitle
      media={<div className="relative h-52 shrink-0 bg-soil lg:h-60"><Image src={taskOf(shown.taskType).image} alt="" fill sizes="(min-width:1024px) 460px, 100vw" className="object-cover" /></div>}
    >
      <p className="text-2xl font-bold leading-tight">{jobTitle(shown)}</p>
      <p className="mt-0.5 flex items-center gap-1 text-[15px] text-ink-soft"><MapPin className="h-4 w-4" /> {shown.lga}</p>
      <p className="mt-4 text-[52px] font-bold leading-none tracking-[-0.04em]">{naira(shown.budget)}</p>
      <p className="mt-2 text-ink-soft">Paid {payLabel(shown)} when {own ? 'you mark' : `${firstName(farmer)} marks`} it done</p>
      <p className="mt-5 text-[17px] leading-relaxed">{shown.description}</p>

      {farmer && !own && (
        <div className="mt-5 flex items-center gap-3 rounded-[20px] bg-husk p-3">
          <Person name={farmer.name} avatar={farmer.avatar} />
          <div className="min-w-0 flex-1"><p className="truncate font-semibold">{farmer.name}</p><p className="text-[15px] text-ink-soft">Posted {ago(shown.createdAt)}</p></div>
          <Rating value={farmer.rating} />
        </div>
      )}

      {(own || !canTake) && (
        <ol className="mt-6">
          {steps.map((s, i) => (
            <li key={s.label} className="relative flex gap-3 pb-5 last:pb-0">
              {i < 2 && <span className={cn('absolute left-[13px] top-7 h-[calc(100%-28px)] w-0.5', steps[i + 1].done ? 'bg-leaf' : 'bg-ink/15')} />}
              <span className={cn('grid h-7 w-7 shrink-0 place-items-center rounded-full', s.done ? 'bg-leaf text-white' : 'border-2 border-ink/20')}>{s.done && <Check className="h-4 w-4" strokeWidth={3} />}</span>
              <span className={cn('pt-0.5', !s.done && 'text-ink-soft')}><b className="font-semibold">{s.label}</b>{s.note && <span className="text-ink-soft">, {s.note.toLowerCase()}</span>}</span>
            </li>
          ))}
        </ol>
      )}

      <div className="mt-6 grid gap-3">
        {canTake ? (
          <SlideCommit
            key={shown.id}
            label="Slide to take this job"
            doneLabel="It's yours"
            trackColor="#0C5A2C"
            handleColor="#FFD23C"
            successColor="#0C5A2C"
            width={width}
            height={64}
            radius={20}
            onConfirm={() => new Promise(r => setTimeout(r, 450))}
            onDone={() => { updateRequest(shown.id, { status: 'accepted', assignedHelperId: currentUser.id }); setTimeout(() => { onClose(); window.scrollTo({ top: 0, behavior: 'smooth' }); }, 900); }}
          />
        ) : other ? (
          <Button size="lg" onClick={() => router.push(`/chat/${other.id}`)}>Message {firstName(other)}</Button>
        ) : (
          <Button size="lg" variant="secondary" onClick={onClose}>Back to the farm</Button>
        )}
      </div>
    </SheetPanel>
  );
}

export function HelperSheet({ helper, onClose }: { helper: User | null; onClose: () => void }) {
  const router = useRouter();
  const [shown, setShown] = useState(helper);
  useEffect(() => { if (helper) setShown(helper); }, [helper]);
  if (!shown) return null;
  return (
    <SheetPanel open={!!helper} onClose={onClose} title={shown.name} hideTitle>
      <div className="flex items-center gap-4 pr-12">
        <Person name={shown.name} avatar={shown.avatar} className="h-[72px] w-[72px] rounded-[22px] text-2xl" />
        <div><p className="text-2xl font-bold leading-tight">{shown.name}</p><p className="mt-1 text-ink-soft">{shown.lga}</p></div>
      </div>
      <dl className="mt-6 divide-y divide-ink/10 text-[17px]">
        <div className="flex justify-between py-3.5"><dt className="text-ink-soft">Rating</dt><dd><Rating value={shown.rating} /></dd></div>
        {shown.role === 'helper' && <>
          <div className="flex justify-between gap-6 py-3.5"><dt className="text-ink-soft">Good at</dt><dd className="text-right font-semibold">{skillList(shown)}</dd></div>
          <div className="flex justify-between py-3.5"><dt className="text-ink-soft">Today</dt><dd className="font-semibold">{shown.isAvailable ? 'Free to work' : 'Not free'}</dd></div>
        </>}
      </dl>
      <Button size="lg" className="mt-5 w-full" onClick={() => router.push(`/chat/${shown.id}`)}>{shown.role === 'helper' ? `Ask ${firstName(shown)} to come` : `Message ${firstName(shown)}`}</Button>
    </SheetPanel>
  );
}
