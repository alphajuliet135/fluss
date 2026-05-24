import { formatEur, formatEurSigned } from '@/lib/utils'

interface Props {
  ytdNet: number
  avgIncome: number
  avgFixed: number
  avgVariable: number
}

export default function SummaryStrip({ ytdNet, avgIncome, avgFixed, avgVariable }: Props) {
  const stats = [
    { label: 'YTD NET', value: formatEurSigned(ytdNet), color: ytdNet >= 0 ? 'var(--positive)' : 'var(--negative)' },
    { label: 'AVG INCOME', value: formatEur(avgIncome), color: 'var(--text-primary)' },
    { label: 'AVG FIXED', value: formatEur(avgFixed), color: 'var(--text-primary)' },
    { label: 'AVG VARIABLE', value: formatEur(avgVariable), color: 'var(--text-primary)' },
  ]

  return (
    <div style={{
      display: 'flex',
      gap: 12,
      marginBottom: 24,
    }}>
      {stats.map(stat => (
        <div
          key={stat.label}
          style={{
            flex: 1,
            background: 'var(--bg-surface)',
            border: '1px solid var(--border)',
            borderRadius: 8,
            padding: '14px 16px',
          }}
        >
          <p style={{
            fontSize: 11,
            fontWeight: 500,
            letterSpacing: '0.5px',
            textTransform: 'uppercase',
            color: 'var(--text-secondary)',
            marginBottom: 6,
          }}>
            {stat.label}
          </p>
          <p style={{
            fontSize: 20,
            fontWeight: 500,
            color: stat.color,
            fontVariantNumeric: 'tabular-nums',
          }}>
            {stat.value}
          </p>
        </div>
      ))}
    </div>
  )
}
