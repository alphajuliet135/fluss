import { NextRequest, NextResponse } from 'next/server'
import { withAuth } from '@/lib/api'
import { db } from '@/server/db'
import { months, lineItems } from '@/server/db/schema'
import { and, eq } from 'drizzle-orm'

export const GET = withAuth(async (userId, req) => {
  const year = parseInt(req.nextUrl.searchParams.get('year') ?? '')
  if (isNaN(year)) return NextResponse.json({ error: 'year required' }, { status: 400 })

  const rows = await db.query.months.findMany({
    where: and(eq(months.userId, userId), eq(months.year, year)),
    with: { lineItems: true },
  })

  return NextResponse.json(rows)
})

export const POST = withAuth(async (userId, req) => {
  const body = await req.json()
  const year = parseInt(body.year)
  const month = parseInt(body.month)

  if (isNaN(year) || isNaN(month) || month < 1 || month > 12) {
    return NextResponse.json({ error: 'Valid year and month (1–12) required' }, { status: 400 })
  }

  // Upsert — return existing if already present
  const existing = await db.query.months.findFirst({
    where: and(
      eq(months.userId, userId),
      eq(months.year, year),
      eq(months.month, month)
    ),
  })
  if (existing) return NextResponse.json(existing, { status: 200 })

  const [created] = await db.insert(months).values({ userId, year, month }).returning()
  return NextResponse.json(created, { status: 201 })
})
