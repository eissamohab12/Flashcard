import React from 'react'
import type { Deck } from '../types'

type Props = {
  deck: Deck
}

export default function DeckCard({ deck }: Props) {
  return (
    <div className="card hover:scale-[1.02] transition-transform cursor-pointer">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold neon-text">{deck.name}</h3>
          <p className="text-sm text-slate-300">{deck.cards.length} cards</p>
          <p className="text-xs text-slate-400 mt-1">{deck.languagePair.from} → {deck.languagePair.to}</p>
        </div>
        <div className="text-slate-400 text-xs">{new Date(deck.createdAt).toLocaleDateString()}</div>
      </div>
    </div>
  )
}
