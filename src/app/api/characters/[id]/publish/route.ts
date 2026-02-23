import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserIdFromRequest } from '@/lib/auth'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = await getUserIdFromRequest(req)
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params

  const character = await prisma.character.findFirst({
    where: { id, creatorId: userId },
  })

  if (!character) {
    return NextResponse.json({ error: 'Character not found or not yours' }, { status: 404 })
  }

  const updated = await prisma.character.update({
    where: { id },
    data: { visibility: 'published' },
  })

  return NextResponse.json({ character: updated })
}
