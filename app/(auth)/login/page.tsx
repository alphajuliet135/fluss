import { redirect } from 'next/navigation'
import { auth, signIn } from '@/lib/auth'
import { db } from '@/server/db'

export default async function LoginPage() {
  const session = await auth()
  if (session) redirect('/')

  const userCount = await db.query.users.findFirst()
  if (!userCount) redirect('/signup')

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--bg-page)',
    }}>
      <div style={{
        width: '100%',
        maxWidth: 360,
        padding: '0 24px',
      }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <h1 style={{
            fontSize: 28,
            fontWeight: 500,
            letterSpacing: '-0.5px',
            color: 'var(--text-primary)',
          }}>
            fl<span style={{ color: 'var(--accent)' }}>uss</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: 6, fontSize: 13 }}>
            Sign in to your account
          </p>
        </div>

        <form
          action={async (formData: FormData) => {
            'use server'
            await signIn('credentials', {
              email: formData.get('email'),
              password: formData.get('password'),
              redirectTo: '/',
            })
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 500 }}>
              Email
            </label>
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              style={{
                background: 'var(--bg-surface)',
                border: '1px solid var(--border)',
                borderRadius: 6,
                padding: '10px 12px',
                color: 'var(--text-primary)',
                fontSize: 14,
                outline: 'none',
                width: '100%',
              }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 500 }}>
              Password
            </label>
            <input
              name="password"
              type="password"
              required
              autoComplete="current-password"
              style={{
                background: 'var(--bg-surface)',
                border: '1px solid var(--border)',
                borderRadius: 6,
                padding: '10px 12px',
                color: 'var(--text-primary)',
                fontSize: 14,
                outline: 'none',
                width: '100%',
              }}
            />
          </div>

          <button
            type="submit"
            style={{
              marginTop: 8,
              background: 'var(--accent)',
              color: '#fff',
              border: 'none',
              borderRadius: 6,
              padding: '10px 16px',
              fontSize: 14,
              fontWeight: 500,
              cursor: 'pointer',
              width: '100%',
            }}
          >
            Sign in
          </button>
        </form>
      </div>
    </div>
  )
}
