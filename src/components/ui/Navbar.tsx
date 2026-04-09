'use client'
import { useSession, signOut } from 'next-auth/react'
import Link from 'next/link'

export function Navbar() {
  const { data: session } = useSession()

  return (
    <header className="border-b border-gold/15 bg-navy/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <span className="font-arabic text-2xl text-gold font-black leading-none">تعلّم</span>
          <span className="font-display text-xs tracking-widest text-sand/40 uppercase hidden sm:block">
            Arabčina · Slovenčina
          </span>
        </Link>

        <nav className="flex items-center gap-2">
          {session ? (
            <>
              <span className="text-xs text-sand/40 hidden sm:block mr-1">
                {session.user.name ?? session.user.email}
              </span>
              <Link href="/dashboard"
                className="text-xs font-bold px-3 py-1.5 rounded-lg border border-gold/25 text-gold hover:bg-gold/10 transition-colors">
                Dashboard
              </Link>
              <button onClick={() => signOut({ callbackUrl: '/login' })}
                className="text-xs px-3 py-1.5 rounded-lg border border-white/10 text-sand/50 hover:text-sand hover:border-white/25 transition-colors">
                Odhlásiť
              </button>
            </>
          ) : (
            <>
              <Link href="/login"
                className="text-xs px-3 py-1.5 rounded-lg border border-white/10 text-sand/50 hover:text-sand transition-colors">
                Prihlásiť
              </Link>
              <Link href="/register"
                className="text-xs font-bold px-3 py-1.5 rounded-lg bg-terra text-white hover:bg-terra-dark transition-colors">
                Registrovať
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
