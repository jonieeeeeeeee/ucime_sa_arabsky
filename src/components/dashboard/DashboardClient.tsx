'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

interface LetterData {
  letter: string; name: string; translit: string; group: string
  practiceCount: number; masteryScore: number; lastPracticed: string | null
}
interface WordData {
  id: string; wordArabic: string; wordSlovak: string; translit: string
  context: string | null; learned: boolean; practiceCount: number; lastPracticed: string | null
}
interface DrawingData { id: string; target: string; mode: string; imageData: string; createdAt: string }
interface Stats { totalLetterMastery: number; learnedWords: number; totalWords: number }

interface Props {
  user: { name: string | null; email: string }
  allLetters: LetterData[]
  wordProgress: WordData[]
  drawings: DrawingData[]
  stats: Stats
}

function MasteryRing({ pct }: { pct: number }) {
  const r = 36, c = 2 * Math.PI * r
  const dash = (pct / 100) * c
  return (
    <svg width="88" height="88" viewBox="0 0 88 88">
      <circle cx="44" cy="44" r={r} fill="none" stroke="rgba(212,165,55,0.1)" strokeWidth="8" />
      <circle cx="44" cy="44" r={r} fill="none" stroke="#D4A537" strokeWidth="8"
        strokeDasharray={`${dash} ${c}`} strokeLinecap="round"
        transform="rotate(-90 44 44)" style={{ transition: 'stroke-dasharray 1s ease' }} />
      <text x="44" y="50" textAnchor="middle" fill="#D4A537" fontSize="18" fontWeight="bold">{pct}%</text>
    </svg>
  )
}

function MasteryBar({ pct }: { pct: number }) {
  const color = pct === 0 ? 'bg-white/10' : pct < 40 ? 'bg-terra/60' : pct < 75 ? 'bg-gold/60' : 'bg-green-500/70'
  return (
    <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
      <div className={`h-full rounded-full transition-all duration-700 ${color}`} style={{ width: `${pct}%` }} />
    </div>
  )
}

