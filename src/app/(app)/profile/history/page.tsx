'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Page } from '@/components/app-shell';
import { JobSheet } from '@/components/job-sheet';
import { JobRow } from '@/components/rows';
import { useRequest } from '@/context/RequestContext';
import { useUser } from '@/context/UserContext';

const PARTS = [['open', 'Waiting for someone'], ['accepted', 'Going on now'], ['completed', 'Done'], ['flagged', 'Being checked']] as const;

export default function JobHistoryPage() {
  const { currentUser } = useUser();
  const { requests } = useRequest();
  const [id, setId] = useState<string | null>(null);
  if (!currentUser) return null;
  const farmer = currentUser.role === 'farmer';
  const mine = requests.filter(r => (farmer ? r.farmerId : r.assignedHelperId) === currentUser.id);

  return (
    <Page title="Job history" back="/profile">
      {PARTS.map(([status, label]) => {
        const jobs = mine.filter(r => r.status === status);
        return jobs.length > 0 && (
          <section key={status} className="mb-4 rounded-[24px] bg-white px-4 pt-4">
            <h2 className="text-[21px] font-bold">{label}</h2>
            <ul className="divide-y divide-ink/10">{jobs.map(r => <JobRow key={r.id} job={r} onOpen={() => setId(r.id)} />)}</ul>
          </section>
        );
      })}
      {!mine.length && (
        <div className="rounded-[24px] bg-white p-6">
          <h2 className="text-[21px] font-bold">No jobs yet</h2>
          <p className="mt-1 text-ink-soft">{farmer ? 'Jobs you post will be kept here.' : 'Jobs you take will be kept here.'}</p>
          <Link href={farmer ? '/post' : '/dashboard'} className="mt-4 inline-flex h-12 items-center rounded-2xl bg-leaf px-5 font-semibold text-white active:scale-95">{farmer ? 'Post a job' : 'See today’s jobs'}</Link>
        </div>
      )}
      <JobSheet job={requests.find(r => r.id === id) ?? null} onClose={() => setId(null)} />
    </Page>
  );
}
