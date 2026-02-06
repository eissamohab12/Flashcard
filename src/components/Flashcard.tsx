import React, { useState } from 'react'
import { motion } from 'framer-motion'
import type { Card } from '../types'

type Props = {
  card: Card
  onRight: () => void
  onWrong: () => void
}

export default function Flashcard({ card, onRight, onWrong }: Props) {
  const [flipped, setFlipped] = useState(false)

  return (
    <div className="flex flex-col items-center justify-center gap-6 w-full">
      <motion.div
        className="w-96 h-64 cursor-pointer relative"
        onClick={() => setFlipped(!flipped)}
        initial={{ rotateY: 0 }}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.6 }}
        style={{ perspective: 1000 }}
      >
        <motion.div
          className="w-full h-full absolute flex items-center justify-center card text-3xl font-bold text-center px-6"
          initial={{ rotateY: 0 }}
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ duration: 0.6 }}
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
          }}
        >
          <span className="neon-text">{card.front}</span>
        </motion.div>

        <motion.div
          className="absolute w-full h-full flex items-center justify-center card text-3xl font-bold text-center px-6"
          initial={{ rotateY: 180 }}
          animate={{ rotateY: flipped ? 0 : 180 }}
          transition={{ duration: 0.6 }}
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
        >
          <span className="text-slate-200">{card.back}</span>
        </motion.div>
      </motion.div>

      {flipped && (
        <motion.div
          className="flex gap-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <button onClick={onWrong} className="px-6 py-2 rounded bg-red-600/20 border border-red-500/50 text-red-300 hover:bg-red-600/40">
            Wrong
          </button>
          <button onClick={onRight} className="px-6 py-2 rounded bg-green-600/20 border border-green-500/50 text-green-300 hover:bg-green-600/40">
            Right
          </button>
        </motion.div>
      )}

      {!flipped && <p className="text-slate-400 text-sm">Click to reveal answer</p>}
    </div>
  )
}
