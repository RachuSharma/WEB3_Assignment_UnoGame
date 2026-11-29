import type { Metadata } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'
import HeaderNav from '../components/HeaderNav'
import './globals.css'

export const metadata: Metadata = {
  title: 'UNO',
  description: 'Play a round of UNO against 1-3 other players',
}

// Server component: the frame around every page is the same for everyone,
// so only the "New game" button (which depends on the current path) runs in the browser
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="app-shell">
          <header>
            <Link className="brand" href="/">
              UNO
            </Link>
            <HeaderNav />
          </header>
          <main>{children}</main>
        </div>
      </body>
    </html>
  )
}
