'use client'

import { useState } from 'react'
import { Button } from './ui/Button'
import { Input } from './ui/Input'

interface CharacterFormData {
  name: string
  age: number
  gender: string
  bio: string
  photoUrl: string
  systemPrompt: string
  likes: string[]
  dislikes: string[]
  attractedTo: string[]
  turnedOffBy: string[]
  speechPattern: string
  exampleDialogue: string
  personality: {
    traits: string[]
    chattingStyle: string
    flirtStyle: string
  }
}

interface CharacterFormProps {
  initial?: Partial<CharacterFormData>
  onSubmit: (data: CharacterFormData) => Promise<void>
  onTestChat?: (message: string, history: { role: string; content: string }[]) => Promise<string>
  submitLabel?: string
  loading?: boolean
}

export function CharacterForm({ initial, onSubmit, onTestChat, submitLabel = 'Save', loading }: CharacterFormProps) {
  const [name, setName] = useState(initial?.name || '')
  const [age, setAge] = useState(initial?.age || 25)
  const [gender, setGender] = useState(initial?.gender || 'female')
  const [bio, setBio] = useState(initial?.bio || '')
  const [systemPrompt, setSystemPrompt] = useState(initial?.systemPrompt || '')
  const [likes, setLikes] = useState(initial?.likes?.join(', ') || '')
  const [dislikes, setDislikes] = useState(initial?.dislikes?.join(', ') || '')
  const [attractedTo, setAttractedTo] = useState(initial?.attractedTo?.join(', ') || '')
  const [turnedOffBy, setTurnedOffBy] = useState(initial?.turnedOffBy?.join(', ') || '')
  const [speechPattern, setSpeechPattern] = useState(initial?.speechPattern || '')
  const [exampleDialogue, setExampleDialogue] = useState(initial?.exampleDialogue || '')
  const [traits, setTraits] = useState(initial?.personality?.traits?.join(', ') || '')
  const [chattingStyle, setChattingStyle] = useState(initial?.personality?.chattingStyle || '')
  const [flirtStyle, setFlirtStyle] = useState(initial?.personality?.flirtStyle || '')

  // Test chat state
  const [testMsg, setTestMsg] = useState('')
  const [testHistory, setTestHistory] = useState<{ role: string; content: string }[]>([])
  const [testLoading, setTestLoading] = useState(false)

  const splitComma = (s: string) => s.split(',').map(x => x.trim()).filter(Boolean)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await onSubmit({
      name, age, gender, bio,
      photoUrl: '/characters/default.png',
      systemPrompt,
      likes: splitComma(likes),
      dislikes: splitComma(dislikes),
      attractedTo: splitComma(attractedTo),
      turnedOffBy: splitComma(turnedOffBy),
      speechPattern, exampleDialogue,
      personality: { traits: splitComma(traits), chattingStyle, flirtStyle },
    })
  }

  const handleTestChat = async () => {
    if (!testMsg.trim() || !onTestChat) return
    const msg = testMsg.trim()
    setTestMsg('')
    setTestHistory(prev => [...prev, { role: 'user', content: msg }])
    setTestLoading(true)
    try {
      const response = await onTestChat(msg, testHistory)
      setTestHistory(prev => [...prev, { role: 'character', content: response }])
    } catch {
      setTestHistory(prev => [...prev, { role: 'character', content: '(Error generating response)' }])
    } finally {
      setTestLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <Input label="Name" value={name} onChange={e => setName(e.target.value)} required />
        <Input label="Age" type="number" value={age} onChange={e => setAge(Number(e.target.value))} required />
      </div>

      <div>
        <label className="block text-sm font-medium text-white/70 mb-1.5">Gender</label>
        <select
          value={gender}
          onChange={e => setGender(e.target.value)}
          className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-pink-500/50"
        >
          <option value="female" className="bg-gray-900">Female</option>
          <option value="male" className="bg-gray-900">Male</option>
          <option value="non-binary" className="bg-gray-900">Non-binary</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-white/70 mb-1.5">Bio</label>
        <textarea
          value={bio}
          onChange={e => setBio(e.target.value)}
          rows={2}
          className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-pink-500/50 resize-none"
          placeholder="A short description visible on the card..."
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-white/70 mb-1.5">System Prompt (how they behave)</label>
        <textarea
          value={systemPrompt}
          onChange={e => setSystemPrompt(e.target.value)}
          rows={4}
          className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-pink-500/50 resize-none text-sm"
          placeholder="You are [Name]. You are confident, bold, and..."
          required
        />
      </div>

      <Input label="Personality Traits (comma-separated)" value={traits} onChange={e => setTraits(e.target.value)} placeholder="Confident, Witty, Caring" />
      <Input label="Chatting Style" value={chattingStyle} onChange={e => setChattingStyle(e.target.value)} placeholder="Direct and playful..." />
      <Input label="Flirt Style" value={flirtStyle} onChange={e => setFlirtStyle(e.target.value)} placeholder="Teases and challenges..." />

      <Input label="Likes (comma-separated)" value={likes} onChange={e => setLikes(e.target.value)} placeholder="Music, Adventure, Humor" />
      <Input label="Dislikes (comma-separated)" value={dislikes} onChange={e => setDislikes(e.target.value)} placeholder="Rudeness, Laziness" />
      <Input label="Attracted To (comma-separated)" value={attractedTo} onChange={e => setAttractedTo(e.target.value)} placeholder="Confidence, Humor" />
      <Input label="Turned Off By (comma-separated)" value={turnedOffBy} onChange={e => setTurnedOffBy(e.target.value)} placeholder="Arrogance, Dishonesty" />

      <div>
        <label className="block text-sm font-medium text-white/70 mb-1.5">Speech Pattern</label>
        <textarea
          value={speechPattern}
          onChange={e => setSpeechPattern(e.target.value)}
          rows={2}
          className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-pink-500/50 resize-none text-sm"
          placeholder="How do they talk? Common phrases, emoji usage..."
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-white/70 mb-1.5">Example Dialogue</label>
        <textarea
          value={exampleDialogue}
          onChange={e => setExampleDialogue(e.target.value)}
          rows={4}
          className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-pink-500/50 resize-none text-sm font-mono"
          placeholder={"<START>\n{{user}}: Hey!\n{{char}}: Hey yourself! What's up?"}
        />
      </div>

      {/* Test Chat Section */}
      {onTestChat && (
        <div className="border border-white/10 rounded-2xl p-4 space-y-3">
          <h3 className="font-semibold text-white/80">Test Chat</h3>
          <div className="max-h-48 overflow-y-auto space-y-2">
            {testHistory.map((msg, i) => (
              <div key={i} className={`text-sm ${msg.role === 'user' ? 'text-right text-pink-300' : 'text-left text-white/70'}`}>
                <span className="inline-block px-3 py-1.5 rounded-xl bg-white/5">
                  {msg.content}
                </span>
              </div>
            ))}
            {testLoading && (
              <div className="text-left text-white/40 text-sm">Typing...</div>
            )}
          </div>
          <div className="flex gap-2">
            <input
              value={testMsg}
              onChange={e => setTestMsg(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleTestChat()}
              placeholder="Test a message..."
              className="flex-1 px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-white/30 focus:outline-none"
            />
            <Button type="button" variant="secondary" size="sm" onClick={handleTestChat} loading={testLoading}>
              Send
            </Button>
          </div>
        </div>
      )}

      <Button type="submit" loading={loading} className="w-full" size="lg">
        {submitLabel}
      </Button>
    </form>
  )
}
