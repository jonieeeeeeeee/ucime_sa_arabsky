'use client'
import { useState, useRef, useCallback } from 'react'
import { ARABIC_LETTERS, BUILTIN_WORDS, ArabicWord } from '@/lib/arabic-data'
import { LetterPicker } from '@/components/letters/LetterPicker'
import { VocabPanel } from '@/components/vocabulary/VocabPanel'
import { DrawingCanvas, CanvasHandle } from '@/components/canvas/DrawingCanvas'
import { useProgress } from '@/hooks/useProgress'

type Mode = 'letter' | 'vocab'

interface Props {
  masteryMap: Record<string, number>
  isLoggedIn: boolean
}

const COLORS = [
  { value: '#1A1206', label: 'Čierna' },
  { value: '#C1603A', label: 'Terakota' },
  { value: '#1A2E4A', label: 'Námornícka' },
  { value: '#7B3A8C', label: 'Fialová' },
]

export function PracticeClient({ masteryMap, isLoggedIn }: Props) {
  const canvasRef = useRef<CanvasHandle>(null)
  const { recordLetter, recordWord, saveDrawing } = useProgress()

  // Mode
  const [mode, setMode] = useState<Mode>('letter')

  // Letter state
  const [selectedLetters, setSelectedLetters] = useState<Set<string>>(
    new Set(ARABIC_LETTERS.slice(0, 10).map(l => l.letter))
  )
  const [currentLetterIdx, setCurrentLetterIdx] = useState(0)
  const letterArr = [...selectedLetters]
  const currentLetter = letterArr[currentLetterIdx] ?? 'ب'
  const currentLetterInfo = ARABIC_LETTERS.find(l => l.letter === currentLetter)

  // Vocab state
  const [currentWord, setCurrentWord] = useState<ArabicWord>(BUILTIN_WORDS[0])

  // Canvas controls
  const [strokeColor, setStrokeColor] = useState('#1A1206')
  const [strokeWidth, setStrokeWidth] = useState(4)
  const [showGhost, setShowGhost] = useState(false)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState('')

  const ghostText = mode === 'letter' ? currentLetter : currentWord.arabic

  function showToast(msg: string) {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  // Navigation
  function nextLetter() {
    const next = (currentLetterIdx + 1) % letterArr.length
    setCurrentLetterIdx(next)
    canvasRef.current?.clear()
    if (isLoggedIn) recordLetter(letterArr[currentLetterIdx], 10)
  }

  function randomLetter() {
    const next = Math.floor(Math.random() * letterArr.length)
    setCurrentLetterIdx(next)
    canvasRef.current?.clear()
  }

  function handleLettersChange(s: Set<string>) {
    setSelectedLetters(s)
    setCurrentLetterIdx(0)
  }

  function handleWordChange(w: ArabicWord) {
    setCurrentWord(w)
    canvasRef.current?.clear()
  }

  // Save drawing
  const handleSave = useCallback(async () => {
    const dataURL = canvasRef.current?.getDataURL()
    if (!dataURL) return
    setSaving(true)
    // Download
    const a = document.createElement('a')
    a.download = `arabcina-${Date.now()}.png`
    a.href = dataURL
    a.click()
    // Save to DB
    if (isLoggedIn) {
      const target = mode === 'letter' ? currentLetter : currentWord.arabic
      await saveDrawing(target, mode, dataURL)
    }
    setSaving(false)
    showToast('💾 Kresba uložená!')
  }, [currentLetter, currentWord.arabic, isLoggedIn, mode, saveDrawing])

  // Record practice on stroke end
  const handleStrokeEnd = useCallback(() => {
    if (!isLoggedIn) return
    if (mode === 'letter') {
      recordLetter(currentLetter, 5)
    } else {
      recordWord(currentWord.arabic, currentWord.slovak, currentWord.translit, currentWord.context)
    }
  }, [isLoggedIn, mode, currentLetter, currentWord, recordLetter, recordWord])

  return (
    <div className="max-w-6xl mx-auto px-4 py-5 min-h-[calc(100vh-56px)]"
      style={{ backgroundImage: 'radial-gradient(ellipse 70% 40% at 50% 0%, rgba(212,165,55,0.07) 0%, transparent 60%)' }}>

      {/* Mode toggle */}
      <div className="flex justify-center mb-5">
        <div className="bg-black/25 p-1 rounded-xl flex gap-1">
          {(['letter', 'vocab'] as Mode[]).map(m => (
            <button key={m} onClick={() => { setMode(m); canvasRef.current?.clear() }}
              className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${
                mode === m ? 'bg-terra text-white shadow-lg shadow-terra/25' : 'text-sand/50 hover:text-sand'
              }`}>
              {m === 'letter' ? '✒ Písmená' : '📖 Slovíčka'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-5">

        {/* ── SIDEBAR ── */}
        <div className="flex flex-col gap-4">

          {/* Letter mode */}
          {mode === 'letter' && (
            <>
              {/* Current letter display */}
              <div className="bg-white/5 border border-gold/20 rounded-xl p-4">
                <div className="font-display text-xs tracking-widest text-gold/60 uppercase mb-3">Aktuálne písmeno</div>
                <div className="text-center">
                  <div className="font-arabic text-8xl text-gold font-black rtl leading-none"
                    style={{ textShadow: '0 0 40px rgba(212,165,55,0.4)' }}>
                    {currentLetter}
                  </div>
                  <div className="text-sand/50 text-sm mt-2">
                    {currentLetterInfo?.name} · {currentLetterInfo?.translit}
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  <button onClick={nextLetter}
                    className="flex-1 py-2 bg-terra hover:bg-terra-dark text-white text-sm font-bold rounded-lg transition-all active:scale-95 shadow-md">
                    ▶ Ďalšie
                  </button>
                  <button onClick={randomLetter}
                    className="px-3 py-2 bg-white/5 border border-white/10 text-sand/70 text-sm rounded-lg hover:bg-white/10 transition-all active:scale-95">
                    🎲
                  </button>
                </div>
              </div>

              {/* Letter picker */}
              <div className="bg-white/5 border border-gold/20 rounded-xl p-4">
                <div className="font-display text-xs tracking-widest text-gold/60 uppercase mb-3">
                  Vyber písmená na cvičenie
                </div>
                <LetterPicker
                  selected={selectedLetters}
                  onChange={handleLettersChange}
                  masteryMap={masteryMap}
                />
              </div>
            </>
          )}

          {/* Vocab mode */}
          {mode === 'vocab' && (
            <div className="bg-white/5 border border-gold/20 rounded-xl p-4">
              <div className="font-display text-xs tracking-widest text-gold/60 uppercase mb-3">Slovná zásoba</div>
              <VocabPanel onWordChange={handleWordChange} currentWord={currentWord} />
            </div>
          )}

          {/* Instructions */}
          <div className="bg-gold/5 border border-gold/15 rounded-xl p-4 text-xs text-sand/50 leading-relaxed">
            <strong className="text-gold-light">Tip:</strong> Vyber písmená kliknutím ·
            Stlač <strong className="text-sand/70">Model</strong> pre vzor na plátne ·
            {isLoggedIn
              ? ' Progres sa ukladá automaticky'
              : <> <a href="/register" className="text-gold hover:underline">Registruj sa</a> pre ukladanie progresu</>
            }
          </div>
        </div>

        {/* ── CANVAS AREA ── */}
        <div className="flex flex-col gap-3">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={() => canvasRef.current?.clear()}
              className="px-3 py-2 bg-white/5 border border-white/10 text-sand/70 text-sm rounded-lg hover:bg-white/10 transition-all active:scale-95">
              🗑 Vymazať
            </button>
            <button onClick={() => canvasRef.current?.undo()}
              className="px-3 py-2 bg-white/5 border border-white/10 text-sand/70 text-sm rounded-lg hover:bg-white/10 transition-all active:scale-95">
              ↩ Späť
            </button>
            <button onClick={() => setShowGhost(g => !g)}
              className={`px-3 py-2 text-sm rounded-lg border transition-all active:scale-95 ${
                showGhost
                  ? 'bg-terra/20 border-terra/40 text-terra-light'
                  : 'bg-white/5 border-white/10 text-sand/70 hover:bg-white/10'
              }`}>
              {showGhost ? '🙈 Skryť model' : '👁 Zobraziť model'}
            </button>
            <button onClick={handleSave} disabled={saving}
              className="px-3 py-2 bg-gradient-to-r from-gold to-terra-light text-navy text-sm font-bold rounded-lg hover:brightness-110 transition-all active:scale-95 disabled:opacity-50 shadow-md">
              {saving ? '⏳' : '💾'} Uložiť
            </button>

            {/* Color palette */}
            <div className="flex items-center gap-1.5 ml-auto">
              {COLORS.map(c => (
                <button key={c.value} onClick={() => setStrokeColor(c.value)} title={c.label}
                  className={`w-6 h-6 rounded-full border-2 transition-all active:scale-90 ${
                    strokeColor === c.value ? 'border-white scale-110' : 'border-transparent hover:scale-105'
                  }`}
                  style={{ background: c.value }} />
              ))}
            </div>

            {/* Stroke width */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-sand/40">Hrúbka</span>
              <input type="range" min={1} max={20} value={strokeWidth}
                onChange={e => setStrokeWidth(+e.target.value)}
                className="w-20 accent-gold" />
            </div>
          </div>

          {/* Canvas */}
          <div className="flex-1 rounded-xl overflow-hidden shadow-2xl border-2 border-gold/15"
            style={{ minHeight: 380, height: 'calc(100vh - 320px)', maxHeight: 600 }}>
            <DrawingCanvas
              ref={canvasRef}
              strokeColor={strokeColor}
              strokeWidth={strokeWidth}
              ghostText={ghostText}
              showGhost={showGhost}
              onStrokeEnd={handleStrokeEnd}
            />
          </div>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-navy-mid border border-gold text-sand px-5 py-2.5 rounded-full text-sm shadow-xl z-50 animate-bounce">
          {toast}
        </div>
      )}
    </div>
  )
}
