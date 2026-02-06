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
  const [arabic, setArabic] = useState('')
  const [english, setEnglish] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!arabic.trim() || !english.trim()) return

    const newCard: Card = {
      id: `${Date.now()}`,
      arabic: arabic.trim(),
      english: english.trim(),
    }
    onAddCard(newCard)
    setArabic('')
    setEnglish('')
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <form onSubmit={handleSubmit} className="relative z-10 w-full max-w-md card">
        <h3 className="text-lg font-semibold neon-text">Add Card to {deck.name}</h3>
        
        <input
          className="mt-4 w-full p-2 rounded bg-transparent border border-white/10"
          placeholder="Arabic word"
          value={arabic}
          onChange={(e) => setArabic(e.target.value)}
          autoFocus
        />
        
        <input
          className="mt-2 w-full p-2 rounded bg-transparent border border-white/10"
          placeholder="English translation"
          value={english}
          onChange={(e) => setEnglish(e.target.value)}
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
