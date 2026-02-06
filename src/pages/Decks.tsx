import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useLocalStorage } from '../hooks/useLocalStorage'
import type { Deck, LanguagePair } from '../types'
import DeckCard from '../components/DeckCard'
import CreateDeckModal from '../components/CreateDeckModal'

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

export default function Decks() {
  const navigate = useNavigate()
  const [rawDecks, setRawDecks] = useLocalStorage<any[]>('decks', [])
  const decks = migrateDecks(rawDecks)
  const [open, setOpen] = useState(false)

  function createDeck(name: string, languagePair: LanguagePair) {
    const newDeck: Deck = {
      id: `${Date.now()}`,
      name,
      cards: [],
      createdAt: new Date().toISOString(),
      languagePair,
    }
    setRawDecks([newDeck, ...rawDecks])
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold neon-text">Decks</h2>
        <div>
          <button onClick={() => setOpen(true)} className="px-4 py-2 rounded bg-gradient-to-r from-[#7a00ff] to-[#00ffd1] text-black">
            + New Deck
          </button>
        </div>
      </div>

      {decks.length === 0 ? (
        <div className="card">
          <p className="text-slate-300">No decks yet — create one to get started.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {decks.map((d) => (
            <div key={d.id} onClick={() => navigate(`/decks/${d.id}`)}>
              <DeckCard deck={d} />
            </div>
          ))}
        </div>
      )}

      <CreateDeckModal open={open} onClose={() => setOpen(false)} onCreate={createDeck} />
    </div>
  )
}
