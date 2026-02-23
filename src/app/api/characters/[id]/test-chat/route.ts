import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserIdFromRequest } from '@/lib/auth'
import { generateCharacterResponse } from '@/lib/ai'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = await getUserIdFromRequest(req)
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params
  const { message, history } = await req.json()

  if (!message?.trim()) {
    return NextResponse.json({ error: 'Message is required' }, { status: 400 })
  }

  const character = await prisma.character.findFirst({
    where: { id, creatorId: userId },
  })

  if (!character) {
    return NextResponse.json({ error: 'Character not found or not yours' }, { status: 404 })
  }

  const personality = character.personality as { traits: string[]; chattingStyle: string; flirtStyle: string }

  const messages = [
    ...(history || []).map((m: { role: string; content: string }) => ({
      role: m.role as 'user' | 'character',
      content: m.content,
    })),
    { role: 'user' as const, content: message.trim() },
  ]

  const { content, latencyMs } = await generateCharacterResponse(
    {
      name: character.name,
      age: character.age,
      gender: character.gender,
      bio: character.bio,
      systemPrompt: character.systemPrompt,
      likes: character.likes,
      dislikes: character.dislikes,
      attractedTo: character.attractedTo,
      turnedOffBy: character.turnedOffBy,
      speechPattern: character.speechPattern,
      exampleDialogue: character.exampleDialogue,
      personality,
    },
    messages,
    'Tester'
  )

  return NextResponse.json({ response: content, latencyMs })
}
