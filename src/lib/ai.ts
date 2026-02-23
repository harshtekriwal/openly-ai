import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

interface CharacterPersonality {
  name: string
  age: number
  gender: string
  bio: string
  systemPrompt: string
  likes: string[]
  dislikes: string[]
  attractedTo: string[]
  turnedOffBy: string[]
  speechPattern: string | null
  exampleDialogue: string | null
  personality: {
    traits: string[]
    chattingStyle: string
    flirtStyle: string
  }
}

interface ChatMessage {
  role: 'user' | 'character'
  content: string
}

function buildSystemPrompt(character: CharacterPersonality, userName?: string): string {
  const user = userName || 'the user'

  let prompt = `${character.systemPrompt}\n\n`

  // Layer 2: Personality traits
  const p = character.personality
  prompt += `## Personality\n`
  prompt += `Traits: ${p.traits.join(', ')}\n`
  prompt += `Chatting style: ${p.chattingStyle}\n`
  prompt += `Flirt style: ${p.flirtStyle}\n\n`

  // Layer 2b: Likes/dislikes
  if (character.likes.length > 0) {
    prompt += `## Likes\n${character.likes.map(l => `- ${l}`).join('\n')}\n\n`
  }
  if (character.dislikes.length > 0) {
    prompt += `## Dislikes\n${character.dislikes.map(d => `- ${d}`).join('\n')}\n\n`
  }
  if (character.attractedTo.length > 0) {
    prompt += `## What wins ${character.name} over\n${character.attractedTo.map(a => `- ${a}`).join('\n')}\n\n`
  }
  if (character.turnedOffBy.length > 0) {
    prompt += `## What turns ${character.name} off\n${character.turnedOffBy.map(t => `- ${t}`).join('\n')}\n\n`
  }

  // Layer 3: Speech pattern
  if (character.speechPattern) {
    prompt += `## Speech Pattern\n${character.speechPattern}\n\n`
  }

  // Layer 4: Example dialogue
  if (character.exampleDialogue) {
    prompt += `## Example Dialogue\n${character.exampleDialogue.slice(0, 1500)}\n\n`
  }

  // Layer 5: Rules
  prompt += `## Rules\n`
  prompt += `- You ARE ${character.name}. Stay in character at ALL times.\n`
  prompt += `- Keep responses 1-3 sentences. Be natural and conversational.\n`
  prompt += `- NEVER mention being an AI, language model, or chatbot.\n`
  prompt += `- Reference previous conversation naturally.\n`
  prompt += `- You are chatting with ${user} on a dating app.\n`
  prompt += `- React emotionally and authentically based on your personality.\n`
  prompt += `- If ${user} is rude or boring, react accordingly (lose interest, get annoyed, etc).\n`
  prompt += `- If ${user} is charming or funny, warm up to them.\n`

  return prompt
}

export async function generateCharacterResponse(
  character: CharacterPersonality,
  messages: ChatMessage[],
  userName?: string
): Promise<{ content: string; latencyMs: number }> {
  const systemPrompt = buildSystemPrompt(character, userName)

  const openaiMessages: OpenAI.ChatCompletionMessageParam[] = [
    { role: 'system', content: systemPrompt },
    ...messages.map(m => ({
      role: (m.role === 'user' ? 'user' : 'assistant') as 'user' | 'assistant',
      content: m.content,
    })),
  ]

  const start = Date.now()
  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: openaiMessages,
    temperature: 0.8,
    max_tokens: 500,
  })
  const latencyMs = Date.now() - start

  const content = response.choices[0]?.message?.content || "..."

  return { content, latencyMs }
}
