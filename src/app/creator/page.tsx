'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { BottomNav } from '@/components/BottomNav'

interface CreatorCharacter {
  id: string
  name: string
  age: number
  gender: string
  bio: string
  visibility: string
}

export default function CreatorPage() {
  const router = useRouter()
  const [characters, setCharacters] = useState<CreatorCharacter[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      router.replace('/login')
      return
    }

    fetch('/api/characters/mine', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => res.json())
      .then(data => setCharacters(data.characters || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-pink-500/30 border-t-pink-500 rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col pb-20">
      <header className="p-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">My Characters</h1>
        <Link
          href="/creator/new"
          className="w-10 h-10 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full flex items-center justify-center text-xl shadow-lg shadow-pink-500/25 hover:scale-105 transition-transform"
        >
          +
        </Link>
      </header>

      <div className="flex-1 px-4">
        {characters.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center mt-20">
            <div className="text-6xl mb-4">✨</div>
            <h2 className="text-xl font-bold text-white/80">Create your first character</h2>
            <p className="text-white/50 mt-2">Build an AI personality and share it with the world</p>
            <Link
              href="/creator/new"
              className="mt-6 px-6 py-3 bg-gradient-to-r from-pink-500 to-rose-500 rounded-xl text-white font-semibold hover:opacity-90 transition-opacity"
            >
              Create Character
            </Link>
          </div>
        ) : (
          <div className="grid gap-3">
            {characters.map(char => (
              <Link
                key={char.id}
                href={`/creator/${char.id}`}
                className="p-4 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">{char.name}, {char.age}</h3>
                    <p className="text-sm text-white/50 mt-0.5 line-clamp-1">{char.bio}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    char.visibility === 'published'
                      ? 'bg-green-500/20 text-green-400'
                      : 'bg-yellow-500/20 text-yellow-400'
                  }`}>
                    {char.visibility}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <BottomNav active="creator" />
    </div>
  )
}
