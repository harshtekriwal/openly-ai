import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserIdFromRequest } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const userId = await getUserIdFromRequest(req)
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Get IDs of characters the user has already swiped on
  const swipedIds = await prisma.swipe.findMany({
    where: { userId },
    select: { characterId: true },
  })

  const swipedCharacterIds = swipedIds.map(s => s.characterId)

  // Get published characters not yet swiped, excluding user's own characters
  const characters = await prisma.character.findMany({
    where: {
      visibility: 'published',
      ...(swipedCharacterIds.length > 0 && { id: { notIn: swipedCharacterIds } }),
      OR: [{ creatorId: null }, { creatorId: { not: userId } }],
    },
    select: {
      id: true,
      name: true,
      age: true,
      gender: true,
      bio: true,
      photoUrl: true,
      personality: true,
    },
    orderBy: { createdAt: 'asc' },
  })

  return NextResponse.json({ characters })
}
