import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserIdFromRequest } from '@/lib/auth'

export async function POST(req: NextRequest) {
  const userId = await getUserIdFromRequest(req)
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()
  const {
    name, age, gender, bio, photoUrl, systemPrompt,
    likes, dislikes, attractedTo, turnedOffBy,
    speechPattern, exampleDialogue, personality,
  } = body

  if (!name || !age || !gender || !bio || !systemPrompt) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const character = await prisma.character.create({
    data: {
      creatorId: userId,
      name,
      age: Number(age),
      gender,
      bio,
      photoUrl: photoUrl || '/characters/default.png',
      systemPrompt,
      likes: likes || [],
      dislikes: dislikes || [],
      attractedTo: attractedTo || [],
      turnedOffBy: turnedOffBy || [],
      speechPattern: speechPattern || null,
      exampleDialogue: exampleDialogue || null,
      personality: personality || { traits: [], chattingStyle: '', flirtStyle: '' },
      visibility: 'draft',
    },
  })

  return NextResponse.json({ character }, { status: 201 })
}
