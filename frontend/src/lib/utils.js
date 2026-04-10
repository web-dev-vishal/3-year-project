import { clsx } from "clsx"
import { twMerge } from "tailwind-merge"

/**
 * Combines tailwind classes and merges them intelligently.
 * Essential for building premium reusable UI components.
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

export const DESIGN_TOKENS = {
    colors: {
        primary: "#0EA5E9", // Sky 500
        accent: "#D946EF",  // Fuchsia 500
        background: "#000000",
        surface: "#0A0A0A",
        border: "rgba(255, 255, 255, 0.1)",
    },
    glass: "backdrop-blur-md bg-white/5 border border-white/10",
}
