'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Person } from '@/components/person';
import { SheetPanel } from '@/components/sheet-panel';
import { Input } from '@/components/ui/input';
import { useUser } from '@/context/UserContext';

export default function NewChatModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { users, currentUser } = useUser();
  const router = useRouter();
  const [term, setTerm] = useState('');
  const found = users.filter(u => u.name && u.role !== 'admin' && u.id !== currentUser?.id && u.name.toLowerCase().includes(term.toLowerCase()));

  return (
    <SheetPanel open={isOpen} onClose={onClose} title="Who do you want to talk to?">
      <Input aria-label="Search by name" placeholder="Search by name" value={term} onChange={e => setTerm(e.target.value)} className="mt-4" />
      <ul className="mt-3 h-[46dvh] overflow-y-auto">
        {found.map(u => (
          <li key={u.id}>
            <button onClick={() => { onClose(); router.push(`/chat/${u.id}`); }} className="flex w-full items-center gap-3 rounded-[18px] p-2 text-left transition-colors hover:bg-husk">
              <Person name={u.name} avatar={u.avatar} />
              <span><b className="block font-semibold">{u.name}</b><span className="text-[15px] capitalize text-ink-soft">{u.role}, {u.lga}</span></span>
            </button>
          </li>
        ))}
        {!found.length && <li className="py-6 text-ink-soft">Nobody by that name.</li>}
      </ul>
    </SheetPanel>
  );
}
