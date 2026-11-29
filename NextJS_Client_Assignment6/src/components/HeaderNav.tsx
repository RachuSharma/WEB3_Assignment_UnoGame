'use client'

import { usePathname, useRouter } from 'next/navigation'

// The only part of the header that depends on where the player is
export default function HeaderNav() {
  const pathname = usePathname()
  const router = useRouter()
  if (pathname === '/') return null
  return <button onClick={() => router.push('/')}>New game</button>
}
