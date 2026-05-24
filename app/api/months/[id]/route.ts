import { NextResponse } from 'next/server'
import { withAuthParams } from '@/lib/api'
import { db } from '@/server/db'
import { months } from '@/server/db/schema'
import { and, eq } from 'drizzle-orm'

export const DELETE = withAuthParams<{ id: string }>(async (userId, _req, { id }) => {
  const existing = await db.query.months.findFirst({
    where: and(eq(months.id, id), eq(months.userId, userId)),
  })
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  await db.delete(months).where(and(eq(months.id, id), eq(months.userId, userId)))
  return NextResponse.json({ ok: true })
})
