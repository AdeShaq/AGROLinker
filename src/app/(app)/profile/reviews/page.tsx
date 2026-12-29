'use client';

import { motion } from 'motion/react';
import { Star } from 'lucide-react';
import { Page } from '@/components/app-shell';
import { Person, Rating } from '@/components/person';

// Sample reviews until people can leave real ones.
const DATA = {
  average: 4.2,
  total: 89,
  breakdown: [[5, 60], [4, 15], [3, 8], [2, 4], [1, 2]],
  comments: [
    { author: 'Amaka F.', rating: 5, date: '2 days ago', text: 'Clear instructions and paid the same evening. I’d work here again.' },
    { author: 'Yusuf Alabi', rating: 4, date: 'A week ago', text: 'The job was exactly as described.' },
  ],
};

export default function ReviewsPage() {
  const most = Math.max(...DATA.breakdown.map(b => b[1]));
  return (
    <Page title="Reviews" back="/profile">
      <section className="flex items-center gap-6 rounded-[24px] bg-white p-5">
        <div>
          <p className="text-[64px] font-bold leading-none tracking-[-0.04em]">{DATA.average}</p>
          <p className="mt-1 text-[15px] text-ink-soft">{DATA.total} reviews (sample)</p>
        </div>
        <ul className="flex-1 space-y-1.5">
          {DATA.breakdown.map(([stars, n], i) => (
            <li key={stars} className="flex items-center gap-2 text-[15px]">
              <span className="flex w-7 items-center gap-0.5">{stars}<Star className="h-3 w-3 fill-current" aria-label="stars" /></span>
              <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-husk"><motion.span className="block h-full origin-left rounded-full bg-sun" style={{ width: `${(n / most) * 100}%` }} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.5, delay: i * 0.05, ease: [0.23, 1, 0.32, 1] }} /></span>
              <span className="w-6 text-right text-ink-soft">{n}</span>
            </li>
          ))}
        </ul>
      </section>
      <ul className="mt-4 space-y-4">
        {DATA.comments.map(c => (
          <li key={c.author} className="rounded-[24px] bg-white p-5">
            <div className="flex items-center gap-3"><Person name={c.author} /><div className="flex-1"><p className="font-semibold">{c.author}</p><p className="text-[15px] text-ink-soft">{c.date}</p></div><Rating value={c.rating} /></div>
            <p className="mt-3 text-[17px] leading-relaxed">{c.text}</p>
          </li>
        ))}
      </ul>
    </Page>
  );
}
