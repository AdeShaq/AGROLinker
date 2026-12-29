'use client';

import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowLeft, MessageCircle, Plus, Search, User } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Mark } from './logo';

const ITEMS = [
  { name: 'Farm', href: '/dashboard', icon: Mark },
  { name: 'Find', href: '/search', icon: Search },
  { name: 'Post job', href: '/post', icon: Plus },
  { name: 'Chats', href: '/chat', icon: MessageCircle },
  { name: 'Me', href: '/profile', icon: User },
] as const;

export type Tab = (typeof ITEMS)[number]['name'];

/** Bottom bar on phones, side rail on wider screens. */
export function AppNav({ active }: { active: Tab }) {
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 border-t border-ink/10 bg-white pb-[env(safe-area-inset-bottom)] lg:inset-y-0 lg:right-auto lg:w-24 lg:border-r lg:border-t-0 lg:pb-0">
      <ul className="mx-auto flex max-w-lg items-center justify-around px-2 py-2 lg:h-full lg:flex-col lg:justify-start lg:gap-3 lg:px-0 lg:pt-6">
        {ITEMS.map(({ name, href, icon: Icon }) => {
          const on = active === name;
          const post = name === 'Post job';
          return (
            <li key={name} className={cn(post && 'lg:order-first lg:mb-3')}>
              <Link
                href={href}
                aria-current={on ? 'page' : undefined}
                className={cn(
                  'relative flex h-[58px] w-[68px] flex-col items-center justify-center gap-1 rounded-[18px] text-[13px] font-medium transition-[background-color,color,transform] duration-150 active:scale-95',
                  post ? 'bg-leaf font-semibold text-white hover:bg-leaf-deep' : on ? 'font-bold text-leaf' : 'text-ink-soft hover:text-ink',
                )}
              >
                {on && !post && <motion.span layoutId="nav-on" className="absolute inset-0 rounded-[18px] bg-leaf-soft" transition={{ type: 'spring', duration: 0.38, bounce: 0.15 }} />}
                <Icon className="relative h-6 w-6" strokeWidth={2.2} />
                <span className="relative">{name}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** The plain page: a title, a way back, and content that sits centred on wide screens. */
export function Page({ title, back, action, tab, wide, children }: { title: string; back?: string; action?: ReactNode; tab?: Tab; wide?: boolean; children: ReactNode }) {
  return (
    <div className={cn('min-h-dvh bg-husk', tab && 'pb-nav lg:pb-12 lg:pl-24')}>
      <header className="sticky top-0 z-20 bg-husk/95 backdrop-blur supports-[backdrop-filter]:bg-husk/85">
        <div className={cn('mx-auto flex min-h-[72px] w-full items-center gap-2 px-4 pt-[env(safe-area-inset-top)] lg:min-h-[96px] lg:px-8', wide ? 'max-w-[1180px]' : 'max-w-2xl')}>
          {back && (
            <Link href={back} aria-label="Back" className="-ml-2 grid h-11 w-11 place-items-center rounded-2xl transition-colors hover:bg-ink/5 active:scale-95">
              <ArrowLeft className="h-6 w-6" />
            </Link>
          )}
          <h1 className="flex-1 text-[26px] font-bold leading-tight lg:text-[34px]">{title}</h1>
          {action}
        </div>
      </header>
      <main className={cn('mx-auto w-full animate-fade-in-up px-4 pb-10 lg:px-8', wide ? 'max-w-[1180px]' : 'max-w-2xl')}>{children}</main>
      {tab && <AppNav active={tab} />}
    </div>
  );
}

/** Two or three choices with one highlight that slides between them. */
export function Segments<T extends string>({ value, onChange, options, label, id }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; label: string; id: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-2xl bg-husk p-1">
      {options.map(o => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn('relative h-11 flex-1 rounded-[13px] px-3 text-[15px] font-semibold transition-colors', value === o.value ? 'text-ink' : 'text-ink-soft hover:text-ink')}
        >
          {value === o.value && <motion.span layoutId={id} className="absolute inset-0 rounded-[13px] bg-white shadow-[0_1px_3px_rgba(20,32,22,.18)]" transition={{ type: 'spring', duration: 0.34, bounce: 0.12 }} />}
          <span className="relative">{o.label}</span>
        </button>
      ))}
    </div>
  );
}
