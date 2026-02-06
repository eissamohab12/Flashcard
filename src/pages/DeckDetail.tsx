import React, { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useLocalStorage } from '../hooks/useLocalStorage'
import type { Deck, Card } from '../types'
import AddCardModal from '../components/AddCardModal'

function migrateDecks(rawDecks: any[]): Deck[] {
  return rawDecks.map((d: any) => ({
    ...d,
    languagePair: d.languagePair || { from: 'Arabic', to: 'English' },
    cards: (d.cards || []).map((c: any) => ({
      id: c.id,
      front: c.front || c.arabic || '',
      back: c.back || c.english || '',
    })),
  }))
}

export default function DeckDetail() {
  const { deckId } = useParams<{ deckId: string }>()
  const navigate = useNavigate()
  const [rawDecks, setRawDecks] = useLocalStorage<any[]>('decks', [])
  const decks = migrateDecks(rawDecks)
  const [showAddCard, setShowAddCard] = useState(false)

  const deck = decks.find((d) => d.id === deckId)

  if (!deck) {
    return (
      <div className="card max-w-4xl mx-auto">
        <p className="text-slate-300">Deck not found.</p>
        <button onClick={() => navigate('/decks')} className="mt-4 px-4 py-2 rounded bg-white/5">
          Back to Decks
        </button>
      </div>
    )
  }

  function addCard(card: Card) {
    const updatedDecks = rawDecks.map((d) =>
      d.id === deckId ? { ...d, cards: [...d.cards, card] } : d
    )
    setRawDecks(updatedDecks)
  }

  function deleteCard(cardId: string) {
    const updatedDecks = rawDecks.map((d: any) =>
      d.id === deckId ? { ...d, cards: d.cards.filter((c: Card) => c.id !== cardId) } : d
    )
    setRawDecks(updatedDecks)
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <button onClick={() => navigate('/decks')} className="text-slate-400 hover:text-slate-300 mb-2">
            ← Back
          </button>
          <h2 className="text-2xl font-bold neon-text">{deck.name}</h2>
          <p className="text-slate-400">{deck.cards.length} cards • {deck.languagePair.from} → {deck.languagePair.to}</p>
        </div>
        <button
          onClick={() => setShowAddCard(true)}
          className="px-4 py-2 rounded bg-gradient-to-r from-[#7a00ff] to-[#00ffd1] text-black"
        >
          + Add Card
        </button>
      </div>

      {deck.cards.length === 0 ? (
        <div className="card text-slate-300">No cards yet. Add some to get started.</div>
      ) : (
        <div className="space-y-2">
          {deck.cards.map((card) => (
            <div key={card.id} className="card flex items-center justify-between">
              <div>
                <div className="font-semibold neon-text">{card.front}</div>
                <div className="text-sm text-slate-400">{card.back}</div>
              </div>
              <button
                onClick={() => deleteCard(card.id)}
                className="px-3 py-1 rounded text-red-300 border border-red-500/30 hover:bg-red-600/20"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}

      <AddCardModal deck={deck} onAddCard={addCard} onClose={() => setShowAddCard(false)} open={showAddCard} />
    </div>
  )
}
