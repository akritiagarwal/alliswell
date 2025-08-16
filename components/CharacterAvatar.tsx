'use client'

import { motion } from 'framer-motion'

interface CharacterAvatarProps {
  emoji: string
  name: string
  theme: string
  tone: 'warm' | 'calm' | 'coachy'
  size?: 'sm' | 'md' | 'lg'
  showName?: boolean
  className?: string
}

export function CharacterAvatar({
  emoji,
  name,
  theme,
  tone,
  size = 'md',
  showName = false,
  className = ''
}: CharacterAvatarProps) {
  const sizeClasses = {
    sm: 'w-8 h-8 text-lg',
    md: 'w-12 h-12 text-2xl',
    lg: 'w-16 h-16 text-3xl'
  }

  const toneColors = {
    warm: 'bg-orange-100 border-orange-200',
    calm: 'bg-blue-100 border-blue-200',
    coachy: 'bg-green-100 border-green-200'
  }

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className={`
          ${sizeClasses[size]}
          ${toneColors[tone]}
          rounded-full border-2 flex items-center justify-center
          shadow-sm hover:shadow-md transition-shadow
        `}
        title={`${name} (${theme})`}
      >
        {emoji}
      </motion.div>
      
      {showName && (
        <motion.div
          initial={{ x: -10, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="text-sm font-medium text-gray-700"
        >
          {name}
        </motion.div>
      )}
    </div>
  )
}

// Character selection component for testing
export function CharacterSelector({
  characters,
  selectedCharacter,
  onSelectCharacter
}: {
  characters: Array<{
    id: string
    name: string
    emoji: string
    theme: string
    baselineTone: 'warm' | 'calm' | 'coachy'
  }>
  selectedCharacter?: string
  onSelectCharacter: (characterId: string) => void
}) {
  return (
    <div className="flex flex-wrap gap-2 p-4 bg-gray-50 rounded-lg">
      {characters.map((character) => (
        <motion.button
          key={character.id}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onSelectCharacter(character.id)}
          className={`
            flex items-center gap-2 px-3 py-2 rounded-lg border-2 transition-colors
            ${selectedCharacter === character.id
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-200 bg-white hover:border-gray-300'
            }
          `}
        >
          <span className="text-xl">{character.emoji}</span>
          <span className="text-sm font-medium">{character.name}</span>
        </motion.button>
      ))}
    </div>
  )
} 