'use client'

import { Moon, RotateCcw, Sparkles, Sun, Wallet } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { trackerActions } from '@/lib/expense-store'

function toggleTheme() {
  const root = document.documentElement
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
  const isDark = root.classList.contains('dark') || (!root.classList.contains('light') && prefersDark)
  const next = isDark ? 'light' : 'dark'
  root.classList.remove('dark', 'light')
  root.classList.add(next)
  try {
    localStorage.setItem('qet-theme', next)
  } catch {}
}

export function TrackerHeader() {
  const handleReset = () => {
    if (window.confirm('Reset everything? This deletes your budget and all expenses.')) {
      trackerActions.reset()
    }
  }

  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <div className="flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <Wallet className="size-5" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-balance sm:text-2xl">
            Quick Expense & Budget Tracker
          </h1>
          <p className="text-sm text-muted-foreground">Saved privately in this browser.</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" onClick={() => trackerActions.loadDemo()}>
          <Sparkles data-icon="inline-start" aria-hidden="true" />
          Load Demo Data
        </Button>
        <Button variant="outline" onClick={handleReset} className="text-destructive hover:text-destructive">
          <RotateCcw data-icon="inline-start" aria-hidden="true" />
          Reset All
        </Button>
        <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Toggle color theme">
          <Sun className="hidden dark:block" aria-hidden="true" />
          <Moon className="block dark:hidden" aria-hidden="true" />
        </Button>
      </div>
    </header>
  )
}
