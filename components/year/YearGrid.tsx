'use client'

import MonthCell from './MonthCell'
import type { MonthSummary } from '@/lib/types'

interface Props {
  year: number
  summaries: MonthSummary[]
  currentYear: number
  currentMonth: number
}

const QUARTERS = [
  { label: 'Q1', months: [1, 2, 3] },
  { label: 'Q2', months: [4, 5, 6] },
  { label: 'Q3', months: [7, 8, 9] },
  { label: 'Q4', months: [10, 11, 12] },
]

export default function YearGrid({ year, summaries, currentYear, currentMonth }: Props) {
  const summaryMap = new Map(summaries.map(s => [s.month, s]))
  const nowKey = currentYear * 100 + currentMonth

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {QUARTERS.map(quarter => (
        <div key={quarter.label}>
          <p style={{
            fontSize: 11,
            fontWeight: 500,
            color: 'var(--text-secondary)',
            letterSpacing: '0.5px',
            textTransform: 'uppercase',
            marginBottom: 8,
          }}>
            {quarter.label}
          </p>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 8,
          }}>
            {quarter.months.map(m => {
              const summary = summaryMap.get(m) ?? {
                month: m, income: 0, savings: 0, fixed: 0, variable: 0, net: 0, hasData: false,
              }
              const isFuture = year * 100 + m > nowKey
              return (
                <MonthCell
                  key={m}
                  year={year}
                  summary={summary}
                  isFuture={isFuture}
                />
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
