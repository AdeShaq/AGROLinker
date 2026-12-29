'use client';

import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { Page } from '@/components/app-shell';
import { HelperSheet, JobSheet } from '@/components/job-sheet';
import { HelperRow, JobRow } from '@/components/rows';
import { useRequest } from '@/context/RequestContext';
import { useUser } from '@/context/UserContext';
import { jobTitle, taskOf } from '@/lib/jobs';
import type { User } from '@/lib/types';
import { cn } from '@/lib/utils';

const FILTERS = ['All', 'Jobs', 'Helpers', 'Farmers', 'Near me'] as const;
const TRY = ['cassava', 'tractor', 'transport', 'Ilorin West'];

export default function SearchPage() {
  const { users, currentUser } = useUser();
  const { requests } = useRequest();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const [term, setTerm] = useState('');
  const [jobId, setJobId] = useState<string | null>(null);
  const [person, setPerson] = useState<User | null>(null);

  const { jobs, people } = useMemo(() => {
    const q = term.trim().toLowerCase();
    const hit = (...t: (string | undefined)[]) => t.some(x => x?.toLowerCase().includes(q));
    const near = (lga: string) => filter !== 'Near me' || lga === currentUser?.lga;
    return {
      jobs: requests.filter(r => r.status === 'open' && !['Helpers', 'Farmers'].includes(filter) && near(r.lga) && hit(jobTitle(r), r.description, r.lga, taskOf(r.taskType).label)),
      people: users.filter(u => u.name && u.role !== 'admin' && u.id !== currentUser?.id && filter !== 'Jobs' && (filter !== 'Helpers' || u.role === 'helper') && (filter !== 'Farmers' || u.role === 'farmer') && near(u.lga) && hit(u.name, u.lga, ...(u.skills ?? []))),
    };
  }, [term, filter, users, requests, currentUser]);

  return (
    <Page title="Find" tab="Find" wide>
      <div className="sticky top-[72px] z-10 -mx-4 bg-husk px-4 pb-3 lg:top-[96px] lg:-mx-8 lg:px-8">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-soft" />
          <input value={term} onChange={e => setTerm(e.target.value)} type="search" enterKeyHint="search" aria-label="Search jobs, helpers and farmers" placeholder="A crop, a skill, a name, a place" className="h-14 w-full rounded-[18px] border border-ink/10 bg-white pl-12 pr-12 text-[17px] transition-[border-color,box-shadow] placeholder:text-ink-soft focus:border-leaf focus:outline-none focus:ring-4 focus:ring-leaf/15 [&::-webkit-search-cancel-button]:hidden" />
          {term && <button onClick={() => setTerm('')} aria-label="Clear search" className="absolute right-1.5 top-1.5 grid h-11 w-11 place-items-center rounded-[14px] text-ink-soft hover:bg-husk active:scale-90"><X className="h-5 w-5" /></button>}
        </div>
        <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:px-0">
          {FILTERS.map(f => <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)} className={cn('h-11 shrink-0 rounded-[14px] px-4 text-base font-semibold transition-[background-color,color,transform] active:scale-95', filter === f ? 'bg-leaf text-white' : 'bg-white hover:bg-leaf-soft')}>{f}</button>)}
        </div>
      </div>

      <p role="status" className="sr-only">{jobs.length} jobs and {people.length} people</p>
      <div className={cn('grid gap-4 lg:gap-6', jobs.length > 0 && people.length > 0 && 'lg:grid-cols-2')}>
        {jobs.length > 0 && (
          <section className="self-start rounded-[24px] bg-white px-4 pt-4">
            <h2 className="text-[21px] font-bold">Jobs <span className="font-normal text-ink-soft">{jobs.length}</span></h2>
            <ul className="divide-y divide-ink/10">{jobs.map(r => <JobRow key={r.id} job={r} onOpen={() => setJobId(r.id)} />)}</ul>
          </section>
        )}
        {people.length > 0 && (
          <section className="self-start rounded-[24px] bg-white px-4 pt-4">
            <h2 className="text-[21px] font-bold">People <span className="font-normal text-ink-soft">{people.length}</span></h2>
            <ul className="divide-y divide-ink/10">{people.map(u => <HelperRow key={u.id} helper={u} onOpen={() => setPerson(u)} />)}</ul>
          </section>
        )}
      </div>
      {!jobs.length && !people.length && (
        <div className="rounded-[24px] bg-white p-6">
          <h2 className="text-[21px] font-bold">Nothing for “{term || filter}” yet</h2>
          <p className="mt-1 text-ink-soft">Try a crop, a skill or an LGA.</p>
          <div className="mt-4 flex flex-wrap gap-2">{TRY.map(t => <button key={t} onClick={() => { setTerm(t); setFilter('All'); }} className="h-11 rounded-[14px] bg-leaf-soft px-4 font-semibold text-leaf active:scale-95">{t}</button>)}</div>
        </div>
      )}
      <JobSheet job={requests.find(r => r.id === jobId) ?? null} onClose={() => setJobId(null)} />
      <HelperSheet helper={person} onClose={() => setPerson(null)} />
    </Page>
  );
}
