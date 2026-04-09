import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { ARABIC_LETTERS } from '@/lib/arabic-data'
import { DashboardClient } from '@/components/dashboard/DashboardClient'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) redirect('/login')

  const [letterProgress, wordProgress, drawings] = await Promise.all([
    prisma.letterProgress.findMany({ where: { userId: session.user.id } }),
    prisma.wordProgress.findMany({ where: { userId: session.user.id } }),
    prisma.drawing.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
      take: 12,
    }),
  ])

  // Merge with all known letters
  const letterMap = new Map(letterProgress.map(l => [l.letter, l]))
  const allLetters = ARABIC_LETTERS.map(al => ({
    letter: al.letter,
    name: al.name,
    translit: al.translit,
    group: al.group,
    practiceCount: letterMap.get(al.letter)?.practiceCount ?? 0,
    masteryScore: letterMap.get(al.letter)?.masteryScore ?? 0,
    lastPracticed: letterMap.get(al.letter)?.lastPracticed?.toISOString() ?? null,
  }))

  const totalLetterMastery = allLetters.length
    ? Math.round(allLetters.reduce((s, l) => s + l.masteryScore, 0) / allLetters.length)
    : 0
  const learnedWords = wordProgress.filter(w => w.learned).length
  const totalWords = wordProgress.length

  return (
    <DashboardClient
      user={{ name: session.user.name ?? null, email: session.user.email ?? '' }}
      allLetters={allLetters}
      wordProgress={wordProgress.map(w => ({
        ...w,
        lastPracticed: w.lastPracticed?.toISOString() ?? null,
        createdAt: w.createdAt.toISOString(),
        updatedAt: w.updatedAt.toISOString(),
      }))}
      drawings={drawings.map(d => ({ ...d, createdAt: d.createdAt.toISOString() }))}
      stats={{ totalLetterMastery, learnedWords, totalWords }}
    />
  )
}
