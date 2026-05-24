'use client'

import { useEffect, useState } from 'react'

export default function ThemeToggle() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')

  useEffect(() => {
    const stored = localStorage.getItem('fluss-theme') as 'dark' | 'light' | null
    if (stored) setTheme(stored)
  }, [])

  function toggle() {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    localStorage.setItem('fluss-theme', next)
    document.documentElement.dataset.theme = next
    document.cookie = `fluss-theme=${next}; path=/; max-age=31536000`
  }

  return (
    <button
      onClick={toggle}
      style={{
        background: 'var(--bg-surface)',
        border: '1px solid var(--border)',
        borderRadius: 20,
        padding: '5px 12px',
        color: 'var(--text-secondary)',
        fontSize: 12,
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        whiteSpace: 'nowrap',
      }}
    >
      {theme === 'dark' ? '☀ Light' : '◑ Dark'}
    </button>
  )
}
