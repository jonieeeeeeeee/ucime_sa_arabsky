import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const progress = await prisma.wordProgress.findMany({
    where: { userId: session.user.id },
    orderBy: { wordArabic: 'asc' },
  })
  return NextResponse.json(progress)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { wordArabic, wordSlovak, translit, context, learned } = await req.json()
  if (!wordArabic) return NextResponse.json({ error: 'Missing word' }, { status: 400 })

  const record = await prisma.wordProgress.upsert({
    where: { userId_wordArabic: { userId: session.user.id, wordArabic } },
    create: {
      userId: session.user.id,
      wordArabic,
      wordSlovak: wordSlovak ?? '',
      translit: translit ?? '',
      context: context ?? '',
      learned: learned ?? false,
      practiceCount: 1,
      lastPracticed: new Date(),
    },
    update: {
      learned: learned ?? undefined,
      practiceCount: { increment: 1 },
      lastPracticed: new Date(),
    },
  })

  return NextResponse.json(record)
}

export async function DELETE() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  await prisma.wordProgress.deleteMany({ where: { userId: session.user.id } })
  return NextResponse.json({ ok: true })
}
