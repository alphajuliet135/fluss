'use client'

import { useRouter } from 'next/navigation'
import { formatEur, formatEurSigned, getCategoryColor, MONTH_NAMES } from '@/lib/utils'
import type { MonthSummary } from '@/lib/types'

interface Props {
  year: number
  summary: MonthSummary
  isFuture: boolean
}

export default function MonthCell({ year, summary, isFuture }: Props) {
  const router = useRouter()
  const { month, income, savings, fixed, variable, net, hasData } = summary

  const total = income + savings + fixed + variable
  const segments = total > 0 ? [
    { flex: income / total, color: 'var(--positive)' },
    { flex: fixed / total, color: 'var(--amber)' },
    { flex: variable / total, color: 'var(--text-secondary)' },
    { flex: savings / total, color: 'var(--accent)' },
  ] : []

  const rows = [
    { label: 'Income', value: income, color: 'var(--positive)' },
    { label: 'Fixed', value: fixed, color: 'var(--amber)' },
    { label: 'Variable', value: variable, color: 'var(--text-secondary)' },
    { label: 'Savings', value: savings, color: 'var(--accent)' },
  ]

  return (
    <div
      onClick={() => router.push(`/${year}/${month}`)}
      style={{
        background: 'var(--bg-surface)',
        border: '1px solid var(--border)',
        borderRadius: 8,
        padding: '12px 14px 0',
        cursor: 'pointer',
        opacity: isFuture ? 0.4 : 1,
        transition: 'border-color 100ms',
        overflow: 'hidden',
      }}
      onMouseEnter={e => {
        if (!isFuture) (e.currentTarget as HTMLElement).style.borderColor = 'var(--accent)'
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'
      }}
    >
      {/* Header row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 }}>
        <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>
          {MONTH_NAMES[month - 1]}
        </span>
        <span style={{
          fontSize: 13,
          fontWeight: 500,
          color: !hasData ? 'var(--text-tertiary)' : net >= 0 ? 'var(--positive)' : 'var(--negative)',
          fontVariantNumeric: 'tabular-nums',
        }}>
          {hasData ? formatEurSigned(net) : '—'}
        </span>
      </div>

      {/* Category micro-rows */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 3, marginBottom: 10 }}>
        {rows.map(row => (
          <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{row.label}</span>
            <span style={{
              fontSize: 11,
              color: hasData ? row.color : 'var(--text-tertiary)',
              fontVariantNumeric: 'tabular-nums',
            }}>
              {hasData ? formatEur(row.value) : '—'}
            </span>
          </div>
        ))}
      </div>

      {/* Proportional colour bar */}
      <div style={{ display: 'flex', height: 3, overflow: 'hidden' }}>
        {segments.map((seg, i) => (
          <div key={i} style={{ flex: seg.flex, background: seg.color }} />
        ))}
        {segments.length === 0 && (
          <div style={{ flex: 1, background: 'var(--border)' }} />
        )}
      </div>
    </div>
  )
}
