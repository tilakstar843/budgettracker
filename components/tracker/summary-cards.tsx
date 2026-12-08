'use client'

import { useState } from 'react'
import { Check, Pencil, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { formatINR, trackerActions } from '@/lib/expense-store'

type SummaryCardsProps = {
  budget: number
  spent: number
}

export function SummaryCards({ budget, spent }: SummaryCardsProps) {
  const remaining = budget - spent
  const rawPercent = budget > 0 ? (spent / budget) * 100 : spent > 0 ? 100 : 0
  const percent = Math.min(100, rawPercent)
  const isDanger = rawPercent > 80
  const isOver = remaining < 0

  return (
    <section aria-labelledby="summary-heading" className="flex flex-col gap-4">
      <h2 id="summary-heading" className="sr-only">
        Budget summary
      </h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <BudgetCard budget={budget} />
        <StatCard label="Total Spent" value={formatINR(spent)} />
        <StatCard
          label="Remaining Balance"
          value={formatINR(remaining)}
          tone={isOver ? 'danger' : remaining > 0 ? 'success' : 'default'}
          hint={isOver ? `Over budget by ${formatINR(Math.abs(remaining))}` : undefined}
        />
      </div>

      <div className="rounded-2xl border bg-card p-5">
        <div className="flex items-baseline justify-between gap-4">
          <p className="text-sm font-medium">Budget used</p>
          <p
            className={cn(
              'font-mono text-sm font-semibold tabular-nums',
              isDanger ? 'text-destructive' : 'text-foreground',
            )}
          >
            {budget > 0 ? `${rawPercent.toFixed(1)}%` : '—'}
          </p>
        </div>
        <div
          className="mt-3 h-3 w-full overflow-hidden rounded-full bg-muted"
          role="progressbar"
          aria-label="Budget used"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(percent)}
        >
          <div
            className={cn(
              'h-full rounded-full transition-[width,background-color] duration-500 ease-out',
              isDanger ? 'bg-destructive' : 'bg-primary',
            )}
            style={{ width: `${percent}%` }}
          />
        </div>
        <p className={cn('mt-2 text-xs leading-relaxed', isDanger ? 'text-destructive' : 'text-muted-foreground')}>
          {budget === 0
            ? 'Set a budget to start tracking how much you have left.'
            : isOver
              ? 'You have gone over your budget.'
              : isDanger
                ? 'Heads up — you have used more than 80% of your budget.'
                : 'You are on track. The bar turns red after 80%.'}
        </p>
      </div>
    </section>
  )
}

function StatCard({
  label,
  value,
  tone = 'default',
  hint,
}: {
  label: string
  value: string
  tone?: 'default' | 'success' | 'danger'
  hint?: string
}) {
  return (
    <div className="flex flex-col gap-1 rounded-2xl border bg-card p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p
        className={cn(
          'font-mono text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl',
          tone === 'success' && 'text-success',
          tone === 'danger' && 'text-destructive',
        )}
      >
        {value}
      </p>
      {hint && <p className="text-xs text-destructive">{hint}</p>}
    </div>
  )
}

function BudgetCard({ budget }: { budget: number }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')

  const startEdit = () => {
    setDraft(budget > 0 ? String(budget) : '')
    setEditing(true)
  }

  const save = (e: React.FormEvent) => {
    e.preventDefault()
    const value = Number(draft)
    if (!Number.isFinite(value) || value < 0) return
    trackerActions.setBudget(Math.round(value * 100) / 100)
    setEditing(false)
  }

  return (
    <div className="flex flex-col gap-1 rounded-2xl border bg-primary p-5 text-primary-foreground">
      <div className="flex items-center justify-between">
        <p className="text-sm opacity-80">Total Budget</p>
        {!editing && (
          <button
            type="button"
            onClick={startEdit}
            className="flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium opacity-90 transition-opacity hover:bg-primary-foreground/15 hover:opacity-100"
          >
            <Pencil className="size-3" aria-hidden="true" />
            {budget > 0 ? 'Edit' : 'Set'}
          </button>
        )}
      </div>
      {editing ? (
        <form onSubmit={save} className="flex items-center gap-2">
          <label htmlFor="budget-input" className="sr-only">
            Total budget in rupees
          </label>
          <div className="flex flex-1 items-center gap-1 rounded-lg bg-primary-foreground/15 px-3">
            <span className="font-mono text-lg" aria-hidden="true">
              ₹
            </span>
            <input
              id="budget-input"
              type="number"
              inputMode="decimal"
              min={0}
              step="0.01"
              autoFocus
              required
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              className="h-10 w-full min-w-0 bg-transparent font-mono text-lg tabular-nums outline-none placeholder:text-primary-foreground/50"
              placeholder="15000"
            />
          </div>
          <Button type="submit" size="icon" variant="secondary" aria-label="Save budget">
            <Check aria-hidden="true" />
          </Button>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            aria-label="Cancel"
            onClick={() => setEditing(false)}
            className="text-primary-foreground hover:bg-primary-foreground/15 hover:text-primary-foreground"
          >
            <X aria-hidden="true" />
          </Button>
        </form>
      ) : (
        <p className="font-mono text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">
          {formatINR(budget)}
        </p>
      )}
    </div>
  )
}
