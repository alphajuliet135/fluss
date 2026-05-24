import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import './globals.css'

export const metadata: Metadata = {
  title: 'Fluss',
  description: 'Personal cashflow tracker',
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const cookieStore = await cookies()
  const theme = cookieStore.get('fluss-theme')?.value ?? ''

  return (
    <html lang="en" data-theme={theme || undefined} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  )
}
