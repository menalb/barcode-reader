import type { ReactNode } from 'react'
import { ThemeToggle } from './ThemeToggle'

export function CenteredMessage({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center px-6 text-center">
      <div className="absolute right-6 top-6">
        <ThemeToggle />
      </div>
      {children}
    </div>
  )
}
