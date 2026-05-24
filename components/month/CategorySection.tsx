import { formatEur, getCategoryColor, getCategoryLabel, sumByCategory } from '@/lib/utils'
import type { Category, LineItem } from '@/lib/types'
import LineItemRow from './LineItemRow'

interface Props {
  category: Category
  items: LineItem[]
  onAdd: (category: Category) => void
  onEdit: (item: LineItem) => void
  onDelete: (id: string) => void
}

export default function CategorySection({ category, items, onAdd, onEdit, onDelete }: Props) {
  const total = sumByCategory(items, category)
  const color = getCategoryColor(category)
  const label = getCategoryLabel(category)

  return (
    <div style={{ marginBottom: 24 }}>
      {/* Section header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 2,
      }}>
        <span style={{
          fontSize: 11,
          fontWeight: 500,
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
          color,
        }}>
          {label}
        </span>
        <span style={{
          fontSize: 13,
          fontWeight: 500,
          color,
          fontVariantNumeric: 'tabular-nums',
        }}>
          {formatEur(total)}
        </span>
      </div>

      {/* Line items */}
      {items.map(item => (
        <LineItemRow
          key={item.id}
          item={item}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}

      {/* Add row */}
      <button
        onClick={() => onAdd(category)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          marginTop: items.length > 0 ? 6 : 8,
          background: 'none',
          border: 'none',
          color: 'var(--text-tertiary)',
          cursor: 'pointer',
          fontSize: 12,
          padding: '4px 0',
        }}
      >
        <span style={{ fontSize: 14, lineHeight: 1 }}>+</span>
        Add item
      </button>
    </div>
  )
}
