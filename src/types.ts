export type Card = {
  id: string
  front: string
  back: string
}

export type LanguagePair = {
  from: string
  to: string
}

export type Deck = {
  id: string
  name: string
  cards: Card[]
  createdAt: string
  languagePair: LanguagePair
}

export type StudySession = {
  id: string
  deckId: string
  deckName: string
  date: string
  correct: number
  wrong: number
  accuracy: number
  duration: number // seconds
}

export type QuizResult = {
  id: string
  deckId: string
  deckName: string
  date: string
  mode: 'multiple-choice' | 'fill-in-blank'
  correct: number
  total: number
  accuracy: number
  duration: number
}

export type Statistics = {
  totalSessionsStudied: number
  totalCardsStudied: number
  totalQuizzesTaken: number
  totalAccuracy: number
  dailyStreak: number
  lastStudyDate: string | null
  totalStudyTime: number // seconds
  weakestCards: Array<{ cardId: string; front: string; back: string; wrongCount: number }>
}
