'use client'

import { formatEur } from '@/lib/utils'
import type { LineItem } from '@/lib/types'

const PROVIDER_COLORS: Record<string, string> = {
  klarna: '#ff69b4',
  paypal: '#0070ba',
  kreditkarte: 'var(--amber)',
}

interface Props {
  item: LineItem
  onEdit: (item: LineItem) => void
  onDelete: (id: string) => void
}

export default function LineItemRow({ item, onEdit, onDelete }: Props) {
  const showProvider = item.provider !== 'none'
  const showInstalment = item.instalmentTotal != null

  async function handleDelete() {
    if (!confirm(`Delete "${item.label}"?`)) return
    await fetch(`/api/line-items/${item.id}`, { method: 'DELETE' })
    onDelete(item.id)
  }

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        padding: '8px 0',
        borderTop: '1px solid var(--border)',
        gap: 8,
      }}
    >
      {/* Label + badges */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 13, color: 'var(--text-primary)' }}>{item.label}</span>

        {showProvider && (
          <span style={{
            fontSize: 10,
            fontWeight: 500,
            textTransform: 'uppercase',
            letterSpacing: '0.4px',
            padding: '2px 6px',
            borderRadius: 10,
            background: `${PROVIDER_COLORS[item.provider] ?? 'var(--accent)'}22`,
            color: PROVIDER_COLORS[item.provider] ?? 'var(--accent)',
          }}>
            {item.provider}
          </span>
        )}

        {showInstalment && (
          <span style={{ fontSize: 11, color: 'var(--text-secondary)', fontVariantNumeric: 'tabular-nums' }}>
            {item.instalmentCurrent}/{item.instalmentTotal}
          </span>
        )}
      </div>

      {/* Amount */}
      <span style={{
        fontSize: 13,
        color: 'var(--text-primary)',
        fontVariantNumeric: 'tabular-nums',
        whiteSpace: 'nowrap',
      }}>
        {formatEur(item.amount)}
      </span>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 4 }}>
        <button
          onClick={() => onEdit(item)}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--text-tertiary)',
            cursor: 'pointer',
            fontSize: 13,
            padding: '2px 4px',
            borderRadius: 4,
          }}
          title="Edit"
        >
          ✎
        </button>
        <button
          onClick={handleDelete}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--text-tertiary)',
            cursor: 'pointer',
            fontSize: 13,
            padding: '2px 4px',
            borderRadius: 4,
          }}
          title="Delete"
        >
          ✕
        </button>
      </div>
    </div>
  )
}
