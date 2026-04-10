import React from "react"
import { motion } from "framer-motion"
import { cn } from "../../lib/utils"

const Button = React.forwardRef(({
  className,
  variant = "primary",
  size = "md",
  isLoading,
  loading,
  type = "button",
  children,
  ...props
}, ref) => {
  const variants = {
    primary: "bg-gradient-to-r from-primary to-accent text-white shadow-lg hover:opacity-90",
    secondary: "bg-white/5 text-white border border-white/10 hover:bg-white/10 hover:border-white/20",
    ghost: "bg-transparent text-gray-400 hover:text-white hover:bg-white/5",
    danger: "bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 hover:text-red-300",
    white: "bg-white text-black hover:bg-gray-100 shadow-xl",
  }

  const sizes = {
    sm: "px-3 py-1.5 text-xs rounded-lg",
    md: "px-5 py-2.5 text-sm rounded-xl",
    lg: "px-8 py-3.5 text-base rounded-2xl",
  }

  const isLoadingState = isLoading || loading

  return (
    <motion.button
      ref={ref}
      type={type}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      className={cn(
        "inline-flex items-center justify-center font-semibold transition-all duration-200 disabled:opacity-40 disabled:pointer-events-none cursor-pointer",
        variants[variant],
        sizes[size],
        className
      )}
      disabled={isLoadingState || props.disabled}
      {...props}
    >
      {isLoadingState && (
        <div className="mr-2 h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent shrink-0" />
      )}
      {children}
    </motion.button>
  )
})

Button.displayName = "Button"
export { Button }
