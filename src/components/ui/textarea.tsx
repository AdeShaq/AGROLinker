import * as React from 'react';

import {cn} from '@/lib/utils';

const Textarea = React.forwardRef<HTMLTextAreaElement, React.ComponentProps<'textarea'>>(
  ({className, ...props}, ref) => {
    return (
      <textarea
        className={cn(
          "flex min-h-[104px] w-full rounded-2xl border border-ink/15 bg-white px-4 py-3 text-base text-ink transition-[border-color,box-shadow] placeholder:text-ink-soft/80 focus-visible:border-leaf focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-leaf/15 disabled:opacity-50",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Textarea.displayName = 'Textarea';

export {Textarea};
