import { NextRequest, NextResponse } from 'next/server'
import { withAuth } from '@/lib/api'
import { db } from '@/server/db'
import { lineItems, months } from '@/server/db/schema'
import { and, eq } from 'drizzle-orm'

export const GET = withAuth(async (userId, req) => {
  const monthId = req.nextUrl.searchParams.get('monthId')
  if (!monthId) return NextResponse.json({ error: 'monthId required' }, { status: 400 })

  const rows = await db.query.lineItems.findMany({
    where: and(eq(lineItems.monthId, monthId), eq(lineItems.userId, userId)),
  })

  return NextResponse.json(rows)
})

export const POST = withAuth(async (userId, req) => {
  const body = await req.json()
  const { monthId, category, label, amount, provider, instalmentCurrent, instalmentTotal, note } = body

  if (!monthId || typeof monthId !== 'string') {
    return NextResponse.json({ error: 'monthId required' }, { status: 400 })
  }
  if (!['income', 'savings', 'fixed', 'variable'].includes(category)) {
    return NextResponse.json({ error: 'Invalid category' }, { status: 400 })
  }
  if (!label || typeof label !== 'string' || label.trim() === '') {
    return NextResponse.json({ error: 'Label required' }, { status: 400 })
  }
  const parsedAmount = parseFloat(amount)
  if (isNaN(parsedAmount) || parsedAmount <= 0) {
    return NextResponse.json({ error: 'Amount must be a positive number' }, { status: 400 })
  }

  // Verify the month belongs to this user
  const month = await db.query.months.findFirst({
    where: and(eq(months.id, monthId), eq(months.userId, userId)),
  })
  if (!month) return NextResponse.json({ error: 'Month not found' }, { status: 404 })

  const [created] = await db.insert(lineItems).values({
    monthId,
    userId,
    category,
    label: label.trim(),
    amount: parsedAmount,
    provider: provider ?? 'none',
    instalmentCurrent: instalmentCurrent ?? null,
    instalmentTotal: instalmentTotal ?? null,
    note: note ?? null,
  }).returning()

  return NextResponse.json(created, { status: 201 })
})
