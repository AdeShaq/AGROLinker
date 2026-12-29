'use client';

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Page } from '@/components/app-shell';

const FAQ = [
  { q: 'How do I post a job?', a: 'Tap Post job, pick the kind of work, say what you need in a line, then set your place and pay. It appears on your land, and helpers nearby can see it.' },
  { q: 'How do I take a job?', a: 'Open a job on the map or in the list, then slide the green bar across. The farmer sees your name on it.' },
  { q: 'How do I get paid?', a: 'By mobile money or airtime. The farmer picks which one when they post the job, and pays when they mark the work done. Payments inside the app come in the next version.' },
  { q: 'What if something goes wrong?', a: 'Talk to the other person in Chats first. If that doesn’t settle it, write to us below.' },
];

export default function HelpAndSupportPage() {
  return (
    <Page title="Help" back="/profile">
      <Accordion type="single" collapsible className="rounded-[24px] bg-white px-5">
        {FAQ.map((f, i) => (
          <AccordionItem key={f.q} value={f.q} className={i === FAQ.length - 1 ? 'border-b-0' : 'border-ink/10'}>
            <AccordionTrigger className="py-5 text-left text-[17px] font-semibold hover:no-underline">{f.q}</AccordionTrigger>
            <AccordionContent className="pb-5 text-[17px] leading-relaxed text-ink-soft">{f.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      <section className="mt-4 rounded-[24px] bg-ink p-5 text-white">
        <h2 className="text-[21px] font-bold">Still stuck?</h2>
        <p className="mt-1 text-white/80">Write to us and a person will answer.</p>
        <a href="mailto:xenodesigns1@gmail.com?subject=AgroLinker%20help" className="mt-4 flex h-14 items-center justify-center rounded-[18px] bg-sun text-lg font-semibold text-ink transition-transform active:scale-[.98]">Email us</a>
      </section>
    </Page>
  );
}
