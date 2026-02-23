'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { MatchCard } from '@/components/MatchCard'
import { BottomNav } from '@/components/BottomNav'
import { MatchItem } from '@/types'

export default function MatchesPage() {
  const router = useRouter()
  const [matches, setMatches] = useState<MatchItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      router.replace('/login')
      return
    }

    fetch('/api/matches', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => {
        if (!res.ok) throw new Error('Unauthorized')
        return res.json()
      })
      .then(data => setMatches(data.matches))
      .catch(() => router.replace('/login'))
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
      <header className="p-4">
        <h1 className="text-2xl font-bold">Matches</h1>
      </header>

      <div className="flex-1 px-2">
        {matches.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-8 mt-20">
            <div className="text-6xl mb-4">💕</div>
            <h2 className="text-xl font-bold text-white/80">No matches yet</h2>
            <p className="text-white/50 mt-2">Start swiping to find your matches!</p>
          </div>
        ) : (
          <div className="space-y-1">
            {matches.map(match => (
              <MatchCard key={match.id} match={match} />
            ))}
          </div>
        )}
      </div>

      <BottomNav active="matches" />
    </div>
  )
}
