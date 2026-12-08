'use client'

import { useSyncExternalStore } from 'react'

export const CATEGORIES = ['Food', 'Travel', 'Study', 'Shopping', 'Other'] as const
export type Category = (typeof CATEGORIES)[number]

export type Expense = {
  id: string
  title: string
  amount: number
  category: Category
  date: string
}

export type TrackerState = {
  budget: number
  expenses: Expense[]
}

const STORAGE_KEY = 'qet-data-v1'
const EMPTY_STATE: TrackerState = { budget: 0, expenses: [] }

let state: TrackerState | null = null
const listeners = new Set<() => void>()

function isExpense(value: unknown): value is Expense {
  if (!value || typeof value !== 'object') return false
  const e = value as Record<string, unknown>
  return (
    typeof e.id === 'string' &&
    typeof e.title === 'string' &&
    typeof e.amount === 'number' &&
    Number.isFinite(e.amount) &&
    typeof e.date === 'string' &&
    CATEGORIES.includes(e.category as Category)
  )
}

function readStorage(): TrackerState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return EMPTY_STATE
    const parsed = JSON.parse(raw) as Partial<TrackerState>
    return {
      budget:
        typeof parsed.budget === 'number' && parsed.budget >= 0 ? parsed.budget : 0,
      expenses: Array.isArray(parsed.expenses) ? parsed.expenses.filter(isExpense) : [],
    }
  } catch {
    return EMPTY_STATE
  }
}

function getSnapshot(): TrackerState {
  if (state === null) state = readStorage()
  return state
}

function getServerSnapshot(): TrackerState {
  return EMPTY_STATE
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      state = readStorage()
      listener()
    }
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

function setState(next: TrackerState) {
  state = next
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Storage can be full or disabled (private mode); keep the in-memory state.
  }
  listeners.forEach((l) => l())
}

function createId() {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export const trackerActions = {
  setBudget(budget: number) {
    setState({ ...getSnapshot(), budget: Math.max(0, budget) })
  },
  addExpense(expense: Omit<Expense, 'id'>) {
    const current = getSnapshot()
    setState({ ...current, expenses: [{ ...expense, id: createId() }, ...current.expenses] })
  },
  deleteExpense(id: string) {
    const current = getSnapshot()
    setState({ ...current, expenses: current.expenses.filter((e) => e.id !== id) })
  },
  loadDemo() {
    const today = new Date()
    const daysAgo = (n: number) => {
      const d = new Date(today)
      d.setDate(d.getDate() - n)
      return toDateInputValue(d)
    }
    const demo: Omit<Expense, 'id'>[] = [
      { title: 'Groceries – D-Mart', amount: 1840, category: 'Food', date: daysAgo(0) },
      { title: 'Metro card recharge', amount: 500, category: 'Travel', date: daysAgo(1) },
      { title: 'Data Structures textbook', amount: 649, category: 'Study', date: daysAgo(2) },
      { title: 'Lunch with friends', amount: 720, category: 'Food', date: daysAgo(3) },
      { title: 'Running shoes', amount: 2999, category: 'Shopping', date: daysAgo(4) },
      { title: 'Ola to airport', amount: 865, category: 'Travel', date: daysAgo(6) },
      { title: 'Online course subscription', amount: 1199, category: 'Study', date: daysAgo(8) },
      { title: 'Mobile recharge', amount: 299, category: 'Other', date: daysAgo(9) },
      { title: 'Chai & samosa', amount: 80, category: 'Food', date: daysAgo(10) },
      { title: 'Birthday gift', amount: 1250, category: 'Shopping', date: daysAgo(12) },
    ]
    setState({
      budget: 15000,
      expenses: demo.map((e) => ({ ...e, id: createId() })),
    })
  },
  reset() {
    setState(EMPTY_STATE)
  },
}

export function useTracker() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}

export function toDateInputValue(date: Date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
})

export function formatINR(value: number) {
  return inrFormatter.format(value)
}

export const CATEGORY_STYLES: Record<Category, { badge: string; bar: string; dot: string }> = {
  Food: { badge: 'bg-cat-food/12 text-cat-food ring-cat-food/25', bar: 'bg-cat-food', dot: 'bg-cat-food' },
  Travel: { badge: 'bg-cat-travel/12 text-cat-travel ring-cat-travel/25', bar: 'bg-cat-travel', dot: 'bg-cat-travel' },
  Study: { badge: 'bg-cat-study/12 text-cat-study ring-cat-study/25', bar: 'bg-cat-study', dot: 'bg-cat-study' },
  Shopping: { badge: 'bg-cat-shopping/12 text-cat-shopping ring-cat-shopping/25', bar: 'bg-cat-shopping', dot: 'bg-cat-shopping' },
  Other: { badge: 'bg-cat-other/12 text-cat-other ring-cat-other/25', bar: 'bg-cat-other', dot: 'bg-cat-other' },
}
