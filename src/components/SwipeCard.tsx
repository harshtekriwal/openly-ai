'use client'

import Image from 'next/image'
import { motion, useMotionValue, useTransform, PanInfo } from 'framer-motion'
import { CharacterCard } from '@/types'

interface SwipeCardProps {
  character: CharacterCard
  onSwipe: (direction: 'left' | 'right') => void
  isTop: boolean
}

export function SwipeCard({ character, onSwipe, isTop }: SwipeCardProps) {
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-300, 0, 300], [-25, 0, 25])
  const likeOpacity = useTransform(x, [0, 100], [0, 1])
  const nopeOpacity = useTransform(x, [-100, 0], [1, 0])

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x > 120) {
      onSwipe('right')
    } else if (info.offset.x < -120) {
      onSwipe('left')
    }
  }

  const personality = character.personality as { traits: string[]; chattingStyle: string; flirtStyle: string }

  return (
    <motion.div
      className="absolute w-full h-full cursor-grab active:cursor-grabbing"
      style={{ x, rotate, zIndex: isTop ? 10 : 0 }}
      drag={isTop ? 'x' : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.9}
      onDragEnd={handleDragEnd}
      whileDrag={{ scale: 1.02 }}
      animate={isTop ? {} : { scale: 0.95, y: 10 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
    >
      <div className="w-full h-full rounded-3xl overflow-hidden relative bg-gradient-to-br from-purple-900/50 to-pink-900/50 border border-white/10 shadow-2xl">
        {/* Character image */}
        <Image
          src={character.photoUrl}
          alt={character.name}
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/80" />

        {/* Like/Nope stamps */}
        {isTop && (
          <>
            <motion.div
              className="absolute top-8 left-8 border-4 border-green-400 text-green-400 text-3xl font-bold px-4 py-2 rounded-xl rotate-[-15deg] z-10"
              style={{ opacity: likeOpacity }}
            >
              LIKE
            </motion.div>
            <motion.div
              className="absolute top-8 right-8 border-4 border-red-400 text-red-400 text-3xl font-bold px-4 py-2 rounded-xl rotate-[15deg] z-10"
              style={{ opacity: nopeOpacity }}
            >
              NOPE
            </motion.div>
          </>
        )}

        {/* Character info overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-6 z-10">
          <h2 className="text-3xl font-bold text-white">
            {character.name}, {character.age}
          </h2>
          <p className="text-white/70 mt-1 line-clamp-2">{character.bio}</p>
          <div className="flex flex-wrap gap-2 mt-3">
            {personality.traits.slice(0, 3).map((trait) => (
              <span key={trait} className="px-3 py-1 bg-white/10 rounded-full text-xs text-white/80">
                {trait}
              </span>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
