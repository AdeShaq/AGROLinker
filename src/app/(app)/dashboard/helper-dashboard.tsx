'use client';

import type { User } from '@/lib/types';
import { useUser } from '@/context/UserContext';
import { useRequest } from '@/context/RequestContext';
import { JobRow } from '@/components/rows';
import SquishSwitch from '@/components/reactbits/SquishSwitch';

export default function HelperDashboard({ user, onOpenJob }: { user: User; onOpenJob: (id: string) => void }) {
  const { updateUser } = useUser();
  const { requests } = useRequest();
  const on = !!user.isAvailable;
  const open = requests.filter(r => r.status === 'open');
  const mine = requests.filter(r => r.assignedHelperId === user.id && r.status === 'accepted');

  return (
    <>
      <div className="flex items-center justify-between gap-4 rounded-[22px] bg-husk p-4">
        <div>
          <p className="text-[19px] font-bold">{on ? 'Free to work' : 'Not today'}</p>
          <p className="text-[15px] text-ink-soft">{on ? 'Farmers can see you and ask you' : 'You’re hidden from farmers'}</p>
        </div>
        <SquishSwitch checked={on} onChange={v => updateUser(user.id, { isAvailable: v })} ariaLabel="Free to work" trackColor="#C4CCC1" trackOnColor="#0C5A2C" thumbColor="#ffffff" thumbOnColor="#FFD23C" width={68} height={38} />
      </div>
      {mine.length > 0 && (
        <section className="mt-6">
          <h2 className="text-[21px] font-bold">You’re on these</h2>
          <ul className="divide-y divide-ink/10">{mine.map(r => <JobRow key={r.id} job={r} onOpen={() => onOpenJob(r.id)} />)}</ul>
        </section>
      )}
      <section className="mt-6">
        <h2 className="text-[21px] font-bold">Work you can take</h2>
        {on && open.length > 0 && <ul className="divide-y divide-ink/10">{open.map(r => <JobRow key={r.id} job={r} onOpen={() => onOpenJob(r.id)} />)}</ul>}
        {on && open.length === 0 && <p className="mt-2 text-ink-soft">Every job here has been taken. New ones appear on the map as farmers post them.</p>}
        {!on && <p className="mt-2 text-ink-soft">Switch on above to see today’s jobs.</p>}
      </section>
    </>
  );
}
