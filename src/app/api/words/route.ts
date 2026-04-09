import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

const CATEGORIES = [
  'farby', 'číslice 1-10', 'jedlo a nápoje', 'rodina', 'dni v týždni',
  'príroda', 'cestovanie', 'city a emócie', 'oblečenie', 'domov a nábytok',
  'zvieratá', 'škola a vzdelanie', 'počasie', 'časti tela', 'doprava',
  'nakupovanie', 'zdravie', 'práca a povolania', 'sport', 'technika',
]

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json().catch(() => ({}))
  const category = body.category ?? CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)]

  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) return NextResponse.json({ error: 'API key not configured' }, { status: 500 })

  const prompt = `Vygeneruj zoznam 10 arabských slovíčok z kategórie: "${category}".
Pre každé slovíčko vráť JSON objekt s poliami:
- arabic: arabské slovo (len arabský text, bez diakritiky harakat)
- translit: latinská transkripcia čitateľná pre Slovákov
- slovak: slovenský preklad
- context: kategória "${category}"

Vráť VÝLUČNE JSON pole bez markdownu, bez preamble, bez vysvetlenia:
[{"arabic":"...","translit":"...","slovak":"...","context":"..."},...]`

  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-opus-4-5',
        max_tokens: 1024,
        messages: [{ role: 'user', content: prompt }],
      }),
    })

    if (!res.ok) throw new Error(`Anthropic error ${res.status}`)
    const data = await res.json()
    const raw = (data.content as { type: string; text: string }[])
      .map(b => b.text ?? '').join('')
    const clean = raw.replace(/```json|```/g, '').trim()
    const words = JSON.parse(clean)

    if (!Array.isArray(words)) throw new Error('Bad response shape')
    return NextResponse.json({ words, category })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'AI fetch failed' }, { status: 502 })
  }
}
