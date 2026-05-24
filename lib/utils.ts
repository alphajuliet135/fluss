import type { Category, LineItem } from './types'

export function formatEur(amount: number): string {
  return amount.toLocaleString('de-DE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }) + ' €'
}

export function formatEurSigned(amount: number): string {
  const prefix = amount > 0 ? '+' : ''
  return prefix + formatEur(amount)
}

export function calcNet(income: number, savings: number, fixed: number, variable: number): number {
  return income - savings - fixed - variable
}

export function sumByCategory(items: LineItem[], category: Category): number {
  return items
    .filter(i => i.category === category)
    .reduce((sum, i) => sum + i.amount, 0)
}

export function getCategoryColor(category: Category): string {
  const map: Record<Category, string> = {
    income: 'var(--positive)',
    fixed: 'var(--amber)',
    variable: 'var(--text-secondary)',
    savings: 'var(--accent)',
  }
  return map[category]
}

export function getCategoryLabel(category: Category): string {
  const map: Record<Category, string> = {
    income: 'Income',
    savings: 'Savings',
    fixed: 'Fixed costs',
    variable: 'Variable costs',
  }
  return map[category]
}

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]
