export type ItemType = 'job' | 'exam'
export type ItemStatus = 'wishlist' | 'applied' | 'interview' | 'offer' | 'rejected' | 'scheduled' | 'completed'

export interface Attachment {
  id: string
  itemId: string
  name: string
  url: string
  createdAt: string
}

export interface BoardItem {
  id: string
  userId: string
  title: string
  organization: string
  type: ItemType
  status: ItemStatus
  description?: string
  link?: string
  dueDate?: string
  reminderAt?: string
  archived: boolean
  createdAt: string
  updatedAt: string
}

export interface UserProfile {
  id: string
  email: string
  isGuest: boolean
}

export interface AiSettings {
  provider: 'openai' | 'anthropic' | 'none'
  apiKey: string
  model: string
}

export interface PrepSuggestion {
  summary: string
  steps: string[]
  questions: string[]
}
