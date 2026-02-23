export interface UserProfile {
  id: string
  email: string
  username: string
  displayName: string | null
  bio: string | null
  age: number | null
  gender: string | null
  photoUrl: string | null
}

export interface CharacterCard {
  id: string
  name: string
  age: number
  gender: string
  bio: string
  photoUrl: string
  personality: {
    traits: string[]
    chattingStyle: string
    flirtStyle: string
  }
}

export interface MatchItem {
  id: string
  character: CharacterCard
  lastMessage: string | null
  lastMessageAt: string | null
  createdAt: string
}

export interface ChatMessageType {
  id: string
  role: 'user' | 'character'
  content: string
  createdAt: string
}
