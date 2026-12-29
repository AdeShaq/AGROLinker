'use client';

import Link from 'next/link';
import { Bell, ChevronRight, History, LifeBuoy, LogOut, Settings, Shield, Star, UserPen } from 'lucide-react';
import { AppNav } from '@/components/app-shell';
import { Person, Rating } from '@/components/person';
import Counter from '@/components/reactbits/Counter';
import { Button } from '@/components/ui/button';
import { useRequest } from '@/context/RequestContext';
import { useUser } from '@/context/UserContext';
import { useToast } from '@/hooks/use-toast';
import { ago, jobTitle, naira } from '@/lib/jobs';

const GROUPS = [
  [
    { icon: UserPen, label: 'Edit profile', href: '/profile/edit' },
    { icon: History, label: 'Job history', href: '/profile/history' },
    { icon: Star, label: 'Reviews', href: '/profile/reviews' },
    { icon: Bell, label: 'Notifications', href: '/profile/notifications' },
  ],
  [
    { icon: Settings, label: 'Settings', href: '/profile/settings' },
    { icon: LifeBuoy, label: 'Help', href: '/profile/support' },
    { icon: Shield, label: 'Privacy', href: '/profile/privacy' },
  ],
];

export default function ProfilePage() {
  const { currentUser, logout } = useUser();
  const { requests } = useRequest();
  const { toast } = useToast();
  if (!currentUser) return null;

  const farmer = currentUser.role === 'farmer';
  const mine = requests.filter(r => (farmer ? r.farmerId : r.assignedHelperId) === currentUser.id);
  const done = mine.filter(r => r.status === 'completed');
  const later = () => toast({ title: 'Payments come next', description: 'The wallet is a sample for now.' });

  return (
    <div className="min-h-dvh bg-husk pb-nav lg:pb-12 lg:pl-24">
      <header className="relative h-44 bg-soil bg-cover bg-[center_35%] lg:h-60" style={{ backgroundImage: 'url(/land/first.webp)' }} />
      <main className="mx-auto max-w-2xl px-4 lg:px-8">
        <div className="relative -mt-12 flex items-end gap-4">
          <Person name={currentUser.name || '?'} avatar={currentUser.avatar} className="h-28 w-28 rounded-[32px] border-[5px] border-husk text-4xl" />
          <Link href="/profile/edit" className="mb-1 ml-auto inline-flex h-11 items-center rounded-[14px] bg-white px-4 font-semibold transition-transform active:scale-95">Edit</Link>
        </div>
        <h1 className="mt-3 text-[32px] font-bold leading-tight">{currentUser.name || 'Add your name'}</h1>
        <p className="mt-1 flex flex-wrap items-center gap-x-3 text-[17px] text-ink-soft"><span className="capitalize">{currentUser.role}, {currentUser.lga || 'add your LGA'}</span> <Rating value={currentUser.rating} className="text-ink" /></p>
        <p className="mt-1 text-[17px] text-ink-soft">{mine.length} {farmer ? 'posted' : 'taken'}, {done.length} done</p>

        <section className="mt-6 rounded-[24px] bg-leaf p-5 text-white">
          <h2 className="text-base font-medium">Wallet <span className="text-white/75">(sample)</span></h2>
          <div className="mt-1" aria-hidden><Counter value={12500} prefix="₦" fontSize={46} fontWeight={700} textColor="#ffffff" gap={0} padding={2} locale="en-NG" /></div>
          <p className="sr-only">12,500 naira</p>
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <button onClick={later} className="h-12 rounded-2xl bg-sun font-semibold text-ink transition-transform active:scale-[.97]">Top up</button>
            <button onClick={later} className="h-12 rounded-2xl bg-white/15 font-semibold transition-[background-color,transform] hover:bg-white/25 active:scale-[.97]">Withdraw</button>
          </div>
          {done.length > 0 && (
            <ul className="mt-4 border-t border-white/20 pt-1">
              {done.map(r => <li key={r.id} className="flex items-baseline justify-between pt-3"><span>{jobTitle(r)}<span className="text-white/75">, {ago(r.createdAt)}</span></span><b className="font-semibold">{farmer ? '−' : '+'}{naira(r.budget)}</b></li>)}
            </ul>
          )}
        </section>

        {GROUPS.map((g, i) => (
          <ul key={i} className="mt-4 divide-y divide-ink/10 rounded-[24px] bg-white">
            {g.map(({ icon: Icon, label, href }) => (
              <li key={label}>
                <Link href={href} className="group flex h-[62px] items-center gap-3.5 px-5 text-[17px] font-medium">
                  <Icon className="h-[22px] w-[22px] text-leaf" /> <span className="flex-1">{label}</span>
                  <ChevronRight className="h-5 w-5 text-ink-soft transition-transform group-hover:translate-x-0.5" />
                </Link>
              </li>
            ))}
          </ul>
        ))}
        <Button variant="ghost" onClick={logout} className="mt-4 h-[56px] w-full text-[17px] text-destructive"><LogOut /> Sign out</Button>
      </main>
      <AppNav active="Me" />
    </div>
  );
}
