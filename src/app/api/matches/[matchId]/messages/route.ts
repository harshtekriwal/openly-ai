import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserIdFromRequest } from '@/lib/auth'
import { generateCharacterResponse } from '@/lib/ai'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ matchId: string }> }
) {
  const userId = await getUserIdFromRequest(req)
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { matchId } = await params

  const match = await prisma.match.findFirst({
    where: { id: matchId, userId },
  })

  if (!match) {
    return NextResponse.json({ error: 'Match not found' }, { status: 404 })
  }

  const messages = await prisma.message.findMany({
    where: { matchId },
    orderBy: { createdAt: 'asc' },
    select: { id: true, role: true, content: true, createdAt: true },
  })

  return NextResponse.json({
    messages: messages.map(m => ({
      ...m,
      createdAt: m.createdAt.toISOString(),
    })),
  })
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ matchId: string }> }
) {
  const userId = await getUserIdFromRequest(req)
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { matchId } = await params
  const { content } = await req.json()

  if (!content?.trim()) {
    return NextResponse.json({ error: 'Message content is required' }, { status: 400 })
  }

  // Verify match belongs to user
  const match = await prisma.match.findFirst({
    where: { id: matchId, userId },
    include: {
      character: true,
    },
  })

  if (!match) {
    return NextResponse.json({ error: 'Match not found' }, { status: 404 })
  }

  // Get user info for personalization
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { displayName: true, username: true },
  })

  // Save user message
  const userMessage = await prisma.message.create({
    data: { matchId, role: 'user', content: content.trim() },
  })

  // Load all previous messages
  const allMessages = await prisma.message.findMany({
    where: { matchId },
    orderBy: { createdAt: 'asc' },
    select: { role: true, content: true },
  })

  // Build character personality object
  const character = match.character
  const personality = character.personality as { traits: string[]; chattingStyle: string; flirtStyle: string }

  // Generate AI response
  const { content: aiContent, latencyMs } = await generateCharacterResponse(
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
    allMessages.map(m => ({ role: m.role as 'user' | 'character', content: m.content })),
    user?.displayName || user?.username
  )

  // Save AI message
  const aiMessage = await prisma.message.create({
    data: { matchId, role: 'character', content: aiContent, latencyMs },
  })

  // Update last message timestamp
  await prisma.match.update({
    where: { id: matchId },
    data: { lastMessageAt: new Date() },
  })

  return NextResponse.json({
    userMessage: {
      id: userMessage.id,
      role: userMessage.role,
      content: userMessage.content,
      createdAt: userMessage.createdAt.toISOString(),
    },
    aiMessage: {
      id: aiMessage.id,
      role: aiMessage.role,
      content: aiMessage.content,
      createdAt: aiMessage.createdAt.toISOString(),
    },
  })
}
