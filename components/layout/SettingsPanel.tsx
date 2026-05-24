'use client'

import { signOut } from 'next-auth/react'
import ThemeToggle from './ThemeToggle'

interface Props {
  user: { email: string; name: string | null }
  onClose: () => void
  currentYear: number
}

export default function SettingsPanel({ user, onClose, currentYear }: Props) {
  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 40,
        }}
      />

      {/* Panel */}
      <div style={{
        position: 'fixed',
        top: 52,
        right: 16,
        zIndex: 50,
        background: 'var(--bg-surface)',
        border: '1px solid var(--border)',
        borderRadius: 10,
        padding: 16,
        width: 240,
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
      }}>
        {/* User info */}
        <div>
          <p style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>
            {user.name || user.email}
          </p>
          {user.name && (
            <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
              {user.email}
            </p>
          )}
        </div>

        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}>
          <p style={{ fontSize: 11, color: 'var(--text-secondary)', fontWeight: 500, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Theme
          </p>
          <ThemeToggle />
        </div>

        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}>
          <p style={{ fontSize: 11, color: 'var(--text-secondary)', fontWeight: 500, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Export
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <a
              href={`/api/export/xlsx?year=${currentYear}`}
              style={{ fontSize: 13, color: 'var(--accent)', textDecoration: 'none' }}
            >
              Download {currentYear} (xlsx)
            </a>
            <a
              href="/api/export/xlsx"
              style={{ fontSize: 13, color: 'var(--accent)', textDecoration: 'none' }}
            >
              Download all years (xlsx)
            </a>
            <a
              href="/api/export/json"
              style={{ fontSize: 13, color: 'var(--accent)', textDecoration: 'none' }}
            >
              Full backup (JSON)
            </a>
          </div>
        </div>

        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}>
          <button
            onClick={() => signOut({ callbackUrl: '/login' })}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--negative)',
              fontSize: 13,
              cursor: 'pointer',
              padding: 0,
            }}
          >
            Sign out
          </button>
        </div>
      </div>
    </>
  )
}
