import { describe, it, expect } from 'vitest'
import { formatEur, calcNet, sumByCategory } from './utils'
import type { LineItem } from './types'

describe('formatEur', () => {
  it('formats with German locale and € suffix', () => {
    expect(formatEur(1234.56)).toBe('1.234,56 €')
  })
  it('formats zero', () => {
    expect(formatEur(0)).toBe('0,00 €')
  })
  it('formats negative', () => {
    expect(formatEur(-323.08)).toBe('-323,08 €')
  })
})

describe('calcNet', () => {
  it('subtracts savings, fixed, variable from income', () => {
    expect(calcNet(3000, 200, 1000, 500)).toBe(1300)
  })
  it('returns negative when outgoings exceed income', () => {
    expect(calcNet(1000, 200, 800, 300)).toBe(-300)
  })
  it('returns zero for equal income and outgoings', () => {
    expect(calcNet(1000, 200, 500, 300)).toBe(0)
  })
})

describe('sumByCategory', () => {
  const items: LineItem[] = [
    { id: '1', monthId: 'm1', userId: 'u1', category: 'income', label: 'Salary', amount: 3000, provider: 'none', instalmentCurrent: null, instalmentTotal: null, note: null, createdAt: null },
    { id: '2', monthId: 'm1', userId: 'u1', category: 'fixed', label: 'Rent', amount: 1500, provider: 'none', instalmentCurrent: null, instalmentTotal: null, note: null, createdAt: null },
    { id: '3', monthId: 'm1', userId: 'u1', category: 'income', label: 'Bonus', amount: 500, provider: 'none', instalmentCurrent: null, instalmentTotal: null, note: null, createdAt: null },
  ]

  it('sums items for the given category', () => {
    expect(sumByCategory(items, 'income')).toBe(3500)
  })
  it('returns zero for empty category', () => {
    expect(sumByCategory(items, 'savings')).toBe(0)
  })
})
