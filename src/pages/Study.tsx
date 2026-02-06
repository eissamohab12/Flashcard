import React, { useState } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage'
import type { Deck, Card, StudySession } from '../types'
import Flashcard from '../components/Flashcard'
import WrongCardsReview from '../components/WrongCardsReview'

type SessionState = 'selecting' | 'studying' | 'review' | 'done'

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

export default function Study() {
  const [rawDecks] = useLocalStorage<any[]>('decks', [])
  const [studySessions, setStudySessions] = useLocalStorage<StudySession[]>('studySessions', [])
  const decks = migrateDecks(rawDecks)
  const [sessionState, setSessionState] = useState<SessionState>('selecting')
  const [selectedDeck, setSelectedDeck] = useState<Deck | null>(null)
  const [currentCardIndex, setCurrentCardIndex] = useState(0)
  const [wrongCards, setWrongCards] = useState<Card[]>([])
  const [correct, setCorrect] = useState(0)
  const [wrong, setWrong] = useState(0)
  const [isReview, setIsReview] = useState(false)
  const [startTime] = useState(Date.now())

  function startStudy(deck: Deck) {
    setSelectedDeck(deck)
    setSessionState('studying')
    setCurrentCardIndex(0)
    setWrongCards([])
    setCorrect(0)
    setWrong(0)
    setIsReview(false)
  }

  function handleRight() {
    setCorrect(correct + 1)
    nextCard()
  }

  function handleWrong() {
    const deck = selectedDeck!
    const currentCard = isReview ? wrongCards[currentCardIndex] : deck.cards[currentCardIndex]
    setWrong(wrong + 1)
    if (!wrongCards.find((c) => c.id === currentCard.id)) {
      setWrongCards([...wrongCards, currentCard])
    }
    nextCard()
  }

  function nextCard() {
    const cardsToShow = isReview ? wrongCards : selectedDeck!.cards
    if (currentCardIndex + 1 < cardsToShow.length) {
      setCurrentCardIndex(currentCardIndex + 1)
    } else {
      if (isReview) {
        setSessionState('done')
      } else if (wrongCards.length > 0) {
        setSessionState('review')
      } else {
        setSessionState('done')
      }
    }
  }

  function redoWrongCards() {
    setCurrentCardIndex(0)
    setSessionState('studying')
    setIsReview(true)
    setCorrect(0)
    setWrong(0)
  }

  function finishSession() {
    // Save the study session
    if (selectedDeck && (correct > 0 || wrong > 0)) {
      const accuracy = Math.round((correct / (correct + wrong)) * 100)
      const duration = Math.floor((Date.now() - startTime) / 1000)
      
      const session: StudySession = {
        id: `session-${Date.now()}`,
        deckId: selectedDeck.id,
        deckName: selectedDeck.name,
        date: new Date().toLocaleDateString(),
        correct,
        wrong,
        accuracy,
        duration,
      }
      
      setStudySessions([...studySessions, session])
    }
    
    setSessionState('selecting')
    setSelectedDeck(null)
  }

  // Selecting deck
  if (sessionState === 'selecting') {
    return (
      <div className="max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold neon-text mb-6">Select a Deck to Study</h2>
        {decks.length === 0 ? (
          <div className="card text-slate-300">No decks available. Create one first.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {decks.map((d) => (
              <button
                key={d.id}
                onClick={() => startStudy(d)}
                className="card hover:scale-[1.02] transition-transform text-left"
              >
                <h3 className="text-lg font-semibold neon-text">{d.name}</h3>
                <p className="text-sm text-slate-300">{d.cards.length} cards</p>
              </button>
            ))}
          </div>
        )}
      </div>
    )
  }

  if (!selectedDeck) return null

  const cardsToShow = isReview ? wrongCards : selectedDeck.cards

  if (cardsToShow.length === 0) {
    return <div className="card max-w-2xl mx-auto text-slate-300">No cards in this deck.</div>
  }

  const currentCard = cardsToShow[currentCardIndex]

  // Studying
  if (sessionState === 'studying') {
    return (
      <div className="max-w-4xl mx-auto flex flex-col items-center gap-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold neon-text">{selectedDeck.name}</h2>
          <p className="text-xs text-slate-400 mt-1">{selectedDeck.languagePair.from} → {selectedDeck.languagePair.to}</p>
          <p className="text-slate-400 mt-2">
            {currentCardIndex + 1} / {cardsToShow.length}
            {isReview && ' (Review)'}
          </p>
        </div>

        <Flashcard
          key={currentCard.id}
          card={currentCard}
          onRight={handleRight}
          onWrong={handleWrong}
        />

        <div className="text-center text-sm text-slate-400">
          Correct: {correct} | Wrong: {wrong}
        </div>

        <button
          onClick={finishSession}
          className="px-4 py-2 rounded border border-white/20 text-slate-300 hover:bg-white/5"
        >
          Exit Study
        </button>
      </div>
    )
  }

  // Review (wrong cards) screen
  if (sessionState === 'review') {
    return (
      <div className="max-w-4xl mx-auto flex flex-col items-center gap-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold neon-text">Study Complete!</h2>
          <p className="mt-2 text-slate-300">
            Correct: {correct} | Wrong: {wrong}
          </p>
        </div>

        <WrongCardsReview
          cards={wrongCards}
          onRedo={redoWrongCards}
          onQuit={finishSession}
        />
      </div>
    )
  }

  // Done
  if (sessionState === 'done') {
    const accuracy = correct + wrong > 0 ? Math.round((correct / (correct + wrong)) * 100) : 0
    return (
      <div className="max-w-2xl mx-auto card">
        <h2 className="text-3xl font-bold neon-text text-center">Study Session Complete!</h2>

        <div className="mt-6 space-y-4">
          <div className="flex justify-between text-lg">
            <span className="text-slate-300">Correct Answers:</span>
            <span className="text-green-300 font-semibold">{correct}</span>
          </div>
          <div className="flex justify-between text-lg">
            <span className="text-slate-300">Wrong Answers:</span>
            <span className="text-red-300 font-semibold">{wrong}</span>
          </div>
          <div className="flex justify-between text-lg border-t border-white/10 pt-4">
            <span className="text-slate-300">Accuracy:</span>
            <span className="neon-text font-bold text-xl">{accuracy}%</span>
          </div>
        </div>

        <button
          onClick={finishSession}
          className="w-full mt-6 px-4 py-3 rounded bg-gradient-to-r from-[#7a00ff] to-[#00ffd1] text-black font-semibold"
        >
          Back to Decks
        </button>
      </div>
    )
  }

  return null
}
