import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const drawings = await prisma.drawing.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' },
    take: 12,
  })
  return NextResponse.json(drawings)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { target, mode, imageData } = await req.json()
  if (!target || !imageData) return NextResponse.json({ error: 'Missing data' }, { status: 400 })

  // Keep max 20 drawings per user
  const count = await prisma.drawing.count({ where: { userId: session.user.id } })
  if (count >= 20) {
    const oldest = await prisma.drawing.findFirst({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'asc' },
    })
    if (oldest) await prisma.drawing.delete({ where: { id: oldest.id } })
  }

  const drawing = await prisma.drawing.create({
    data: { userId: session.user.id, target, mode, imageData },
  })
  return NextResponse.json(drawing, { status: 201 })
}

export async function DELETE() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  await prisma.drawing.deleteMany({ where: { userId: session.user.id } })
  return NextResponse.json({ ok: true })
}
