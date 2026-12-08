'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CATEGORIES, type Category, toDateInputValue, trackerActions } from '@/lib/expense-store'

const fieldClass =
  'h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30'

export function ExpenseForm() {
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState<Category>('Food')
  const [date, setDate] = useState(() => toDateInputValue(new Date()))
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = title.trim()
    const value = Number(amount)
    if (!trimmed) return setError('Please enter a title.')
    if (!Number.isFinite(value) || value <= 0) return setError('Amount must be greater than 0.')
    if (!date) return setError('Please pick a date.')

    trackerActions.addExpense({
      title: trimmed.slice(0, 80),
      amount: Math.round(value * 100) / 100,
      category,
      date,
    })
    setTitle('')
    setAmount('')
    setError(null)
  }

  return (
    <section aria-labelledby="add-expense-heading" className="rounded-2xl border bg-card p-5">
      <h2 id="add-expense-heading" className="text-base font-semibold">
        Add Expense
      </h2>
      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4" noValidate>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="expense-title" className="text-sm font-medium">
            Expense Title
          </label>
          <input
            id="expense-title"
            className={fieldClass}
            value={title}
            maxLength={80}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Coffee with team"
            autoComplete="off"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="expense-amount" className="text-sm font-medium">
              Amount (₹)
            </label>
            <input
              id="expense-amount"
              type="number"
              inputMode="decimal"
              min={0}
              step="0.01"
              className={`${fieldClass} font-mono tabular-nums`}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="expense-date" className="text-sm font-medium">
              Date
            </label>
            <input
              id="expense-date"
              type="date"
              className={fieldClass}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
        </div>

        <fieldset className="flex flex-col gap-1.5">
          <legend className="mb-1.5 text-sm font-medium">Category</legend>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <label key={c} className="cursor-pointer">
                <input
                  type="radio"
                  name="category"
                  value={c}
                  checked={category === c}
                  onChange={() => setCategory(c)}
                  className="peer sr-only"
                />
                <span className="inline-flex h-8 items-center rounded-full border px-3 text-sm text-muted-foreground transition-colors peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:ring-3 peer-focus-visible:ring-ring/40 hover:text-foreground">
                  {c}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}

        <Button type="submit" size="lg" className="w-full">
          <Plus data-icon="inline-start" aria-hidden="true" />
          Add Expense
        </Button>
      </form>
    </section>
  )
}
