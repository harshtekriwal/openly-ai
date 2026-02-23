'use client'

import { useEffect, useState, use } from 'react'
import { useRouter } from 'next/navigation'
import { CharacterForm } from '@/components/CharacterForm'
import { Button } from '@/components/ui/Button'

export default function EditCharacterPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [character, setCharacter] = useState<Record<string, unknown> | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [publishing, setPublishing] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      router.replace('/login')
      return
    }

    fetch(`/api/characters/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => r.json())
      .then(data => setCharacter(data.character))
      .catch(() => router.replace('/creator'))
      .finally(() => setLoading(false))
  }, [id, router])

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleSubmit = async (data: any) => {
    const token = localStorage.getItem('token')
    if (!token) return

    setSaving(true)
    try {
      const res = await fetch(`/api/characters/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      })
      if (res.ok) {
        const result = await res.json()
        setCharacter(result.character)
      }
    } finally {
      setSaving(false)
    }
  }

  const handlePublish = async () => {
    const token = localStorage.getItem('token')
    if (!token) return

    setPublishing(true)
    try {
      const res = await fetch(`/api/characters/${id}/publish`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.ok) {
        const result = await res.json()
        setCharacter(result.character)
      }
    } finally {
      setPublishing(false)
    }
  }

  const handleTestChat = async (message: string, history: { role: string; content: string }[]) => {
    const token = localStorage.getItem('token')
    if (!token) throw new Error('Not authenticated')

    const res = await fetch(`/api/characters/${id}/test-chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ message, history }),
    })
    const data = await res.json()
    return data.response
  }

  if (loading || !character) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-pink-500/30 border-t-pink-500 rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen pb-8">
      <header className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => router.push('/creator')} className="text-white/60 hover:text-white">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-xl font-bold">Edit {character.name as string}</h1>
        </div>
        {(character.visibility as string) === 'draft' && (
          <Button variant="primary" size="sm" onClick={handlePublish} loading={publishing}>
            Publish
          </Button>
        )}
        {(character.visibility as string) === 'published' && (
          <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-xs font-medium">
            Published
          </span>
        )}
      </header>

      <div className="max-w-lg mx-auto px-4">
        <CharacterForm
          initial={character as any}
          onSubmit={handleSubmit}
          onTestChat={handleTestChat}
          submitLabel="Save Changes"
          loading={saving}
        />
      </div>
    </div>
  )
}
