export type Category = 'income' | 'savings' | 'fixed' | 'variable'
export type Provider = 'none' | 'klarna' | 'paypal' | 'kreditkarte'

export interface LineItem {
  id: string
  monthId: string
  userId: string
  category: Category
  label: string
  amount: number
  provider: Provider
  instalmentCurrent: number | null
  instalmentTotal: number | null
  note: string | null
  createdAt: string | null
}

export interface Month {
  id: string
  userId: string
  year: number
  month: number
  createdAt: string | null
}

export interface MonthWithItems extends Month {
  lineItems: LineItem[]
}

export interface MonthSummary {
  month: number
  income: number
  savings: number
  fixed: number
  variable: number
  net: number
  hasData: boolean
}
