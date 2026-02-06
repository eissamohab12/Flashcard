import React, { useState } from 'react'
import type { Deck, Card } from '../types'

type Props = {
  deck: Deck
  onAddCard: (card: Card) => void
  onClose: () => void
  open?: boolean
}

export default function AddCardModal({ deck, onAddCard, onClose, open = true }: Props) {
  if (!open) return null
  const [front, setFront] = useState('')
  const [back, setBack] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!front.trim() || !back.trim()) return

    const newCard: Card = {
      id: `${Date.now()}`,
      front: front.trim(),
      back: back.trim(),
    }
    onAddCard(newCard)
    setFront('')
    setBack('')
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <form onSubmit={handleSubmit} className="relative z-10 w-full max-w-md card">
        <h3 className="text-lg font-semibold neon-text">Add Card to {deck.name}</h3>
        
        <input
          className="mt-4 w-full p-2 rounded bg-transparent border border-white/10"
          placeholder={deck.languagePair.from}
          value={front}
          onChange={(e) => setFront(e.target.value)}
          autoFocus
        />
        
        <input
          className="mt-2 w-full p-2 rounded bg-transparent border border-white/10"
          placeholder={deck.languagePair.to}
          value={back}
          onChange={(e) => setBack(e.target.value)}
        />

        <div className="mt-4 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="px-3 py-1 rounded bg-white/5">
            Cancel
          </button>
          <button type="submit" className="px-3 py-1 rounded bg-gradient-to-r from-[#7a00ff] to-[#00ffd1] text-black">
            Add Card
          </button>
        </div>
      </form>
    </div>
  )
}
