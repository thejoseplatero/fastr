import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import GlobalHotkeys from '@/components/GlobalHotkeys'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'fastr - Designer Planning Copilot',
  description: 'Low-weight planning console for designers',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <div className="min-h-screen bg-gray-50">
          {children}
        </div>
        <GlobalHotkeys />
      </body>
    </html>
  )
}