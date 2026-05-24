'use client'

import { useState, useEffect } from 'react'
import type { Category, LineItem, Provider } from '@/lib/types'
import { getCategoryLabel } from '@/lib/utils'

interface Props {
  initialItem?: LineItem
  defaultCategory?: Category
  monthId: string
  year: number
  month: number
  onSaved: (item: LineItem) => void
  onClose: () => void
}

const CATEGORIES: Category[] = ['income', 'savings', 'fixed', 'variable']
const PROVIDERS: { value: Provider; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'klarna', label: 'Klarna' },
  { value: 'paypal', label: 'PayPal' },
  { value: 'kreditkarte', label: 'Kreditkarte' },
]

export default function AddEditModal({ initialItem, defaultCategory, monthId, year, month, onSaved, onClose }: Props) {
  const isEdit = !!initialItem

  const [label, setLabel] = useState(initialItem?.label ?? '')
  const [amount, setAmount] = useState(initialItem ? String(initialItem.amount) : '')
  const [category, setCategory] = useState<Category>(initialItem?.category ?? defaultCategory ?? 'income')
  const [provider, setProvider] = useState<Provider>(initialItem?.provider ?? 'none')
  const [instalmentCurrent, setInstalmentCurrent] = useState(initialItem?.instalmentCurrent ? String(initialItem.instalmentCurrent) : '')
  const [instalmentTotal, setInstalmentTotal] = useState(initialItem?.instalmentTotal ? String(initialItem.instalmentTotal) : '')
  const [note, setNote] = useState(initialItem?.note ?? '')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Close on Escape
  useEffect(() => {
    function onKey(e: KeyboardEvent) { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    const parsedAmount = parseFloat(amount.replace(',', '.'))
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setError('Amount must be a positive number')
      return
    }

    setLoading(true)
    try {
      let actualMonthId = monthId

      // Lazily create the month if it doesn't exist yet
      if (!monthId) {
        const mRes = await fetch('/api/months', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ year, month }),
        })
        const mData = await mRes.json()
        if (!mRes.ok) { setError(mData.error ?? 'Failed to create month'); setLoading(false); return }
        actualMonthId = mData.id
      }

      const body: Record<string, unknown> = {
        label: label.trim(),
        amount: parsedAmount,
        category,
        provider,
        instalmentCurrent: instalmentCurrent ? parseInt(instalmentCurrent) : null,
        instalmentTotal: instalmentTotal ? parseInt(instalmentTotal) : null,
        note: note.trim() || null,
      }

      let res: Response
      if (isEdit) {
        res = await fetch(`/api/line-items/${initialItem!.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        })
      } else {
        body.monthId = actualMonthId
        res = await fetch('/api/line-items', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        })
      }

      const data = await res.json()
      if (!res.ok) { setError(data.error ?? 'Something went wrong'); setLoading(false); return }

      onSaved(data)
      onClose()
    } catch {
      setError('Something went wrong')
      setLoading(false)
    }
  }

  const inputStyle: React.CSSProperties = {
    background: 'var(--bg-page)',
    border: '1px solid var(--border)',
    borderRadius: 6,
    padding: '8px 10px',
    color: 'var(--text-primary)',
    fontSize: 14,
    outline: 'none',
    width: '100%',
  }

  const labelStyle: React.CSSProperties = {
    fontSize: 11,
    fontWeight: 500,
    color: 'var(--text-secondary)',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    marginBottom: 4,
  }

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 50,
          background: 'rgba(0,0,0,0.5)',
        }}
      />

      {/* Modal */}
      <div style={{
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        zIndex: 60,
        background: 'var(--bg-surface)',
        border: '1px solid var(--border)',
        borderRadius: 12,
        padding: 24,
        width: '100%',
        maxWidth: 440,
      }}>
        <h2 style={{ fontSize: 16, fontWeight: 500, marginBottom: 20, color: 'var(--text-primary)' }}>
          {isEdit ? 'Edit item' : 'Add item'}
        </h2>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Label */}
          <div>
            <p style={labelStyle}>Description</p>
            <input
              type="text"
              value={label}
              onChange={e => setLabel(e.target.value)}
              required
              autoFocus
              style={inputStyle}
            />
          </div>

          {/* Amount */}
          <div>
            <p style={labelStyle}>Amount (€)</p>
            <input
              type="text"
              inputMode="decimal"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              required
              placeholder="0,00"
              style={inputStyle}
            />
          </div>

          {/* Category */}
          <div>
            <p style={labelStyle}>Category</p>
            <div style={{ display: 'flex', gap: 6 }}>
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  style={{
                    flex: 1,
                    padding: '6px 4px',
                    borderRadius: 6,
                    border: '1px solid var(--border)',
                    background: category === cat ? 'var(--accent)' : 'var(--bg-page)',
                    color: category === cat ? '#fff' : 'var(--text-secondary)',
                    fontSize: 11,
                    cursor: 'pointer',
                    fontWeight: category === cat ? 500 : 400,
                  }}
                >
                  {getCategoryLabel(cat)}
                </button>
              ))}
            </div>
          </div>

          {/* Provider */}
          <div>
            <p style={labelStyle}>Provider</p>
            <select
              value={provider}
              onChange={e => setProvider(e.target.value as Provider)}
              style={{ ...inputStyle, appearance: 'none' }}
            >
              {PROVIDERS.map(p => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
          </div>

          {/* Instalment (only when provider is set) */}
          {provider !== 'none' && (
            <div style={{ display: 'flex', gap: 10 }}>
              <div style={{ flex: 1 }}>
                <p style={labelStyle}>Instalment current</p>
                <input
                  type="number"
                  min={1}
                  value={instalmentCurrent}
                  onChange={e => setInstalmentCurrent(e.target.value)}
                  placeholder="e.g. 1"
                  style={inputStyle}
                />
              </div>
              <div style={{ flex: 1 }}>
                <p style={labelStyle}>Instalment total</p>
                <input
                  type="number"
                  min={1}
                  value={instalmentTotal}
                  onChange={e => setInstalmentTotal(e.target.value)}
                  placeholder="e.g. 3"
                  style={inputStyle}
                />
              </div>
            </div>
          )}

          {/* Note */}
          <div>
            <p style={labelStyle}>Note (optional)</p>
            <input
              type="text"
              value={note}
              onChange={e => setNote(e.target.value)}
              style={inputStyle}
            />
          </div>

          {error && (
            <p style={{ color: 'var(--negative)', fontSize: 13 }}>{error}</p>
          )}

          <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                flex: 1,
                background: 'var(--bg-page)',
                border: '1px solid var(--border)',
                borderRadius: 6,
                padding: '9px 16px',
                color: 'var(--text-secondary)',
                fontSize: 14,
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              style={{
                flex: 1,
                background: 'var(--accent)',
                border: 'none',
                borderRadius: 6,
                padding: '9px 16px',
                color: '#fff',
                fontSize: 14,
                fontWeight: 500,
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.7 : 1,
              }}
            >
              {loading ? 'Saving…' : isEdit ? 'Save' : 'Add'}
            </button>
          </div>
        </form>
      </div>
    </>
  )
}
