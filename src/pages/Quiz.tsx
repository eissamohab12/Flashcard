import React, { useState } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage'
import type { Deck, Card, QuizResult } from '../types'

type QuizMode = 'multiple-choice' | 'fill-in-blank'
type QuizState = 'selecting' | 'quiz' | 'done'

function migrateDecks(rawDecks: any[]) {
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

function generateDistractors(correctAnswer: string, allCards: Card[]): string[] {
  const distractor1 = allCards.find(c => c.back !== correctAnswer)?.back || 'Unknown'
  const distractor2 = allCards.find((c) => c.back !== correctAnswer && c.back !== distractor1)?.back || 'Incorrect'
  const distractor3 = allCards.find((c) => c.back !== correctAnswer && c.back !== distractor1 && c.back !== distractor2)?.back || 'Wrong'
  
  const distractors = [distractor1, distractor2, distractor3]
  return distractors.filter(d => d !== correctAnswer)
}

function fuzzyMatch(input: string, correct: string): boolean {
  const clean = (s: string) => s.toLowerCase().trim()
  const inp = clean(input)
  const cor = clean(correct)
  
  if (inp === cor) return true
  
  // Allow 1 character difference
  const distance = Math.abs(inp.length - cor.length)
  if (distance > 1) return false
  
  return true
}

export default function Quiz() {
  const [rawDecks] = useLocalStorage<any[]>('decks', [])
  const [quizResults, setQuizResults] = useLocalStorage<QuizResult[]>('quizResults', [])
  const decks = migrateDecks(rawDecks)
  
  const [quizState, setQuizState] = useState<QuizState>('selecting')
  const [selectedDeck, setSelectedDeck] = useState<Deck | null>(null)
  const [quizMode, setQuizMode] = useState<QuizMode>('multiple-choice')
  const [currentCardIndex, setCurrentCardIndex] = useState(0)
  const [correct, setCorrect] = useState(0)
  const [answerInput, setAnswerInput] = useState('')
  const [startTime] = useState(Date.now())

  function startQuiz(deck: Deck, mode: QuizMode) {
    setSelectedDeck(deck)
    setQuizMode(mode)
    setQuizState('quiz')
    setCurrentCardIndex(0)
    setCorrect(0)
    setAnswerInput('')
  }

  function handleMCAnswer(answer: string) {
    const currentCard = selectedDeck!.cards[currentCardIndex]
    if (answer === currentCard.back) {
      setCorrect(correct + 1)
    }
    nextQuestion()
  }

  function handleFillAnswer() {
    const currentCard = selectedDeck!.cards[currentCardIndex]
    if (fuzzyMatch(answerInput, currentCard.back)) {
      setCorrect(correct + 1)
    }
    setAnswerInput('')
    nextQuestion()
  }

  function nextQuestion() {
    if (currentCardIndex < selectedDeck!.cards.length - 1) {
      setCurrentCardIndex(currentCardIndex + 1)
    } else {
      endQuiz()
    }
  }

  function endQuiz() {
    const total = selectedDeck!.cards.length
    const accuracy = Math.round((correct / total) * 100)
    const duration = Math.floor((Date.now() - startTime) / 1000)
    
    const result: QuizResult = {
      id: `quiz-${Date.now()}`,
      deckId: selectedDeck!.id,
      deckName: selectedDeck!.name,
      date: new Date().toLocaleDateString(),
      mode: quizMode,
      correct,
      total,
      accuracy,
      duration,
    }
    
    setQuizResults([...quizResults, result])
    setQuizState('done')
  }

  function resetQuiz() {
    setQuizState('selecting')
    setSelectedDeck(null)
    setCorrect(0)
    setCurrentCardIndex(0)
    setAnswerInput('')
  }

  if (quizState === 'selecting') {
    return (
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold mb-8 neon-text">Quiz Mode</h1>
        <div className="grid grid-cols-1 gap-6">
          {decks.length === 0 ? (
            <p className="text-slate-400">No decks available. Create a deck first!</p>
          ) : (
            decks.map(deck => (
              <div key={deck.id} className="card p-6">
                <h2 className="text-2xl font-bold text-white mb-2">{deck.name}</h2>
                <p className="text-slate-400 mb-4">{deck.cards.length} cards • {deck.languagePair.from} → {deck.languagePair.to}</p>
                <div className="flex gap-4">
                  <button
                    onClick={() => startQuiz(deck, 'multiple-choice')}
                    className="px-6 py-2 rounded bg-blue-600/20 border border-blue-500/50 text-blue-300 hover:bg-blue-600/40"
                  >
                    Multiple Choice
                  </button>
                  <button
                    onClick={() => startQuiz(deck, 'fill-in-blank')}
                    className="px-6 py-2 rounded bg-purple-600/20 border border-purple-500/50 text-purple-300 hover:bg-purple-600/40"
                  >
                    Fill in Blank
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    )
  }

  if (quizState === 'quiz' && selectedDeck) {
    const currentCard = selectedDeck.cards[currentCardIndex]
    const progress = `${currentCardIndex + 1} / ${selectedDeck.cards.length}`

    if (quizMode === 'multiple-choice') {
      const answers = [currentCard.back, ...generateDistractors(currentCard.back, selectedDeck.cards)].sort(() => Math.random() - 0.5)

      return (
        <div className="max-w-2xl mx-auto">
          <h1 className="text-3xl font-bold mb-2 neon-text">{selectedDeck.name}</h1>
          <p className="text-slate-400 mb-6">{progress}</p>

          <div className="card p-8 mb-8">
            <p className="text-slate-400 mb-2">Translate:</p>
            <p className="text-3xl font-bold text-white">{currentCard.front}</p>
          </div>

          <div className="grid grid-cols-1 gap-4 mb-8">
            {answers.map((answer, i) => (
              <button
                key={i}
                onClick={() => handleMCAnswer(answer)}
                className="p-4 rounded border border-slate-600/50 text-slate-200 hover:border-blue-500/50 hover:bg-blue-600/10 transition"
              >
                {answer}
              </button>
            ))}
          </div>

          <button
            onClick={resetQuiz}
            className="px-6 py-2 rounded bg-slate-600/20 border border-slate-500/50 text-slate-300 hover:bg-slate-600/40"
          >
            Cancel Quiz
          </button>
        </div>
      )
    } else {
      return (
        <div className="max-w-2xl mx-auto">
          <h1 className="text-3xl font-bold mb-2 neon-text">{selectedDeck.name}</h1>
          <p className="text-slate-400 mb-6">{progress}</p>

          <div className="card p-8 mb-8">
            <p className="text-slate-400 mb-2">Translate:</p>
            <p className="text-3xl font-bold text-white mb-8">{currentCard.front}</p>
            
            <input
              type="text"
              value={answerInput}
              onChange={(e) => setAnswerInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && answerInput && handleFillAnswer()}
              placeholder="Type your answer..."
              className="w-full px-4 py-2 rounded bg-slate-900/50 border border-slate-600 text-white placeholder-slate-500 focus:border-blue-500/50 outline-none"
            />
          </div>

          <div className="flex gap-4">
            <button
              onClick={handleFillAnswer}
              disabled={!answerInput}
              className="px-6 py-2 rounded bg-green-600/20 border border-green-500/50 text-green-300 hover:bg-green-600/40 disabled:opacity-50"
            >
              Submit Answer
            </button>
            <button
              onClick={resetQuiz}
              className="px-6 py-2 rounded bg-slate-600/20 border border-slate-500/50 text-slate-300 hover:bg-slate-600/40"
            >
              Cancel Quiz
            </button>
          </div>
        </div>
      )
    }
  }

  if (quizState === 'done' && selectedDeck) {
    const total = selectedDeck.cards.length
    const accuracy = Math.round((correct / total) * 100)

    return (
      <div className="max-w-2xl mx-auto">
        <h1 className="text-4xl font-bold mb-8 text-center neon-text">Quiz Complete!</h1>
        
        <div className="card p-8 mb-8 text-center">
          <p className="text-slate-400 mb-2">Deck: {selectedDeck.name}</p>
          <p className="text-5xl font-bold mb-4">{accuracy}%</p>
          <p className="text-xl text-slate-300 mb-2">
            {correct} correct out of {total}
          </p>
          <p className="text-slate-400">Mode: {quizMode === 'multiple-choice' ? 'Multiple Choice' : 'Fill in Blank'}</p>
        </div>

        <div className="flex gap-4 justify-center">
          <button
            onClick={resetQuiz}
            className="px-8 py-3 rounded bg-blue-600/20 border border-blue-500/50 text-blue-300 hover:bg-blue-600/40"
          >
            Try Another Quiz
          </button>
          <button
            onClick={() => window.location.href = '/decks'}
            className="px-8 py-3 rounded bg-slate-600/20 border border-slate-500/50 text-slate-300 hover:bg-slate-600/40"
          >
            Back to Decks
          </button>
        </div>
      </div>
    )
  }

  return null
}
