'use client'

import { useTracker } from '@/lib/expense-store'
import { CategoryBreakdown } from './category-breakdown'
import { ExpenseForm } from './expense-form'
import { ExpenseHistory } from './expense-history'
import { SummaryCards } from './summary-cards'
import { TrackerHeader } from './tracker-header'

export function ExpenseTracker() {
  const { budget, expenses } = useTracker()
  const spent = expenses.reduce((sum, e) => sum + e.amount, 0)

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-10">
      <TrackerHeader />
      <SummaryCards budget={budget} spent={spent} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
        <div className="flex flex-col gap-6">
          <ExpenseForm />
          <CategoryBreakdown expenses={expenses} spent={spent} />
        </div>
        <ExpenseHistory expenses={expenses} />
      </div>
    </main>
  )
}
