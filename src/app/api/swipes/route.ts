import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserIdFromRequest } from '@/lib/auth'

export async function POST(req: NextRequest) {
  const userId = await getUserIdFromRequest(req)
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { characterId, direction } = await req.json()

  if (!characterId || !direction) {
    return NextResponse.json({ error: 'characterId and direction are required' }, { status: 400 })
  }

  if (!['left', 'right', 'super_like'].includes(direction)) {
    return NextResponse.json({ error: 'Invalid direction' }, { status: 400 })
  }

  // Check if already swiped
  const existing = await prisma.swipe.findUnique({
    where: { userId_characterId: { userId, characterId } },
  })

  if (existing) {
    return NextResponse.json({ error: 'Already swiped on this character' }, { status: 409 })
  }

  // Create the swipe
  await prisma.swipe.create({
    data: { userId, characterId, direction },
  })

  // If right swipe or super_like → auto-match
  let matched = false
  let match = null

  if (direction === 'right' || direction === 'super_like') {
    match = await prisma.match.create({
      data: { userId, characterId },
      include: {
        character: {
          select: { id: true, name: true, age: true, gender: true, bio: true, photoUrl: true, personality: true },
        },
      },
    })
    matched = true
  }

  return NextResponse.json({ matched, match })
}
