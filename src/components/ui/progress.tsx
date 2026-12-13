"use client"

import * as React from "react"
import * as ProgressPrimitive from "@radix-ui/react-progress"

import { cn } from "@/lib/utils"

function Progress({
  className,
  value,
  max = 100,
  ...props
}: React.ComponentProps<typeof ProgressPrimitive.Root>) {
  const limit = max && max > 0 ? max : 100
  const amount = Math.min(limit, Math.max(0, value ?? 0))
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      aria-label="Прогресс"
      value={amount}
      max={limit}
      className={cn("dot-progress h-2 w-full bg-white/15", className)}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className="h-full bg-current transition-[width] duration-500 motion-reduce:transition-none"
        style={{ width: `${100 * amount / limit}%` }}
      />
    </ProgressPrimitive.Root>
  )
}

export { Progress }
