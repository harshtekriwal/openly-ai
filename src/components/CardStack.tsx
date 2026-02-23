'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { SwipeCard } from './SwipeCard'
import { CharacterCard } from '@/types'

interface CardStackProps {
  characters: CharacterCard[]
  onSwipe: (characterId: string, direction: 'left' | 'right') => Promise<boolean>
}

export function CardStack({ characters, onSwipe }: CardStackProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [matchPopup, setMatchPopup] = useState<CharacterCard | null>(null)

  const handleSwipe = async (direction: 'left' | 'right') => {
    const character = characters[currentIndex]
    if (!character) return

    const matched = await onSwipe(character.id, direction)
    if (matched) {
      setMatchPopup(character)
      setTimeout(() => setMatchPopup(null), 2500)
    }
    setCurrentIndex(prev => prev + 1)
  }

  const visibleCards = characters.slice(currentIndex, currentIndex + 2)

  if (currentIndex >= characters.length) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center px-8">
        <div className="text-6xl mb-4">🔍</div>
        <h2 className="text-2xl font-bold text-white/80">No more profiles</h2>
        <p className="text-white/50 mt-2">Check back later for new characters!</p>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col items-center">
      {/* Card area */}
      <div className="relative w-full max-w-sm h-[500px] mx-auto">
        <AnimatePresence>
          {[...visibleCards].reverse().map((character, i) => (
            <SwipeCard
              key={character.id}
              character={character}
              onSwipe={handleSwipe}
              isTop={i === visibleCards.length - 1}
            />
          ))}
        </AnimatePresence>
      </div>

      {/* Action buttons */}
      <div className="flex items-center gap-6 mt-6">
        <button
          onClick={() => handleSwipe('left')}
          className="w-16 h-16 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-2xl hover:bg-red-500/20 hover:border-red-500/40 transition-all"
        >
          ✕
        </button>
        <button
          onClick={() => handleSwipe('right')}
          className="w-20 h-20 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 flex items-center justify-center text-3xl shadow-lg shadow-pink-500/25 hover:scale-105 transition-transform"
        >
          ❤️
        </button>
        <button
          onClick={() => handleSwipe('right')}
          className="w-16 h-16 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-2xl hover:bg-blue-500/20 hover:border-blue-500/40 transition-all"
        >
          ⭐
        </button>
      </div>

      {/* Match popup */}
      <AnimatePresence>
        {matchPopup && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
            onClick={() => setMatchPopup(null)}
          >
            <motion.div
              initial={{ y: 50 }}
              animate={{ y: 0 }}
              className="text-center"
            >
              <h2 className="text-5xl font-bold bg-gradient-to-r from-pink-400 to-rose-400 bg-clip-text text-transparent">
                It&apos;s a Match!
              </h2>
              <p className="text-white/70 mt-3 text-lg">
                You and {matchPopup.name} liked each other
              </p>
              <p className="text-white/50 mt-1">Go to Matches to start chatting!</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
