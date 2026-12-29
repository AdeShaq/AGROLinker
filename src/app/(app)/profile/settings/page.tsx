'use client';

import Link from 'next/link';
import { ChevronRight, CreditCard, Globe, Lock, LogOut, UserPen } from 'lucide-react';
import { Page } from '@/components/app-shell';
import { Button } from '@/components/ui/button';
import { useUser } from '@/context/UserContext';

const LATER = [
  { icon: Lock, label: 'Password' },
  { icon: CreditCard, label: 'How you get paid' },
  { icon: Globe, label: 'Language', value: 'English' },
];

export default function SettingsPage() {
  const { logout } = useUser();
  return (
    <Page title="Settings" back="/profile">
      <ul className="divide-y divide-ink/10 rounded-[24px] bg-white text-[17px] font-medium">
        <li><Link href="/profile/edit" className="flex h-[62px] items-center gap-3.5 px-5"><UserPen className="h-[22px] w-[22px] text-leaf" /><span className="flex-1">Your details</span><ChevronRight className="h-5 w-5 text-ink-soft" /></Link></li>
        {LATER.map(({ icon: Icon, label, value }) => (
          <li key={label} className="flex h-[62px] items-center gap-3.5 px-5"><Icon className="h-[22px] w-[22px] text-ink-soft" /><span className="flex-1">{label}</span><span className="text-[15px] font-normal text-ink-soft">{value ?? 'Coming later'}</span></li>
        ))}
      </ul>
      <Button variant="ghost" onClick={logout} className="mt-4 h-14 w-full text-[17px] text-destructive"><LogOut /> Sign out</Button>
    </Page>
  );
}
