'use client'
import { ARABIC_LETTERS, LETTER_GROUPS } from '@/lib/arabic-data'
import { useState } from 'react'

interface Props {
  selected: Set<string>
  onChange: (selected: Set<string>) => void
  masteryMap?: Record<string, number>
}

export function LetterPicker({ selected, onChange, masteryMap = {} }: Props) {
  const [group, setGroup] = useState<string>('všetky')
  const visible = group === 'všetky' ? ARABIC_LETTERS : ARABIC_LETTERS.filter(l => l.group === group)

  function toggle(letter: string) {
    const next = new Set(selected)
    if (next.has(letter)) { if (next.size > 1) next.delete(letter) }
    else next.add(letter)
    onChange(next)
  }

  function selectAll() { onChange(new Set(visible.map(l => l.letter))) }
  function selectNone() {
    const next = new Set(selected)
    visible.forEach(l => next.delete(l))
    if (next.size === 0) next.add(visible[0].letter) // keep at least 1
    onChange(next)
  }

  return (
    <div>
      {/* Group filter */}
      <div className="flex gap-1.5 flex-wrap mb-3">
        {['všetky', ...LETTER_GROUPS].map(g => (
          <button key={g} onClick={() => setGroup(g)}
            className={`px-2.5 py-1 rounded-full text-xs font-bold border transition-all ${
              group === g ? 'bg-gold text-navy border-gold' : 'border-gold/20 text-sand/50 hover:border-gold/40 hover:text-sand/80'
            }`}>
            {g}
          </button>
        ))}
      </div>

      {/* Select all / none */}
      <div className="flex gap-2 mb-3">
        <button onClick={selectAll}
          className="text-xs px-3 py-1 rounded-lg bg-white/5 border border-white/10 text-sand/60 hover:text-sand hover:bg-white/10 transition-all">
          Vybrať všetky
        </button>
        <button onClick={selectNone}
          className="text-xs px-3 py-1 rounded-lg bg-white/5 border border-white/10 text-sand/60 hover:text-sand hover:bg-white/10 transition-all">
          Zrušiť výber
        </button>
        <span className="text-xs text-sand/30 self-center ml-auto">{selected.size} vybraných</span>
      </div>

      {/* Letter grid */}
      <div className="grid grid-cols-5 gap-1.5 max-h-[280px] overflow-y-auto scrollbar-thin pr-1">
        {visible.map(l => {
          const mastery = masteryMap[l.letter] ?? 0
          const isSelected = selected.has(l.letter)
          const masteryColor = mastery >= 75 ? 'border-green-500/60 bg-green-900/20'
            : mastery > 0 ? 'border-gold/40 bg-gold/5'
            : 'border-white/10 bg-white/5'

          return (
            <button key={l.letter} onClick={() => toggle(l.letter)}
              className={`relative rounded-xl p-1.5 text-center transition-all border-2 group ${
                isSelected
                  ? 'border-terra bg-terra/20 shadow-lg shadow-terra/20'
                  : masteryColor + ' hover:border-gold/40'
              }`}>
              <div className={`font-arabic text-2xl rtl leading-none mb-0.5 transition-colors ${
                isSelected ? 'text-white' : 'text-gold'
              }`}>{l.letter}</div>
              <div className="text-[9px] text-sand/40 leading-tight truncate">{l.translit}</div>

              {/* Mastery mini-bar */}
              {mastery > 0 && (
                <div className="absolute bottom-0.5 left-1 right-1 h-0.5 bg-white/10 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${mastery >= 75 ? 'bg-green-500' : 'bg-gold'}`}
                    style={{ width: `${mastery}%` }} />
                </div>
              )}

              {/* Checkmark */}
              {isSelected && (
                <div className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-terra rounded-full flex items-center justify-center">
                  <span className="text-white text-[9px] font-black">✓</span>
                </div>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
