import * as React from "react"

import { cn } from "@/lib/utils"

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-[52px] w-full rounded-2xl border border-ink/15 bg-white px-4 text-base text-ink transition-[border-color,box-shadow] placeholder:text-ink-soft/80 file:border-0 file:bg-transparent focus-visible:border-leaf focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-leaf/15 disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }
