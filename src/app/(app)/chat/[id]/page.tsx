'use client';

import Image from 'next/image';
import Link from 'next/link';
import { notFound, useParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowUp, Phone } from 'lucide-react';
import { Person } from '@/components/person';
import { Button } from '@/components/ui/button';
import { useChat } from '@/context/ChatContext';
import { useUser } from '@/context/UserContext';
import { firstName, naira } from '@/lib/jobs';
import { cn } from '@/lib/utils';

const now = () => new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const STARTERS = ['Are you free tomorrow at 7?', 'How much do you charge a day?', 'Can you come and see the farm first?'];

export default function ChatPage() {
  const { id } = useParams<{ id: string }>();
  const { users, currentUser } = useUser();
  const { getMessages, addMessage } = useChat();
  const [text, setText] = useState('');
  const [typing, setTyping] = useState(false);
  const [offer, setOffer] = useState(true);
  const end = useRef<HTMLDivElement>(null);

  const other = users.find(u => u.id === id);
  if (!other) notFound();
  const me = currentUser!;
  const chatId = [me.id, other.id].sort().join('--');
  const messages = getMessages(chatId);
  const showOffer = offer && other.name === 'Amaka F.' && me.role === 'helper';

  useEffect(() => { end.current?.scrollIntoView({ block: 'end', behavior: 'smooth' }); }, [messages.length, typing]);

  const say = (body: string, senderId = me.id) => addMessage(chatId, { id: `msg-${Date.now()}-${senderId}`, senderId, text: body, time: now() });

  const send = (body: string) => {
    if (!body.trim()) return;
    say(body.trim());
    setText('');
    // A stand-in reply until real messaging is wired up.
    setTyping(true);
    setTimeout(() => { setTyping(false); say('Okay, sounds good!', other.id); }, 2000);
  };

  const answer = (yes: boolean) => { say(`You ${yes ? 'accepted' : 'declined'} the cassava harvest`, 'system'); setOffer(false); };

  return (
    <div className="flex h-dvh flex-col bg-husk">
      <header className="z-10 bg-white pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex h-[72px] max-w-3xl items-center gap-3 px-4">
          <Link href="/chat" aria-label="Back to chats" className="-ml-2 grid h-11 w-11 place-items-center rounded-2xl hover:bg-ink/5 active:scale-95"><ArrowLeft className="h-6 w-6" /></Link>
          <Person name={other.name} avatar={other.avatar} className="h-11 w-11 rounded-[14px]" />
          <div className="min-w-0 flex-1"><h1 className="truncate text-lg font-bold leading-tight">{other.name}</h1><p className="truncate text-[15px] capitalize text-ink-soft">{other.role}, {other.lga}</p></div>
          {other.phone && <a href={`tel:${other.phone}`} aria-label={`Call ${other.name}`} className="grid h-12 w-12 place-items-center rounded-2xl bg-leaf-soft text-leaf transition-transform active:scale-90"><Phone className="h-[22px] w-[22px]" /></a>}
        </div>
      </header>

      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto flex min-h-full max-w-3xl flex-col justify-end gap-2 px-4 py-5">
          <AnimatePresence>
            {showOffer && (
              <motion.section key="offer" exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.18 }} className="mb-3 overflow-hidden rounded-[24px] bg-white sm:max-w-md">
                <Image src="/land/harvesting.webp" alt="" width={900} height={622} className="h-32 w-full object-cover" />
                <div className="p-4">
                  <div className="flex items-baseline justify-between"><h2 className="text-lg font-bold">Cassava harvest</h2><p className="text-2xl font-bold tracking-[-0.02em]">{naira(2000)}</p></div>
                  <p className="text-ink-soft">{firstName(other)} is asking you to come</p>
                  <div className="mt-4 grid grid-cols-2 gap-2.5"><Button variant="outline" onClick={() => answer(false)}>Not this time</Button><Button onClick={() => answer(true)}>I’ll come</Button></div>
                </div>
              </motion.section>
            )}
          </AnimatePresence>

          {messages.length === 0 && (
            <div className="my-auto text-center">
              <p className="text-lg font-semibold">Say hello to {firstName(other)}</p>
              <div className="mt-4 flex flex-col items-center gap-2">{STARTERS.map(s => <button key={s} onClick={() => send(s)} className="h-11 rounded-[14px] bg-white px-4 font-medium transition-transform active:scale-95">{s}</button>)}</div>
            </div>
          )}

          {messages.map((m, i) => {
            const mine = m.senderId === me.id;
            if (m.senderId === 'system') return <p key={m.id} className="my-2 animate-fade-in text-center text-[15px] text-ink-soft">{m.text}</p>;
            const last = messages[i + 1]?.senderId !== m.senderId;
            return (
              <motion.div key={m.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', duration: 0.32, bounce: 0.15 }} className={cn('flex max-w-[82%] flex-col', mine ? 'items-end self-end' : 'self-start')}>
                <p className={cn('rounded-[20px] px-4 py-2.5 text-[17px] leading-snug', mine ? 'bg-leaf text-white' : 'bg-white', last && (mine ? 'rounded-br-md' : 'rounded-bl-md'))}>{m.text}</p>
                {last && <time className="mx-2 mb-2 mt-1 text-sm text-ink-soft">{m.time}</time>}
              </motion.div>
            );
          })}
          {typing && (
            <div role="status" className="flex h-11 w-[72px] items-center justify-center gap-1.5 self-start rounded-[20px] rounded-bl-md bg-white">
              {[0, 1, 2].map(i => <motion.span key={i} className="h-2 w-2 rounded-full bg-leaf" animate={{ y: [0, -5, 0] }} transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.12 }} />)}
              <span className="sr-only">{firstName(other)} is typing</span>
            </div>
          )}
          <div ref={end} />
        </div>
      </main>

      <form onSubmit={e => { e.preventDefault(); send(text); }} className="bg-white pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto flex max-w-3xl items-center gap-2.5 px-4 py-3">
          <input value={text} onChange={e => setText(e.target.value)} aria-label={`Message ${other.name}`} placeholder="Write a message" className="h-[52px] flex-1 rounded-[18px] bg-husk px-4 text-[17px] placeholder:text-ink-soft focus:outline-none focus:ring-4 focus:ring-leaf/15" />
          <Button type="submit" size="icon" aria-label="Send" disabled={!text.trim()} className="h-[52px] w-[52px] rounded-[18px]"><ArrowUp className="!size-6" /></Button>
        </div>
      </form>
    </div>
  );
}
