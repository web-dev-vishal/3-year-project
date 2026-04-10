import React from "react"
import { motion } from "framer-motion"
import { cn } from "../../lib/utils"

const GlassCard = React.forwardRef(({ className, children, animate = true, hover = false, ...props }, ref) => {
  const containerProps = animate
    ? { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.4, ease: "easeOut" } }
    : {}

  return (
    <motion.div
      ref={ref}
      className={cn(
        "bg-white/[0.03] backdrop-blur-2xl border border-white/[0.07] rounded-2xl",
        hover && "hover:bg-white/[0.05] hover:border-white/[0.12] transition-all duration-300",
        className
      )}
      {...containerProps}
      {...props}
    >
      {children}
    </motion.div>
  )
})

GlassCard.displayName = "GlassCard"
export { GlassCard }
