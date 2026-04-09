import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  try {
    const { name, email, password } = await req.json()

    if (!email || !password || password.length < 6) {
      return NextResponse.json(
        { error: 'Neplatné údaje. Heslo musí mať aspoň 6 znakov.' },
        { status: 400 }
      )
    }

    const exists = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    })
    if (exists) {
      return NextResponse.json({ error: 'Email je už zaregistrovaný.' }, { status: 409 })
    }

    const hashed = await bcrypt.hash(password, 12)
    const user = await prisma.user.create({
      data: { name, email: email.toLowerCase(), password: hashed },
    })

    return NextResponse.json({ id: user.id, email: user.email }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Chyba servera.' }, { status: 500 })
  }
}
