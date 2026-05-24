'use client'

import { useCallback, useEffect, useState } from 'react'
import { calcNet, formatEur, formatEurSigned, sumByCategory } from '@/lib/utils'
import type { Category, LineItem } from '@/lib/types'
import CategorySection from './CategorySection'
import AddEditModal from './AddEditModal'

interface Props {
  year: number
  month: number
  monthId: string | null
  initialItems: LineItem[]
}

const CATEGORY_ORDER: Category[] = ['income', 'savings', 'fixed', 'variable']

export default function MonthDetail({ year, month, monthId: initialMonthId, initialItems }: Props) {
  const [items, setItems] = useState<LineItem[]>(initialItems)
  const [monthId, setMonthId] = useState<string | null>(initialMonthId)
  const [editingItem, setEditingItem] = useState<LineItem | null>(null)
  const [addingCategory, setAddingCategory] = useState<Category | null>(null)

  // Listen for the topbar + button
  useEffect(() => {
    function onAddItem() { setAddingCategory('income') }
    window.addEventListener('fluss:add-item', onAddItem)
    return () => window.removeEventListener('fluss:add-item', onAddItem)
  }, [])

  async function refreshItems(mId: string) {
    const res = await fetch(`/api/line-items?monthId=${mId}`)
    if (res.ok) {
      const data = await res.json()
      setItems(data)
    }
  }

  async function ensureMonthId(): Promise<string> {
    if (monthId) return monthId
    const res = await fetch('/api/months', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ year, month }),
    })
    const data = await res.json()
    setMonthId(data.id)
    return data.id
  }

  function handleSaved(item: LineItem) {
    const mId = item.monthId
    if (!monthId) setMonthId(mId)
    refreshItems(mId)
  }

  function handleDelete(id: string) {
    setItems(prev => prev.filter(i => i.id !== id))
  }

  const income = sumByCategory(items, 'income')
  const savings = sumByCategory(items, 'savings')
  const fixed = sumByCategory(items, 'fixed')
  const variable = sumByCategory(items, 'variable')
  const net = calcNet(income, savings, fixed, variable)

  const openAdd = useCallback(async (cat: Category) => {
    // Ensure month exists before opening modal so monthId is available
    const mId = await ensureMonthId()
    setMonthId(mId)
    setAddingCategory(cat)
  }, [monthId, year, month])

  return (
    <>
      {/* Net cashflow KPI */}
      <div style={{ textAlign: 'center', marginBottom: 32 }}>
        <p style={{
          fontSize: 11,
          fontWeight: 500,
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
          color: 'var(--text-secondary)',
          marginBottom: 6,
        }}>
          Net cashflow
        </p>
        <p style={{
          fontSize: 40,
          fontWeight: 500,
          color: net >= 0 ? 'var(--positive)' : 'var(--negative)',
          fontVariantNumeric: 'tabular-nums',
          letterSpacing: '-1px',
        }}>
          {formatEurSigned(net)}
        </p>
      </div>

      {/* Category sections */}
      <div style={{ maxWidth: 600, margin: '0 auto' }}>
        {CATEGORY_ORDER.map(cat => (
          <CategorySection
            key={cat}
            category={cat}
            items={items.filter(i => i.category === cat)}
            onAdd={openAdd}
            onEdit={setEditingItem}
            onDelete={handleDelete}
          />
        ))}
      </div>

      {/* Add modal */}
      {addingCategory && monthId && (
        <AddEditModal
          defaultCategory={addingCategory}
          monthId={monthId}
          year={year}
          month={month}
          onSaved={handleSaved}
          onClose={() => setAddingCategory(null)}
        />
      )}

      {/* Edit modal */}
      {editingItem && monthId && (
        <AddEditModal
          initialItem={editingItem}
          monthId={monthId}
          year={year}
          month={month}
          onSaved={handleSaved}
          onClose={() => setEditingItem(null)}
        />
      )}
    </>
  )
}
