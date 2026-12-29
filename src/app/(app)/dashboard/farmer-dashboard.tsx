'use client';

import Link from 'next/link';
import { useState } from 'react';
import { motion } from 'motion/react';
import { HelperSheet } from '@/components/job-sheet';
import { JobRow, HelperRow } from '@/components/rows';
import { Segments } from '@/components/app-shell';
import { useUser } from '@/context/UserContext';
import { useRequest } from '@/context/RequestContext';
import type { User } from '@/lib/types';

export default function FarmerDashboard({ onOpenJob }: { onOpenJob: (id: string) => void }) {
  const { users, currentUser } = useUser();
  const { requests } = useRequest();
  const [view, setView] = useState<'helpers' | 'jobs'>('helpers');
  const [helper, setHelper] = useState<User | null>(null);

  const free = users.filter(u => u.role === 'helper' && u.isAvailable && (u.rating || 0) >= 4 && u.id !== currentUser?.id);
  const open = requests.filter(r => r.status === 'open');

  return (
    <>
      <Segments id="farm-view" label="Show" value={view} onChange={setView} options={[{ value: 'helpers', label: 'Free to work' }, { value: 'jobs', label: 'Open jobs nearby' }]} />
        <motion.ul key={view} className="mt-3 divide-y divide-ink/10" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
          {view === 'helpers'
            ? free.map(h => <HelperRow key={h.id} helper={h} onOpen={() => setHelper(h)} />)
            : open.map(r => <JobRow key={r.id} job={r} onOpen={() => onOpenJob(r.id)} />)}
        </motion.ul>
      <Link href="/search" className="mt-2 inline-flex h-11 items-center font-semibold text-leaf underline-offset-4 hover:underline">Search everyone</Link>
      <HelperSheet helper={helper} onClose={() => setHelper(null)} />
    </>
  );
}
