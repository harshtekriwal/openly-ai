'use client'

import Link from 'next/link'

interface BottomNavProps {
  active: 'discover' | 'matches' | 'creator' | 'profile'
}

const tabs = [
  { id: 'discover' as const, label: 'Discover', href: '/discover', icon: '🔥' },
  { id: 'matches' as const, label: 'Matches', href: '/matches', icon: '💬' },
  { id: 'creator' as const, label: 'Creator', href: '/creator', icon: '✨' },
  { id: 'profile' as const, label: 'Profile', href: '/profile', icon: '👤' },
]

export function BottomNav({ active }: BottomNavProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-[#0a0a0f]/95 backdrop-blur-xl border-t border-white/10 z-40">
      <div className="max-w-md mx-auto flex items-center justify-around h-16">
        {tabs.map(tab => (
          <Link
            key={tab.id}
            href={tab.href}
            className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-all ${
              active === tab.id
                ? 'text-pink-400'
                : 'text-white/40 hover:text-white/60'
            }`}
          >
            <span className="text-xl">{tab.icon}</span>
            <span className="text-[10px] font-medium">{tab.label}</span>
          </Link>
        ))}
      </div>
    </nav>
  )
}
