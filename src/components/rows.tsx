'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Person, Rating } from './person';
import { firstName, jobTitle, naira, skillList, taskOf } from '@/lib/jobs';
import { useUser } from '@/context/UserContext';
import type { HelpRequest, User } from '@/lib/types';

/** The whole row opens the person; the button goes straight to a chat. */
export function HelperRow({ helper, onOpen }: { helper: User; onOpen: () => void }) {
  return (
    <li className="relative flex items-center gap-3 py-3.5">
      <Person name={helper.name} avatar={helper.avatar} />
      <div className="min-w-0 flex-1">
        <button onClick={onOpen} className="block max-w-full truncate text-left text-[17px] font-semibold after:absolute after:inset-0">{helper.name}</button>
        <p className="flex items-center gap-2 truncate text-[15px] text-ink-soft"><Rating value={helper.rating} className="text-ink" /> <span className="truncate">{helper.role === 'farmer' ? `Farmer, ${helper.lga}` : skillList(helper)}</span></p>
      </div>
      <Link href={`/chat/${helper.id}`} aria-label={`Ask ${helper.name}`} className="relative inline-flex h-11 items-center rounded-[14px] bg-leaf-soft px-[18px] text-base font-semibold text-leaf transition-[background-color,transform] hover:bg-[#D6E6D0] active:scale-95">Ask</Link>
    </li>
  );
}

export function JobRow({ job, onOpen }: { job: HelpRequest; onOpen: () => void }) {
  const { users } = useUser();
  const farmer = users.find(u => u.id === job.farmerId);
  return (
    <li className="relative flex items-center gap-3.5 py-3.5">
      <Image src={taskOf(job.taskType).image} alt="" width={72} height={72} className="h-[68px] w-[68px] rounded-[18px] object-cover" />
      <div className="min-w-0 flex-1">
        <button onClick={onOpen} className="block max-w-full truncate text-left text-[17px] font-semibold after:absolute after:inset-0">{jobTitle(job)}</button>
        <p className="truncate text-[15px] text-ink-soft">{firstName(farmer)}, {job.lga}</p>
        {job.tags?.includes('Urgent') && <p className="text-[15px] font-semibold text-soil">Urgent</p>}
      </div>
      <p className="text-[19px] font-bold tracking-[-0.02em]">{naira(job.budget)}</p>
    </li>
  );
}
