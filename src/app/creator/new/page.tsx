'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { CharacterForm } from '@/components/CharacterForm'

export default function NewCharacterPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [charId, setCharId] = useState<string | null>(null)

  const handleSubmit = async (data: Parameters<typeof CharacterForm>[0] extends { onSubmit: (d: infer T) => unknown } ? T : never) => {
    const token = localStorage.getItem('token')
    if (!token) return

    setLoading(true)
    try {
      const res = await fetch('/api/characters', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      })
      const result = await res.json()
      if (res.ok) {
        setCharId(result.character.id)
        router.push('/creator')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleTestChat = charId ? async (message: string, history: { role: string; content: string }[]) => {
    const token = localStorage.getItem('token')
    if (!token) throw new Error('Not authenticated')

    const res = await fetch(`/api/characters/${charId}/test-chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ message, history }),
    })
    const data = await res.json()
    return data.response
  } : undefined

  return (
    <div className="min-h-screen pb-8">
      <header className="p-4 flex items-center gap-3">
        <button onClick={() => router.back()} className="text-white/60 hover:text-white">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-xl font-bold">Create Character</h1>
      </header>

      <div className="max-w-lg mx-auto px-4">
        <CharacterForm
          onSubmit={handleSubmit}
          onTestChat={handleTestChat}
          submitLabel="Save Draft"
          loading={loading}
        />
      </div>
    </div>
  )
}
