import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserIdFromRequest } from '@/lib/auth'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  const character = await prisma.character.findUnique({
    where: { id },
  })

  if (!character) {
    return NextResponse.json({ error: 'Character not found' }, { status: 404 })
  }

  return NextResponse.json({ character })
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = await getUserIdFromRequest(req)
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params
  const body = await req.json()

  const character = await prisma.character.findFirst({
    where: { id, creatorId: userId },
  })

  if (!character) {
    return NextResponse.json({ error: 'Character not found or not yours' }, { status: 404 })
  }

  const updated = await prisma.character.update({
    where: { id },
    data: {
      ...(body.name && { name: body.name }),
      ...(body.age && { age: Number(body.age) }),
      ...(body.gender && { gender: body.gender }),
      ...(body.bio && { bio: body.bio }),
      ...(body.photoUrl && { photoUrl: body.photoUrl }),
      ...(body.systemPrompt && { systemPrompt: body.systemPrompt }),
      ...(body.likes && { likes: body.likes }),
      ...(body.dislikes && { dislikes: body.dislikes }),
      ...(body.attractedTo && { attractedTo: body.attractedTo }),
      ...(body.turnedOffBy && { turnedOffBy: body.turnedOffBy }),
      ...(body.speechPattern !== undefined && { speechPattern: body.speechPattern }),
      ...(body.exampleDialogue !== undefined && { exampleDialogue: body.exampleDialogue }),
      ...(body.personality && { personality: body.personality }),
    },
  })

  return NextResponse.json({ character: updated })
}
