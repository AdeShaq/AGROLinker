'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { AnimatePresence, motion, useDragControls, useReducedMotion } from 'motion/react';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Slides up from the thumb on phones (drag the handle down to close); sits at the right on wide screens. */
export function SheetPanel({ open, onClose, title, hideTitle, media, children }: { open: boolean; onClose: () => void; title: string; hideTitle?: boolean; media?: ReactNode; children: ReactNode }) {
  const drag = useDragControls();
  const still = useReducedMotion();
  return (
    <Dialog.Root open={open} onOpenChange={o => !o && onClose()}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div className="fixed inset-0 z-40 bg-ink/45" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} />
            </Dialog.Overlay>
            <div className="pointer-events-none fixed inset-0 z-50 flex items-end justify-center lg:items-center lg:justify-end lg:p-5">
              <Dialog.Content asChild forceMount aria-describedby={undefined}>
                <motion.div
                  className="pointer-events-auto relative flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[28px] bg-white outline-none lg:max-h-full lg:w-[460px] lg:rounded-[28px]"
                  initial={still ? { opacity: 0 } : { y: '100%' }}
                  animate={still ? { opacity: 1 } : { y: 0 }}
                  exit={still ? { opacity: 0 } : { y: '110%', transition: { duration: 0.22, ease: [0.32, 0, 0.67, 0] } }}
                  transition={{ type: 'spring', duration: 0.42, bounce: 0.08 }}
                  drag="y"
                  dragControls={drag}
                  dragListener={false}
                  dragConstraints={{ top: 0, bottom: 0 }}
                  dragElastic={{ top: 0, bottom: 0.7 }}
                  onDragEnd={(_, i) => (i.offset.y > 110 || i.velocity.y > 600) && onClose()}
                >
                  <div onPointerDown={e => drag.start(e)} className={cn('z-10 flex h-7 w-full shrink-0 cursor-grab touch-none items-center justify-center active:cursor-grabbing lg:hidden', media && 'absolute inset-x-0 top-0')}>
                    <span className={cn('h-[5px] w-11 rounded-full', media ? 'bg-white/90 shadow' : 'bg-ink/20')} />
                  </div>
                  {media}
                  <Dialog.Close aria-label="Close" className={cn('absolute right-3 top-3 z-20 grid h-11 w-11 place-items-center rounded-2xl transition-transform active:scale-90', media ? 'bg-white text-ink shadow-lg' : 'text-ink-soft hover:bg-ink/5')}>
                    <X className="h-5 w-5" />
                  </Dialog.Close>
                  <div className="overflow-y-auto overscroll-contain px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5">
                    <Dialog.Title className={hideTitle ? 'sr-only' : 'pr-12 text-2xl font-bold'}>{title}</Dialog.Title>
                    {children}
                  </div>
                </motion.div>
              </Dialog.Content>
            </div>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
