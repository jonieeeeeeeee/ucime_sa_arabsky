import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const progress = await prisma.letterProgress.findMany({
    where: { userId: session.user.id },
    orderBy: { letter: 'asc' },
  })
  return NextResponse.json(progress)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { letter, masteryDelta } = await req.json()
  if (!letter) return NextResponse.json({ error: 'Missing letter' }, { status: 400 })

  const existing = await prisma.letterProgress.findUnique({
    where: { userId_letter: { userId: session.user.id, letter } },
  })

  const currentMastery = existing?.masteryScore ?? 0
  const newMastery = Math.min(100, Math.max(0, currentMastery + (masteryDelta ?? 10)))

  const record = await prisma.letterProgress.upsert({
    where: { userId_letter: { userId: session.user.id, letter } },
    create: {
      userId: session.user.id,
      letter,
      practiceCount: 1,
      masteryScore: newMastery,
      lastPracticed: new Date(),
    },
    update: {
      practiceCount: { increment: 1 },
      masteryScore: newMastery,
      lastPracticed: new Date(),
    },
  })

  return NextResponse.json(record)
}

export async function DELETE() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  await prisma.letterProgress.deleteMany({ where: { userId: session.user.id } })
  return NextResponse.json({ ok: true })
}
