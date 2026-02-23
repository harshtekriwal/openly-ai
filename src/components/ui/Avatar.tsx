'use client'

import Image from 'next/image'

interface AvatarProps {
  src?: string | null
  name: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export function Avatar({ src, name, size = 'md', className = '' }: AvatarProps) {
  const sizes = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-12 h-12 text-sm',
    lg: 'w-16 h-16 text-lg',
  }

  const initial = name.charAt(0).toUpperCase()

  if (src) {
    return (
      <div className={`${sizes[size]} rounded-full overflow-hidden bg-white/10 flex-shrink-0 ${className}`}>
        <Image src={src} alt={name} width={64} height={64} className="w-full h-full object-cover" />
      </div>
    )
  }

  return (
    <div className={`${sizes[size]} rounded-full bg-gradient-to-br from-pink-500 to-purple-500 flex items-center justify-center text-white font-bold flex-shrink-0 ${className}`}>
      {initial}
    </div>
  )
}
