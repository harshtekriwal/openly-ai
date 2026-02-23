import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserIdFromRequest } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const userId = await getUserIdFromRequest(req)
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const characters = await prisma.character.findMany({
    where: { creatorId: userId },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json({ characters })
}
