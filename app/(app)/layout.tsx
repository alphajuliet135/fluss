import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { db } from '@/server/db'
import { users } from '@/server/db/schema'
import { eq } from 'drizzle-orm'
import Topbar from '@/components/layout/Topbar'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()
  if (!session?.user?.id) redirect('/login')

  const user = await db.query.users.findFirst({
    where: eq(users.id, session.user.id),
    columns: { email: true, name: true },
  })

  const currentYear = new Date().getFullYear()

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Topbar
        user={{ email: user?.email ?? '', name: user?.name ?? null }}
        currentYear={currentYear}
      />
      <main style={{ flex: 1, padding: '24px 32px' }}>
        {children}
      </main>
    </div>
  )
}
