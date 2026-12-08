import { CATEGORIES, CATEGORY_STYLES, type Expense, formatINR } from '@/lib/expense-store'

export function CategoryBreakdown({ expenses, spent }: { expenses: Expense[]; spent: number }) {
  const totals = CATEGORIES.map((category) => {
    const total = expenses.filter((e) => e.category === category).reduce((sum, e) => sum + e.amount, 0)
    return { category, total, percent: spent > 0 ? (total / spent) * 100 : 0 }
  }).sort((a, b) => b.total - a.total)

  return (
    <section aria-labelledby="breakdown-heading" className="rounded-2xl border bg-card p-5">
      <h2 id="breakdown-heading" className="text-base font-semibold">
        Spending by Category
      </h2>
      <p className="text-sm text-muted-foreground">Share of total spent</p>

      <ul className="mt-5 flex flex-col gap-4">
        {totals.map(({ category, total, percent }) => (
          <li key={category} className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="flex items-center gap-2 font-medium">
                <span className={`size-2.5 rounded-full ${CATEGORY_STYLES[category].dot}`} aria-hidden="true" />
                {category}
              </span>
              <span className="font-mono tabular-nums text-muted-foreground">
                {formatINR(total)}
                <span className="ml-2 inline-block w-12 text-right font-semibold text-foreground">
                  {percent.toFixed(0)}%
                </span>
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-muted" aria-hidden="true">
              <div
                className={`h-full rounded-full transition-[width] duration-500 ease-out ${CATEGORY_STYLES[category].bar}`}
                style={{ width: `${percent}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
