import { NextRequest, NextResponse } from 'next/server'
import { withAuthParams } from '@/lib/api'
import { db } from '@/server/db'
import { lineItems } from '@/server/db/schema'
import { and, eq } from 'drizzle-orm'

export const PATCH = withAuthParams<{ id: string }>(async (userId, req, { id }) => {
  const existing = await db.query.lineItems.findFirst({
    where: and(eq(lineItems.id, id), eq(lineItems.userId, userId)),
  })
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const body = await req.json()
  const updates: Record<string, unknown> = {}

  if (body.label !== undefined) {
    if (typeof body.label !== 'string' || body.label.trim() === '') {
      return NextResponse.json({ error: 'Label cannot be empty' }, { status: 400 })
    }
    updates.label = body.label.trim()
  }
  if (body.amount !== undefined) {
    const parsed = parseFloat(body.amount)
    if (isNaN(parsed) || parsed <= 0) {
      return NextResponse.json({ error: 'Amount must be a positive number' }, { status: 400 })
    }
    updates.amount = parsed
  }
  if (body.category !== undefined) {
    if (!['income', 'savings', 'fixed', 'variable'].includes(body.category)) {
      return NextResponse.json({ error: 'Invalid category' }, { status: 400 })
    }
    updates.category = body.category
  }
  if (body.provider !== undefined) updates.provider = body.provider
  if (body.instalmentCurrent !== undefined) updates.instalmentCurrent = body.instalmentCurrent
  if (body.instalmentTotal !== undefined) updates.instalmentTotal = body.instalmentTotal
  if (body.note !== undefined) updates.note = body.note

  const [updated] = await db
    .update(lineItems)
    .set(updates)
    .where(and(eq(lineItems.id, id), eq(lineItems.userId, userId)))
    .returning()

  return NextResponse.json(updated)
})

export const DELETE = withAuthParams<{ id: string }>(async (userId, _req, { id }) => {
  const existing = await db.query.lineItems.findFirst({
    where: and(eq(lineItems.id, id), eq(lineItems.userId, userId)),
  })
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  await db.delete(lineItems).where(and(eq(lineItems.id, id), eq(lineItems.userId, userId)))
  return NextResponse.json({ ok: true })
})
