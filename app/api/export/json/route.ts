import { NextResponse } from 'next/server'
import { withAuth } from '@/lib/api'
import { db } from '@/server/db'
import { months, users } from '@/server/db/schema'
import { eq } from 'drizzle-orm'

export const GET = withAuth(async (userId) => {
  const user = await db.query.users.findFirst({ where: eq(users.id, userId) })
  const allMonths = await db.query.months.findMany({
    where: eq(months.userId, userId),
    with: { lineItems: true },
  })

  const yearMap = new Map<number, typeof allMonths>()
  for (const m of allMonths) {
    if (!yearMap.has(m.year)) yearMap.set(m.year, [])
    yearMap.get(m.year)!.push(m)
  }

  const years = Array.from(yearMap.entries())
    .sort(([a], [b]) => a - b)
    .map(([year, ms]) => ({
      year,
      months: ms.sort((a, b) => a.month - b.month).map(m => ({
        month: m.month,
        lineItems: m.lineItems,
      })),
    }))

  const payload = {
    exportedAt: new Date().toISOString(),
    user: { email: user?.email, name: user?.name },
    years,
  }

  const dateStr = new Date().toISOString().split('T')[0]
  return new NextResponse(JSON.stringify(payload, null, 2), {
    headers: {
      'Content-Type': 'application/json',
      'Content-Disposition': `attachment; filename="fluss-backup-${dateStr}.json"`,
    },
  })
})
