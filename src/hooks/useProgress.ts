import { useCallback } from 'react'
import { useSession } from 'next-auth/react'

export function useProgress() {
  const { data: session } = useSession()
  const loggedIn = !!session?.user?.id

  const recordLetter = useCallback(async (letter: string, masteryDelta = 10) => {
    if (!loggedIn) return
    await fetch('/api/progress/letters', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ letter, masteryDelta }),
    })
  }, [loggedIn])

  const recordWord = useCallback(async (
    wordArabic: string, wordSlovak: string, translit: string, context: string, learned?: boolean
  ) => {
    if (!loggedIn) return
    await fetch('/api/progress/words', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ wordArabic, wordSlovak, translit, context, learned }),
    })
  }, [loggedIn])

  const saveDrawing = useCallback(async (target: string, mode: string, imageData: string) => {
    if (!loggedIn) return
    await fetch('/api/progress/drawings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ target, mode, imageData }),
    })
  }, [loggedIn])

  return { loggedIn, recordLetter, recordWord, saveDrawing }
}
