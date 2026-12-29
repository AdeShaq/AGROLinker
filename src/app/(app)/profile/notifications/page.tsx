'use client';

import Image from 'next/image';
import { Page } from '@/components/app-shell';
import { cn } from '@/lib/utils';

const NOTES = [
  { id: 1, who: 'Yusuf Alabi', text: 'took your job', job: 'Water pump repair', time: '5 minutes ago', image: '/land/repairs.webp', unread: true },
  { id: 2, who: 'Sade Ajayi', text: 'finished', job: 'Moving seedlings', time: '1 hour ago', image: '/land/planting.webp', unread: true },
  { id: 3, who: 'Amaka F.', text: 'sent you a message', time: '3 hours ago', image: '/land/harvesting.webp' },
  { id: 4, who: 'AgroLinker', text: 'is checking your job', job: 'Cassava harvest', time: 'Yesterday', image: '/land/harvesting.webp' },
];

export default function NotificationsPage() {
  return (
    <Page title="Notifications" back="/dashboard">
      <ul className="divide-y divide-ink/10 rounded-[24px] bg-white px-4">
        {NOTES.map(n => (
          <li key={n.id} className="flex items-center gap-3.5 py-4">
            <Image src={n.image} alt="" width={56} height={56} className="h-14 w-14 rounded-[16px] object-cover" />
            <div className="flex-1"><p className={cn('text-[17px] leading-snug', !n.unread && 'text-ink-soft')}><b className="font-semibold text-ink">{n.who}</b> {n.text}{n.job && `: ${n.job}`}</p><p className="mt-0.5 text-[15px] text-ink-soft">{n.time}</p></div>
            {n.unread && <span className="h-2.5 w-2.5 rounded-full bg-soil"><span className="sr-only">New</span></span>}
          </li>
        ))}
      </ul>
    </Page>
  );
}
