'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Bell, Check } from 'lucide-react';
import { useUser } from '@/context/UserContext';
import { useRequest } from '@/context/RequestContext';
import { AppNav } from '@/components/app-shell';
import { Land, type Pin } from '@/components/land';
import { JobSheet } from '@/components/job-sheet';
import { Person } from '@/components/person';
import { SheetPanel } from '@/components/sheet-panel';
import { firstName, jobState, jobTitle, taskOf } from '@/lib/jobs';
import type { HelpRequest } from '@/lib/types';
import FarmerDashboard from './farmer-dashboard';
import HelperDashboard from './helper-dashboard';
import AdminDashboard from './admin-dashboard';
import UssdCard from './ussd-modal';

const FRESH_KEY = 'agrolinker_fresh_pin';

export default function DashboardPage() {
  const { currentUser, setCurrentUser, users } = useUser();
  const { requests } = useRequest();
  const [openId, setOpenId] = useState<string | null>(null);
  const [switching, setSwitching] = useState(false);
  const [fresh, setFresh] = useState<string | null>(null);

  // A job that was just posted drops onto the land once.
  useEffect(() => {
    setFresh(sessionStorage.getItem(FRESH_KEY));
    sessionStorage.removeItem(FRESH_KEY);
  }, []);

  if (!currentUser) return null;
  const farmer = currentUser.role === 'farmer';
  const helper = currentUser.role === 'helper';
  const resting = helper && !currentUser.isAvailable;

  const onLand = requests.filter(r => (farmer ? r.farmerId === currentUser.id : helper ? (r.status === 'open' && !resting) || (r.assignedHelperId === currentUser.id && r.status === 'accepted') : true));
  const pins: Pin[] = onLand.map((r: HelpRequest) => ({
    id: r.id,
    title: jobTitle(r),
    line: jobState(r, currentUser, users.find(u => u.id === r.assignedHelperId)),
    state: r.status,
    walker: r.status === 'accepted' ? taskOf(r.taskType).walker : undefined,
    fresh: r.id === fresh,
    onClick: () => setOpenId(r.id),
  }));

  const count = pins.length;
  const place = currentUser.lga || 'Nigeria';
  const name = currentUser.name ? `, ${firstName(currentUser)}` : '';
  const title = farmer ? `Your farm${name}` : helper ? (resting ? 'Rest day' : 'Work nearby') : 'Every job';
  const line = farmer
    ? count ? `${place}. ${count} ${count === 1 ? 'job' : 'jobs'} on your land` : `${place}. Nothing pinned yet`
    : resting ? `${place}. Farmers can’t see you` : `${place}. ${count} ${count === 1 ? 'job' : 'jobs'} on the map`;

  const panel = farmer ? <FarmerDashboard onOpenJob={setOpenId} /> : helper ? <HelperDashboard user={currentUser} onOpenJob={setOpenId} /> : <AdminDashboard onOpenJob={setOpenId} />;

  return (
    <div className="bg-white lg:flex lg:h-dvh lg:pl-24">
      <Land pins={pins} resting={resting} className="sticky top-0 h-[60svh] min-h-[460px] lg:relative lg:h-full lg:min-h-0 lg:flex-1">
        <header className="on-land absolute inset-x-0 top-0 flex items-start gap-3 p-5 pt-[max(1.25rem,env(safe-area-inset-top))] text-white lg:p-8">
          <div className="min-w-0 flex-1">
            <h1 className="text-[30px] font-bold leading-[1.05] lg:text-[44px]">{title}</h1>
            <p className="mt-1.5 text-base lg:text-lg">{line}</p>
          </div>
          <Link href="/profile/notifications" aria-label="Notifications, 2 new" className="relative grid h-12 w-12 place-items-center rounded-2xl bg-white text-ink transition-transform active:scale-90">
            <Bell className="h-[22px] w-[22px]" />
            <span className="absolute right-2.5 top-2.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-soil" />
          </Link>
          <button onClick={() => setSwitching(true)} aria-label="See the app as someone else" className="transition-transform active:scale-90">
            <Person name={currentUser.name || '?'} avatar={currentUser.avatar} className="border-2 border-white" />
          </button>
        </header>
        {farmer && count === 0 && (
          <Link href="/post" className="absolute left-1/2 top-[52%] -translate-x-1/2 whitespace-nowrap rounded-2xl bg-sun px-5 py-3.5 text-[17px] font-bold text-ink shadow-[0_12px_20px_-8px_rgba(26,12,4,.75)] transition-transform active:scale-95">Pin your first job</Link>
        )}
      </Land>

      <main className="relative -mt-7 min-h-[46svh] rounded-t-[28px] bg-white px-5 pb-nav pt-5 lg:mt-0 lg:h-full lg:w-[440px] lg:shrink-0 lg:overflow-y-auto lg:rounded-none lg:px-7 lg:pb-8 lg:pt-8">
        {panel}
        <UssdCard />
      </main>

      <AppNav active="Farm" />
      <JobSheet job={requests.find(r => r.id === openId) ?? null} onClose={() => setOpenId(null)} />

      <SheetPanel open={switching} onClose={() => setSwitching(false)} title="See the app as">
        <p className="mt-1 text-ink-soft">These are sample people, so you can try both sides.</p>
        <ul className="mt-4">
          {users.filter(u => u.name).map(u => (
            <li key={u.id}>
              <button onClick={() => { setCurrentUser(u); setSwitching(false); }} className="flex w-full items-center gap-3 rounded-[18px] p-2 text-left transition-colors hover:bg-husk active:bg-husk">
                <Person name={u.name} avatar={u.avatar} />
                <span className="flex-1"><b className="block font-semibold">{u.name}</b><span className="text-[15px] capitalize text-ink-soft">{u.role}, {u.lga}</span></span>
                {u.id === currentUser.id && <Check className="mr-2 h-5 w-5 text-leaf" strokeWidth={3} />}
              </button>
            </li>
          ))}
        </ul>
      </SheetPanel>
    </div>
  );
}
