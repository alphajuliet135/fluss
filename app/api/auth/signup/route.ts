import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/server/db'
import { users } from '@/server/db/schema'
import bcrypt from 'bcryptjs'

export async function POST(req: NextRequest) {
  const existing = await db.query.users.findFirst()
  if (existing) {
    return NextResponse.json({ error: 'Setup is already complete' }, { status: 403 })
  }

  const body = await req.json()
  const { email, password, name } = body

  if (!email || typeof email !== 'string' || !email.includes('@')) {
    return NextResponse.json({ error: 'Valid email required' }, { status: 400 })
  }
  if (!password || typeof password !== 'string' || password.length < 8) {
    return NextResponse.json({ error: 'Password must be at least 8 characters' }, { status: 400 })
  }

  const passwordHash = await bcrypt.hash(password, 12)
  await db.insert(users).values({ email, passwordHash, name: name ?? null })

  return NextResponse.json({ ok: true }, { status: 201 })
}
