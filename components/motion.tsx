"use client"

import { motion, type MotionProps } from "framer-motion"
import { cn } from "@/lib/utils"

interface FadeInProps extends MotionProps {
  children: React.ReactNode
  className?: string
  delay?: number
}

export function FadeIn({ children, className, delay = 0, ...props }: FadeInProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3, delay }}
      className={cn("", className)}
      {...props}
    >
      {children}
    </motion.div>
  )
}

interface SlideUpProps extends MotionProps {
  children: React.ReactNode
  className?: string
  delay?: number
}

export function SlideUp({ children, className, delay = 0, ...props }: SlideUpProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
      className={cn("", className)}
      {...props}
    >
      {children}
    </motion.div>
  )
} 