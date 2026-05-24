'use client'

import { useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import Link from 'next/link'
import SettingsPanel from './SettingsPanel'
import { MONTH_NAMES } from '@/lib/utils'

interface Props {
  user: { email: string; name: string | null }
  currentYear: number
}

export default function Topbar({ user, currentYear }: Props) {
  const pathname = usePathname()
  const router = useRouter()
  const [settingsOpen, setSettingsOpen] = useState(false)

  // Detect month route: /2026/4
  const monthMatch = pathname.match(/^\/(\d{4})\/(\d{1,2})$/)
  const yearMatch = pathname.match(/^\/(\d{4})$/)

  const activeYear = monthMatch
    ? parseInt(monthMatch[1])
    : yearMatch
    ? parseInt(yearMatch[1])
    : currentYear

  const activeMonth = monthMatch ? parseInt(monthMatch[2]) : null

  const years = [currentYear, currentYear - 1, currentYear - 2]

  function prevMonth() {
    if (!activeMonth) return
    if (activeMonth === 1) {
      router.push(`/${activeYear - 1}/12`)
    } else {
      router.push(`/${activeYear}/${activeMonth - 1}`)
    }
  }

  function nextMonth() {
    if (!activeMonth) return
    if (activeMonth === 12) {
      router.push(`/${activeYear + 1}/1`)
    } else {
      router.push(`/${activeYear}/${activeMonth + 1}`)
    }
  }

  return (
    <header style={{
      background: 'var(--bg-topbar)',
      borderBottom: '1px solid var(--border)',
      height: 48,
      display: 'flex',
      alignItems: 'center',
      padding: '0 20px',
      gap: 16,
      position: 'sticky',
      top: 0,
      zIndex: 30,
      flexShrink: 0,
    }}>
      {/* Logo */}
      <Link href={`/${currentYear}`} style={{ textDecoration: 'none' }}>
        <span style={{ fontSize: 18, fontWeight: 500, color: 'var(--text-primary)', letterSpacing: '-0.3px' }}>
          fl<span style={{ color: 'var(--accent)' }}>uss</span>
        </span>
      </Link>

      {/* Year tabs */}
      <div style={{ display: 'flex', gap: 4, flex: 1 }}>
        {years.map(year => (
          <Link
            key={year}
            href={`/${year}`}
            style={{
              padding: '4px 12px',
              borderRadius: 20,
              fontSize: 13,
              fontWeight: 500,
              color: activeYear === year ? 'var(--text-primary)' : 'var(--text-secondary)',
              background: activeYear === year ? 'var(--bg-surface)' : 'transparent',
              border: activeYear === year ? '1px solid var(--border)' : '1px solid transparent',
              textDecoration: 'none',
              transition: 'color 100ms',
            }}
          >
            {year}
          </Link>
        ))}
      </div>

      {/* Month nav (only on month detail pages) */}
      {activeMonth && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            onClick={prevMonth}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              fontSize: 16,
              padding: '0 4px',
            }}
          >
            ‹
          </button>
          <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>
            {MONTH_NAMES[activeMonth - 1]} {activeYear}
          </span>
          <button
            onClick={nextMonth}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              fontSize: 16,
              padding: '0 4px',
            }}
          >
            ›
          </button>
        </div>
      )}

      {/* Right actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {activeMonth && (
          <button
            id="topbar-add-btn"
            style={{
              background: 'var(--accent)',
              border: 'none',
              borderRadius: 6,
              color: '#fff',
              width: 28,
              height: 28,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              fontSize: 18,
              fontWeight: 400,
            }}
            onClick={() => {
              // Dispatch a custom event that MonthDetail listens to
              window.dispatchEvent(new CustomEvent('fluss:add-item'))
            }}
          >
            +
          </button>
        )}

        {/* Settings gear */}
        <button
          onClick={() => setSettingsOpen(v => !v)}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            fontSize: 16,
            padding: '4px',
            borderRadius: 6,
          }}
        >
          ⚙
        </button>
      </div>

      {settingsOpen && (
        <SettingsPanel
          user={user}
          currentYear={activeYear}
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </header>
  )
}
