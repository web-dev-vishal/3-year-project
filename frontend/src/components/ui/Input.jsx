import React from "react"
import { cn } from "../../lib/utils"

const Input = React.forwardRef(({ className, type = "text", label, error, icon: Icon, ...props }, ref) => {
  return (
    <div className="w-full space-y-1.5 group">
      {label && (
        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider group-focus-within:text-primary transition-colors">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {Icon && (
          <div className="absolute left-4 text-gray-600 group-focus-within:text-primary transition-colors z-10">
            <Icon size={18} />
          </div>
        )}
        <input
          type={type}
          className={cn(
            "w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3.5 text-white text-sm outline-none transition-all duration-200",
            "placeholder:text-gray-700 focus:border-primary/50 focus:bg-white/[0.07] focus:ring-1 focus:ring-primary/20",
            error ? "border-red-500/40 focus:border-red-500/60" : "",
            Icon ? "pl-11" : "",
            className
          )}
          ref={ref}
          {...props}
        />
      </div>
      {error && <p className="text-xs text-red-400 px-1">{error}</p>}
    </div>
  )
})

Input.displayName = "Input"
export { Input }
