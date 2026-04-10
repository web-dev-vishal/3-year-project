import React from "react"
import { cn } from "../../lib/utils"

function Skeleton({ className, ...props }) {
  return (
    <div
      className={cn("shimmer rounded-xl bg-white/[0.04]", className)}
      {...props}
    />
  )
}

export { Skeleton }
