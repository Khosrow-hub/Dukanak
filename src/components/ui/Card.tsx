import { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  className?: string
}

export function Card({ children, className = '' }: CardProps) {
  return (
    <div
      className={`bg-white dark:bg-ink-dark rounded-2xl border border-slate-mid/15 shadow-sm p-4 ${className}`}
    >
      {children}
    </div>
  )
}