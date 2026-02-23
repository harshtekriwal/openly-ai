import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserIdFromRequest } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const userId = await getUserIdFromRequest(req)
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const matches = await prisma.match.findMany({
    where: { userId, status: 'active' },
    include: {
      character: {
        select: { id: true, name: true, age: true, gender: true, bio: true, photoUrl: true, personality: true },
      },
      messages: {
        orderBy: { createdAt: 'desc' },
        take: 1,
        select: { content: true, createdAt: true },
      },
    },
    orderBy: { lastMessageAt: { sort: 'desc', nulls: 'last' } },
  })

  const result = matches.map(m => ({
    id: m.id,
    character: m.character,
    lastMessage: m.messages[0]?.content ?? null,
    lastMessageAt: m.messages[0]?.createdAt?.toISOString() ?? null,
    createdAt: m.createdAt.toISOString(),
  }))

  return NextResponse.json({ matches: result })
}
