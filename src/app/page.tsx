import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { PracticeClient } from '@/components/PracticeClient'
import { Navbar } from '@/components/ui/Navbar'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const session = await getServerSession(authOptions)

  let masteryMap: Record<string, number> = {}
  if (session?.user?.id) {
    const progress = await prisma.letterProgress.findMany({
      where: { userId: session.user.id },
      select: { letter: true, masteryScore: true },
    })
    masteryMap = Object.fromEntries(progress.map(p => [p.letter, p.masteryScore]))
  }

  return (
    <>
      <Navbar />
      <PracticeClient masteryMap={masteryMap} isLoggedIn={!!session?.user?.id} />
    </>
  )
}
