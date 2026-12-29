'use client';

import Link from 'next/link';
import { useState } from 'react';
import { SquarePen } from 'lucide-react';
import { Page } from '@/components/app-shell';
import { Person } from '@/components/person';
import { Button } from '@/components/ui/button';
import NewChatModal from './new-chat-modal';
import { useChat } from '@/context/ChatContext';
import { useUser } from '@/context/UserContext';

export default function MessagesPage() {
  const [picking, setPicking] = useState(false);
  const { users, currentUser } = useUser();
  const { chats } = useChat();

  const list = Object.entries(chats).flatMap(([id, messages]) => {
    const ids = id.split('--');
    const other = ids.includes(currentUser?.id ?? '') ? users.find(u => ids.includes(u.id) && u.id !== currentUser?.id) : undefined;
    return other ? [{ other, last: messages[messages.length - 1] }] : [];
  });

  return (
    <Page title="Chats" tab="Chats" action={<Button size="sm" variant="secondary" onClick={() => setPicking(true)}><SquarePen /> New</Button>}>
      {list.length > 0 ? (
        <ul className="divide-y divide-ink/10 rounded-[24px] bg-white px-4">
          {list.map(({ other, last }) => (
            <li key={other.id} className="relative flex items-center gap-3.5 py-4">
              <Person name={other.name} avatar={other.avatar} className="h-14 w-14 rounded-[18px]" />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-3">
                  <Link href={`/chat/${other.id}`} className="truncate text-[17px] font-semibold after:absolute after:inset-0">{other.name}</Link>
                  <span className="shrink-0 text-sm text-ink-soft">{last?.time}</span>
                </div>
                <p className="truncate text-ink-soft">{last?.senderId === currentUser?.id && 'You: '}{last?.text}</p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-[24px] bg-white p-6">
          <h2 className="text-[21px] font-bold">No chats yet</h2>
          <p className="mt-1 text-ink-soft">Ask someone to come and work, and the talk stays here.</p>
          <Button className="mt-4" onClick={() => setPicking(true)}>Start a chat</Button>
        </div>
      )}
      <NewChatModal isOpen={picking} onClose={() => setPicking(false)} />
    </Page>
  );
}
