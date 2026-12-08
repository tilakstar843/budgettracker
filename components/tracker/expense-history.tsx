'use client'

import { useState } from 'react'
import { Receipt, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  CATEGORIES,
  CATEGORY_STYLES,
  type Category,
  type Expense,
  formatINR,
  trackerActions,
} from '@/lib/expense-store'

type Filter = 'All' | Category
const FILTERS: Filter[] = ['All', ...CATEGORIES]

const dateFormatter = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

function formatDate(value: string) {
  const [y, m, d] = value.split('-').map(Number)
  if (!y || !m || !d) return value
  return dateFormatter.format(new Date(y, m - 1, d))
}

export function ExpenseHistory({ expenses }: { expenses: Expense[] }) {
  const [filter, setFilter] = useState<Filter>('All')

  const visible = expenses
    .filter((e) => filter === 'All' || e.category === filter)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
  const visibleTotal = visible.reduce((sum, e) => sum + e.amount, 0)

  return (
    <section aria-labelledby="history-heading" className="flex flex-col rounded-2xl border bg-card p-5">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="history-heading" className="text-base font-semibold">
          Expense History
        </h2>
        <p className="text-sm text-muted-foreground">
          {visible.length} {visible.length === 1 ? 'item' : 'items'} ·{' '}
          <span className="font-mono tabular-nums text-foreground">{formatINR(visibleTotal)}</span>
        </p>
      </div>

      <div className="mt-4 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter by category">
        {FILTERS.map((f) => {
          const count = f === 'All' ? expenses.length : expenses.filter((e) => e.category === f).length
          const active = filter === f
          return (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              aria-pressed={active}
              className={cn(
                'inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-sm transition-colors',
                active
                  ? 'border-foreground bg-foreground text-background'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              {f !== 'All' && (
                <span className={cn('size-2 rounded-full', CATEGORY_STYLES[f].dot)} aria-hidden="true" />
              )}
              {f}
              <span className={cn('font-mono text-xs tabular-nums', active ? 'opacity-70' : 'opacity-60')}>
                {count}
              </span>
            </button>
          )
        })}
      </div>

      {visible.length === 0 ? (
        <div className="mt-6 flex flex-1 flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-6 py-12 text-center">
          <Receipt className="size-6 text-muted-foreground" aria-hidden="true" />
          <p className="text-sm font-medium">
            {expenses.length === 0 ? 'No expenses yet' : `No ${filter} expenses`}
          </p>
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground text-pretty">
            {expenses.length === 0
              ? 'Add your first expense or load the demo data to see how it works.'
              : 'Try another category filter.'}
          </p>
        </div>
      ) : (
        <ul className="mt-4 flex flex-col divide-y">
          {visible.map((e) => (
            <li key={e.id} className="flex items-center gap-3 py-3 animate-in fade-in-0 slide-in-from-top-1">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{e.title}</p>
                <div className="mt-1 flex items-center gap-2">
                  <span
                    className={cn(
                      'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset',
                      CATEGORY_STYLES[e.category].badge,
                    )}
                  >
                    {e.category}
                  </span>
                  <time dateTime={e.date} className="text-xs text-muted-foreground">
                    {formatDate(e.date)}
                  </time>
                </div>
              </div>
              <p className="font-mono text-sm font-semibold tabular-nums">{formatINR(e.amount)}</p>
              <button
                type="button"
                onClick={() => trackerActions.deleteExpense(e.id)}
                aria-label={`Delete ${e.title}`}
                className="flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none"
              >
                <Trash2 className="size-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
