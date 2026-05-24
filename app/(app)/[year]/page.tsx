import { redirect, notFound } from 'next/navigation'
import { auth } from '@/lib/auth'
import { db } from '@/server/db'
import { months } from '@/server/db/schema'
import { and, eq } from 'drizzle-orm'
import { calcNet, sumByCategory } from '@/lib/utils'
import type { MonthSummary } from '@/lib/types'
import SummaryStrip from '@/components/year/SummaryStrip'
import YearGrid from '@/components/year/YearGrid'

export default async function YearPage({ params }: { params: Promise<{ year: string }> }) {
  const { year: yearStr } = await params
  const year = parseInt(yearStr)
  if (isNaN(year) || yearStr.length !== 4) notFound()

  const session = await auth()
  if (!session?.user?.id) redirect('/login')

  const allMonths = await db.query.months.findMany({
    where: and(eq(months.userId, session.user.id), eq(months.year, year)),
    with: { lineItems: true },
  })

  // Build summaries for all 12 months
  const summaries: MonthSummary[] = Array.from({ length: 12 }, (_, i) => {
    const m = i + 1
    const monthData = allMonths.find(mo => mo.month === m)
    if (!monthData || monthData.lineItems.length === 0) {
      return { month: m, income: 0, savings: 0, fixed: 0, variable: 0, net: 0, hasData: false }
    }
    const income = sumByCategory(monthData.lineItems, 'income')
    const savings = sumByCategory(monthData.lineItems, 'savings')
    const fixed = sumByCategory(monthData.lineItems, 'fixed')
    const variable = sumByCategory(monthData.lineItems, 'variable')
    return { month: m, income, savings, fixed, variable, net: calcNet(income, savings, fixed, variable), hasData: true }
  })

  const dataMonths = summaries.filter(s => s.hasData)
  const count = dataMonths.length || 1
  const ytdNet = dataMonths.reduce((sum, s) => sum + s.net, 0)
  const avgIncome = dataMonths.reduce((sum, s) => sum + s.income, 0) / count
  const avgFixed = dataMonths.reduce((sum, s) => sum + s.fixed, 0) / count
  const avgVariable = dataMonths.reduce((sum, s) => sum + s.variable, 0) / count

  const now = new Date()
  const currentYear = now.getFullYear()
  const currentMonth = now.getMonth() + 1

  return (
    <>
      <SummaryStrip
        ytdNet={ytdNet}
        avgIncome={avgIncome}
        avgFixed={avgFixed}
        avgVariable={avgVariable}
      />
      {dataMonths.length === 0 && (
        <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 20, textAlign: 'center' }}>
          No data for {year} yet. Navigate to a month to start adding entries.
        </p>
      )}
      <YearGrid
        year={year}
        summaries={summaries}
        currentYear={currentYear}
        currentMonth={currentMonth}
      />
    </>
  )
}
