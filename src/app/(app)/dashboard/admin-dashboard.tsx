'use client';

import { useUser } from '@/context/UserContext';
import { useRequest } from '@/context/RequestContext';
import { firstName, jobTitle, naira } from '@/lib/jobs';
import type { RequestStatus } from '@/lib/types';
import { cn } from '@/lib/utils';

const LABEL: Record<RequestStatus, string> = { open: 'Open', accepted: 'Taken', completed: 'Done', flagged: 'Checking' };
const TONE: Record<RequestStatus, string> = { open: 'bg-sun', accepted: 'bg-ink', completed: 'bg-leaf', flagged: 'bg-soil' };

export default function AdminDashboard({ onOpenJob }: { onOpenJob: (id: string) => void }) {
  const { users } = useUser();
  const { requests } = useRequest();
  const who = (id?: string) => users.find(u => u.id === id);
  const tally = (['open', 'accepted', 'completed'] as const).map(s => ({ s, n: requests.filter(r => r.status === s).length }));

  return (
    <>
      <h2 className="text-[21px] font-bold">All requests</h2>
      <dl className="mt-3 flex gap-8">
        {tally.map(({ s, n }) => (
          <div key={s} className="flex flex-col-reverse"><dt className="flex items-center gap-1.5 text-[15px] text-ink-soft"><i className={cn('h-2.5 w-2.5 rounded-full', TONE[s])} />{LABEL[s]}</dt><dd className="text-[34px] font-bold leading-none">{n}</dd></div>
        ))}
      </dl>
      <ul className="mt-4 divide-y divide-ink/10">
        {requests.map(r => (
          <li key={r.id} className="relative py-3.5">
            <div className="flex items-baseline justify-between gap-3">
              <button onClick={() => onOpenJob(r.id)} className="text-left text-[17px] font-semibold after:absolute after:inset-0">{jobTitle(r)}</button>
              <span className="font-bold">{naira(r.budget)}</span>
            </div>
            <p className="mt-0.5 flex items-center gap-1.5 text-[15px] text-ink-soft"><i className={cn('h-2.5 w-2.5 rounded-full', TONE[r.status])} />{LABEL[r.status]}. {firstName(who(r.farmerId))}{r.assignedHelperId ? ` and ${firstName(who(r.assignedHelperId))}` : ''}</p>
            {r.aiSuggestion && <p className="mt-1 text-[15px]">Suggested: {r.aiSuggestion.suggestedHelperIds.map(id => firstName(who(id))).join(', ')}. {r.aiSuggestion.reasoning}</p>}
          </li>
        ))}
      </ul>
    </>
  );
}
