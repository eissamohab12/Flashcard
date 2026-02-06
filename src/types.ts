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
