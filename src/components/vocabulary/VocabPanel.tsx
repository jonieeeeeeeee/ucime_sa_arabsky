'use client'
import { useState, useCallback } from 'react'
import { BUILTIN_WORDS, ArabicWord } from '@/lib/arabic-data'
import { useProgress } from '@/hooks/useProgress'

interface Props {
  onWordChange: (word: ArabicWord) => void
  currentWord: ArabicWord
}

export function VocabPanel({ onWordChange, currentWord }: Props) {
  const [words, setWords] = useState<ArabicWord[]>(BUILTIN_WORDS)
  const [idx, setIdx] = useState(0)
  const [learnedSet, setLearnedSet] = useState<Set<string>>(new Set())
  const [aiLoading, setAiLoading] = useState(false)
  const [aiMsg, setAiMsg] = useState('')
  const { loggedIn, recordWord } = useProgress()

  function goTo(newIdx: number) {
    const i = (newIdx + words.length) % words.length
    setIdx(i)
    onWordChange(words[i])
  }

  function prev() { goTo(idx - 1) }
  function next() { goTo(idx + 1) }
  function random() { goTo(Math.floor(Math.random() * words.length)) }

  async function markLearned() {
    const w = words[idx]
    const key = w.arabic
    const nowLearned = !learnedSet.has(key)
    setLearnedSet(prev => {
      const n = new Set(prev)
      nowLearned ? n.add(key) : n.delete(key)
      return n
    })
    if (loggedIn) {
      await recordWord(w.arabic, w.slovak, w.translit, w.context, nowLearned)
    }
  }

  const fetchWords = useCallback(async () => {
    setAiLoading(true)
    setAiMsg('Načítavam…')
    try {
      const res = await fetch('/api/words', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })
      if (!res.ok) throw new Error()
      const data = await res.json()
      const fresh = (data.words as ArabicWord[]).filter(
        w => !words.some(existing => existing.arabic === w.arabic)
      )
      if (fresh.length) {
        const newList = [...words, ...fresh]
        setWords(newList)
        setIdx(newList.length - fresh.length)
        onWordChange(newList[newList.length - fresh.length])
        setAiMsg(`✨ ${fresh.length} nových slov z: ${data.category}`)
      } else {
        setAiMsg('Všetky slová už máš!')
      }
    } catch {
      setAiMsg('⚠ Chyba. Skúste znova.')
    } finally {
      setAiLoading(false)
      setTimeout(() => setAiMsg(''), 4000)
    }
  }, [words, onWordChange])

  const w = words[idx]
  const isLearned = learnedSet.has(w.arabic)
  const learnedCount = learnedSet.size
  const pct = words.length ? Math.round(learnedCount / words.length * 100) : 0

  return (
    <div className="flex flex-col gap-4">
      {/* Word display */}
      <div className="bg-white/5 border border-gold/20 rounded-xl p-4 text-center">
        <div className="font-arabic text-5xl text-gold font-black rtl leading-none mb-2"
          style={{ textShadow: '0 0 30px rgba(212,165,55,0.3)' }}>
          {w.arabic}
        </div>
        <div className="text-terra-light italic text-sm">{w.translit}</div>
        <div className="text-sand font-bold text-lg mt-1">{w.slovak}</div>
        <div className="text-sand/40 text-xs mt-1">{w.context}</div>
        {isLearned && (
          <div className="mt-2 inline-block bg-green-900/30 border border-green-500/30 text-green-400 text-xs font-bold px-3 py-1 rounded-full">
            ✓ Naučené
          </div>
        )}
      </div>

      {/* Progress */}
      <div>
        <div className="flex justify-between text-xs text-sand/40 mb-1.5">
          <span>{learnedCount} / {words.length} naučených</span>
          <span>{pct}%</span>
        </div>
        <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-terra to-gold rounded-full transition-all duration-500"
            style={{ width: `${pct}%` }} />
        </div>
        <div className="text-xs text-sand/30 mt-1">{idx + 1} / {words.length}</div>
      </div>

      {/* Navigation */}
      <div className="grid grid-cols-2 gap-2">
        <button onClick={prev}
          className="py-2 rounded-lg bg-white/5 border border-white/10 text-sand/70 text-sm font-bold hover:bg-white/10 transition-all active:scale-95">
          ◀ Späť
        </button>
        <button onClick={next}
          className="py-2 rounded-lg bg-terra text-white text-sm font-bold hover:bg-terra-dark transition-all active:scale-95 shadow-lg shadow-terra/20">
          Ďalšie ▶
        </button>
        <button onClick={random}
          className="py-2 rounded-lg bg-white/5 border border-white/10 text-sand/70 text-sm hover:bg-white/10 transition-all active:scale-95">
          🎲 Náhodné
        </button>
        <button onClick={markLearned}
          className={`py-2 rounded-lg text-sm font-bold transition-all active:scale-95 border ${
            isLearned
              ? 'bg-green-900/30 border-green-500/30 text-green-400'
              : 'bg-white/5 border-white/10 text-sand/70 hover:bg-white/10'
          }`}>
          {isLearned ? '✓ Naučené' : '+ Naučené'}
        </button>
      </div>

      {/* AI fetch */}
      <div>
        <button onClick={fetchWords} disabled={aiLoading || !loggedIn}
          className="w-full py-2 rounded-lg bg-gradient-to-r from-gold to-terra-light text-navy font-bold text-sm hover:brightness-110 transition-all active:scale-95 disabled:opacity-50 shadow-md">
          {aiLoading ? '⏳ Načítavam…' : '✨ Načítať nové slová (AI)'}
        </button>
        {!loggedIn && (
          <div className="text-xs text-sand/35 text-center mt-1">Prihlás sa pre AI slovíčka</div>
        )}
        {aiMsg && <div className="text-xs text-gold text-center mt-1.5">{aiMsg}</div>}
      </div>
    </div>
  )
}
