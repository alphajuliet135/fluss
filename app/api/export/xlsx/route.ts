import { NextRequest, NextResponse } from 'next/server'
import { withAuth } from '@/lib/api'
import { db } from '@/server/db'
import { months } from '@/server/db/schema'
import { and, eq } from 'drizzle-orm'
import { MONTH_NAMES } from '@/lib/utils'
import ExcelJS from 'exceljs'

export const GET = withAuth(async (userId, req) => {
  const yearParam = req.nextUrl.searchParams.get('year')

  const whereClause = yearParam
    ? and(eq(months.userId, userId), eq(months.year, parseInt(yearParam)))
    : eq(months.userId, userId)

  const allMonths = await db.query.months.findMany({
    where: whereClause,
    with: { lineItems: true },
  })

  const yearMap = new Map<number, typeof allMonths>()
  for (const m of allMonths) {
    if (!yearMap.has(m.year)) yearMap.set(m.year, [])
    yearMap.get(m.year)!.push(m)
  }

  const workbook = new ExcelJS.Workbook()
  workbook.creator = 'Fluss'

  const years = Array.from(yearMap.entries()).sort(([a], [b]) => a - b)

  for (const [year, ms] of years) {
    const sheet = workbook.addWorksheet(`${year}`)
    sheet.columns = [
      { header: 'Month', key: 'month', width: 14 },
      { header: 'Category', key: 'category', width: 14 },
      { header: 'Label', key: 'label', width: 36 },
      { header: 'Provider', key: 'provider', width: 14 },
      { header: 'Instalment', key: 'instalment', width: 12 },
      { header: 'Amount (€)', key: 'amount', width: 14 },
    ]

    // Bold header row
    sheet.getRow(1).font = { bold: true }

    const sortedMonths = ms.sort((a, b) => a.month - b.month)
    for (const m of sortedMonths) {
      const monthName = MONTH_NAMES[m.month - 1]
      for (const item of m.lineItems) {
        sheet.addRow({
          month: monthName,
          category: item.category,
          label: item.label,
          provider: item.provider === 'none' ? '' : item.provider,
          instalment: item.instalmentTotal
            ? `${item.instalmentCurrent ?? '?'}/${item.instalmentTotal}`
            : '',
          amount: item.amount,
        })
      }
    }
  }

  const buffer = await workbook.xlsx.writeBuffer()
  const filename = yearParam ? `fluss-export-${yearParam}.xlsx` : 'fluss-export-all.xlsx'

  return new NextResponse(buffer as ArrayBuffer, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="${filename}"`,
    },
  })
})
