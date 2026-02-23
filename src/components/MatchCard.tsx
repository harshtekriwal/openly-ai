'use client'

import Link from 'next/link'
import { Avatar } from './ui/Avatar'
import { MatchItem } from '@/types'

interface MatchCardProps {
  match: MatchItem
}

export function MatchCard({ match }: MatchCardProps) {
  const timeAgo = match.lastMessageAt
    ? formatTimeAgo(new Date(match.lastMessageAt))
    : 'New match!'

  return (
    <Link
      href={`/chat/${match.id}`}
      className="flex items-center gap-3 p-4 hover:bg-white/5 rounded-2xl transition-colors"
    >
      <Avatar src={match.character.photoUrl} name={match.character.name} size="lg" />
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-white truncate">{match.character.name}</h3>
          <span className="text-xs text-white/40 flex-shrink-0">{timeAgo}</span>
        </div>
        <p className="text-sm text-white/50 truncate mt-0.5">
          {match.lastMessage || 'Say something! 👋'}
        </p>
      </div>
    </Link>
  )
}

function formatTimeAgo(date: Date): string {
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (minutes < 1) return 'now'
  if (minutes < 60) return `${minutes}m`
  if (hours < 24) return `${hours}h`
  return `${days}d`
}
