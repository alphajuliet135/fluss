import { redirect, notFound } from 'next/navigation'
import { auth } from '@/lib/auth'
import { db } from '@/server/db'
import { months } from '@/server/db/schema'
import { and, eq } from 'drizzle-orm'
import MonthDetail from '@/components/month/MonthDetail'
import type { LineItem } from '@/lib/types'

export default async function MonthPage({
  params,
}: {
  params: Promise<{ year: string; month: string }>
}) {
  const { year: yearStr, month: monthStr } = await params
  const year = parseInt(yearStr)
  const month = parseInt(monthStr)

  if (isNaN(year) || yearStr.length !== 4 || isNaN(month) || month < 1 || month > 12) {
    notFound()
  }

  const session = await auth()
  if (!session?.user?.id) redirect('/login')

  const monthRecord = await db.query.months.findFirst({
    where: and(
      eq(months.userId, session.user.id),
      eq(months.year, year),
      eq(months.month, month)
    ),
    with: { lineItems: true },
  })

  const items = (monthRecord?.lineItems ?? []) as LineItem[]

  return (
    <MonthDetail
      year={year}
      month={month}
      monthId={monthRecord?.id ?? null}
      initialItems={items}
    />
  )
}
