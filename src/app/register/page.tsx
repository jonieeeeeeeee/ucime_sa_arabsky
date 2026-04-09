'use client'
import { useState, FormEvent } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function RegisterPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    })

    if (!res.ok) {
      const d = await res.json()
      setError(d.error ?? 'Chyba registrácie.')
      setLoading(false)
      return
    }

    // Auto-login after register
    await signIn('credentials', { email, password, redirect: false })
    router.push('/')
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-navy"
      style={{ backgroundImage: 'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(212,165,55,0.12) 0%, transparent 60%)' }}>
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="font-arabic text-5xl text-gold font-black mb-1" style={{ textShadow: '0 2px 20px rgba(212,165,55,0.4)' }}>
            تعلّم
          </div>
          <div className="font-display text-xs tracking-widest text-sand/50 uppercase">
            Arabčina pre Slovákov
          </div>
        </div>

        <div className="bg-white/5 border border-gold/20 rounded-2xl p-8 shadow-2xl">
          <h1 className="font-display text-lg text-gold mb-6 text-center tracking-wide">Registrácia</h1>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs text-sand/50 uppercase tracking-widest mb-1.5">Meno (voliteľné)</label>
              <input
                type="text" value={name} onChange={e => setName(e.target.value)}
                className="w-full bg-black/30 border border-gold/20 rounded-lg px-4 py-2.5 text-sand text-sm outline-none focus:border-gold/60 transition-colors"
                placeholder="Tvoje meno"
              />
            </div>
            <div>
              <label className="block text-xs text-sand/50 uppercase tracking-widest mb-1.5">Email</label>
              <input
                type="email" required value={email} onChange={e => setEmail(e.target.value)}
                className="w-full bg-black/30 border border-gold/20 rounded-lg px-4 py-2.5 text-sand text-sm outline-none focus:border-gold/60 transition-colors"
                placeholder="tvoj@email.sk"
              />
            </div>
            <div>
              <label className="block text-xs text-sand/50 uppercase tracking-widest mb-1.5">Heslo (min. 6 znakov)</label>
              <input
                type="password" required minLength={6} value={password} onChange={e => setPassword(e.target.value)}
                className="w-full bg-black/30 border border-gold/20 rounded-lg px-4 py-2.5 text-sand text-sm outline-none focus:border-gold/60 transition-colors"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <div className="text-red-400 text-sm bg-red-900/20 border border-red-500/20 rounded-lg px-3 py-2">
                {error}
              </div>
            )}

            <button
              type="submit" disabled={loading}
              className="w-full bg-terra hover:bg-terra-dark text-white font-bold py-2.5 rounded-lg transition-colors mt-2 disabled:opacity-50"
            >
              {loading ? 'Registrujem…' : 'Vytvoriť účet'}
            </button>
          </form>

          <p className="text-center text-sand/40 text-sm mt-6">
            Máš účet?{' '}
            <Link href="/login" className="text-gold hover:text-gold-light transition-colors">
              Prihlásiť sa
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
