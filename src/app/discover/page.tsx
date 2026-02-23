'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { CardStack } from '@/components/CardStack'
import { BottomNav } from '@/components/BottomNav'
import { CharacterCard } from '@/types'

export default function DiscoverPage() {
  const router = useRouter()
  const [characters, setCharacters] = useState<CharacterCard[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      router.replace('/login')
      return
    }

    fetch('/api/discover', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => {
        if (!res.ok) throw new Error('Unauthorized')
        return res.json()
      })
      .then(data => setCharacters(data.characters))
      .catch(() => router.replace('/login'))
      .finally(() => setLoading(false))
  }, [router])

  const handleSwipe = async (characterId: string, direction: 'left' | 'right'): Promise<boolean> => {
    const token = localStorage.getItem('token')
    if (!token) return false

    try {
      const res = await fetch('/api/swipes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ characterId, direction }),
      })
      const data = await res.json()
      return data.matched ?? false
    } catch {
      return false
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-pink-500/30 border-t-pink-500 rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col pb-20">
      <header className="p-4 text-center">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-pink-500 to-rose-400 bg-clip-text text-transparent">
          Openly AI
        </h1>
      </header>

      <CardStack characters={characters} onSwipe={handleSwipe} />

      <BottomNav active="discover" />
    </div>
  )
}
