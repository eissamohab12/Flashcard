export type Card = {
  id: string
  arabic: string
  english: string
}

export type Deck = {
  id: string
  name: string
  cards: Card[]
  createdAt: string
}