export function DashboardClient({ user, allLetters, wordProgress, drawings, stats }: Props) {
  const router = useRouter()
  const [tab, setTab] = useState<'letters' | 'words' | 'drawings'>('letters')
  const [resetting, setResetting] = useState(false)
  const [filterGroup, setFilterGroup] = useState<string>('všetky')

  const groups = ['všetky', ...Array.from(new Set(allLetters.map(l => l.group)))]
  const filteredLetters = filterGroup === 'všetky'
    ? allLetters
    : allLetters.filter(l => l.group === filterGroup)

  async function handleReset() {
    if (!confirm('Naozaj vymazať celý progres? Táto akcia sa nedá vrátiť.')) return
    setResetting(true)
    await fetch('/api/progress/reset', { method: 'DELETE' })
    router.refresh()
    setResetting(false)
  }

  return (
    <div className="min-h-screen bg-navy px-4 py-6 max-w-5xl mx-auto"
      style={{ backgroundImage: 'radial-gradient(ellipse 80% 40% at 50% 0%, rgba(212,165,55,0.08) 0%, transparent 60%)' }}>

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="font-arabic text-3xl text-gold font-black">لوحة التحكم</div>
          <div className="font-display text-xs tracking-widest text-sand/40 uppercase mt-0.5">Dashboard</div>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/" className="text-sm text-sand/50 hover:text-gold transition-colors">← Cvičenie</Link>
          <div className="text-xs text-sand/40 hidden sm:block">{user.name ?? user.email}</div>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Zvládnutie písmen', value: `${stats.totalLetterMastery}%`, sub: `${allLetters.filter(l=>l.practiceCount>0).length} / ${allLetters.length} precvičených` },
          { label: 'Naučené slovíčka', value: stats.learnedWords, sub: `z ${stats.totalWords} celkovo` },
          { label: 'Uložené kresby', value: drawings.length, sub: 'posledných 12' },
        ].map(s => (
          <div key={s.label} className="bg-white/5 border border-gold/15 rounded-xl p-4 text-center">
            <div className="text-2xl font-bold text-gold">{s.value}</div>
            <div className="text-xs text-sand/60 mt-1 font-display tracking-wide uppercase">{s.label}</div>
            <div className="text-xs text-sand/35 mt-0.5">{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Mastery ring */}
      <div className="flex justify-center mb-8">
        <div className="bg-white/5 border border-gold/15 rounded-2xl px-8 py-5 flex items-center gap-6">
          <MasteryRing pct={stats.totalLetterMastery} />
          <div>
            <div className="font-display text-sm text-gold tracking-wide">Celkový progres</div>
            <div className="text-xs text-sand/50 mt-1 max-w-xs">
              Priemer zvládnutia všetkých arabských písmen. Cvičením rastie skóre každého písmena.
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 bg-black/20 p-1 rounded-xl w-fit">
        {(['letters', 'words', 'drawings'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-5 py-2 rounded-lg text-sm font-bold transition-all ${tab === t ? 'bg-terra text-white shadow-lg' : 'text-sand/50 hover:text-sand'}`}>
            {t === 'letters' ? '✒ Písmená' : t === 'words' ? '📖 Slovíčka' : '🎨 Kresby'}
          </button>
        ))}
      </div>

      {/* Letters tab */}
      {tab === 'letters' && (
        <div>
          <div className="flex gap-2 flex-wrap mb-4">
            {groups.map(g => (
              <button key={g} onClick={() => setFilterGroup(g)}
                className={`px-3 py-1 rounded-full text-xs font-bold border transition-all ${filterGroup === g ? 'bg-gold text-navy border-gold' : 'border-gold/20 text-sand/50 hover:border-gold/40'}`}>
                {g}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {filteredLetters.map(l => (
              <div key={l.letter}
                className={`bg-white/5 border rounded-xl p-3 transition-all hover:border-gold/40 ${l.masteryScore >= 75 ? 'border-green-500/30' : l.masteryScore > 0 ? 'border-gold/20' : 'border-white/10'}`}>
                <div className="font-arabic text-3xl text-gold text-center mb-1 rtl">{l.letter}</div>
                <div className="text-xs text-sand/60 text-center mb-2">{l.name} · {l.translit}</div>
                <MasteryBar pct={Math.round(l.masteryScore)} />
                <div className="flex justify-between mt-1.5">
                  <span className="text-xs text-sand/35">{Math.round(l.masteryScore)}%</span>
                  <span className="text-xs text-sand/35">{l.practiceCount}×</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Words tab */}
      {tab === 'words' && (
        <div>
          {wordProgress.length === 0 ? (
            <div className="text-center text-sand/40 py-16">
              <div className="text-4xl mb-3">📖</div>
              <div>Zatiaľ žiadne slovíčka. Začni cvičiť!</div>
              <Link href="/" className="text-gold text-sm hover:underline mt-2 inline-block">→ Na cvičenie</Link>
            </div>
          ) : (
            <div className="space-y-2">
              {wordProgress.map(w => (
                <div key={w.id} className={`flex items-center gap-4 bg-white/5 border rounded-xl px-4 py-3 ${w.learned ? 'border-green-500/30' : 'border-white/10'}`}>
                  <div className="font-arabic text-2xl text-gold rtl min-w-[60px] text-right">{w.wordArabic}</div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-bold text-sand">{w.wordSlovak}</div>
                    <div className="text-xs text-terra-light italic">{w.translit}</div>
                  </div>
                  <div className="text-xs text-sand/35 hidden sm:block">{w.context}</div>
                  <div className="text-xs text-sand/35">{w.practiceCount}×</div>
                  {w.learned && <span className="text-green-400 text-xs font-bold">✓</span>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Drawings tab */}
      {tab === 'drawings' && (
        <div>
          {drawings.length === 0 ? (
            <div className="text-center text-sand/40 py-16">
              <div className="text-4xl mb-3">🎨</div>
              <div>Zatiaľ žiadne kresby. Ulož nejaké z cvičenia!</div>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
              {drawings.map(d => (
                <div key={d.id} className="bg-white/5 border border-white/10 rounded-xl overflow-hidden hover:border-gold/30 transition-all">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={d.imageData} alt={d.target} className="w-full aspect-square object-cover" />
                  <div className="p-1.5 text-center">
                    <div className="font-arabic text-sm text-gold rtl">{d.target}</div>
                    <div className="text-xs text-sand/30 mt-0.5">{new Date(d.createdAt).toLocaleDateString('sk-SK')}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Danger zone */}
      <div className="mt-12 border border-red-500/20 rounded-xl p-5 bg-red-900/10">
        <div className="font-display text-xs tracking-widest text-red-400/70 uppercase mb-3">Nebezpečná zóna</div>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <p className="text-sm text-sand/50">Vymazať celý progres (písmená, slovíčka, kresby). Táto akcia sa nedá vrátiť.</p>
          <button onClick={handleReset} disabled={resetting}
            className="px-4 py-2 bg-red-600/20 border border-red-500/30 text-red-400 text-sm font-bold rounded-lg hover:bg-red-600/30 transition-colors disabled:opacity-50">
            {resetting ? 'Mazanie…' : '🗑 Vymazať progres'}
          </button>
        </div>
      </div>
    </div>
  )
}
