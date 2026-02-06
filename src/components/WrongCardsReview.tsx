import React from 'react'
import type { Card } from '../types'

type Props = {
  cards: Card[]
  onRedo: () => void
  onQuit: () => void
}

export default function WrongCardsReview({ cards, onRedo, onQuit }: Props) {
  return (
    <div className="max-w-2xl mx-auto card">
      <h3 className="text-2xl font-bold neon-text">Cards to Review</h3>
      <p className="mt-2 text-slate-300">{cards.length} card(s) need more practice.</p>

      <div className="mt-4 space-y-2 max-h-64 overflow-y-auto">
        {cards.map((c) => (
          <div key={c.id} className="p-3 rounded border border-white/10 flex items-center justify-between">
            <div>
              <div className="font-semibold text-neon">{c.arabic}</div>
              <div className="text-sm text-slate-400">{c.english}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 flex gap-4">
        <button onClick={onRedo} className="flex-1 px-4 py-2 rounded bg-gradient-to-r from-[#7a00ff] to-[#00ffd1] text-black font-semibold">
          Redo Wrong Cards
        </button>
        <button onClick={onQuit} className="flex-1 px-4 py-2 rounded border border-white/20 text-slate-300">
          Finish
        </button>
      </div>
    </div>
  )
}
