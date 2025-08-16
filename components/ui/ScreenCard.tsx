import { cn } from "@/lib/utils"

interface ScreenCardProps {
  children: React.ReactNode
  className?: string
}

export function ScreenCard({ children, className }: ScreenCardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl bg-card border border-border shadow-sm",
        "p-6 space-y-4",
        className
      )}
    >
      {children}
    </div>
  )
} 