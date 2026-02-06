import React, { useMemo } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage'
import type { StudySession, QuizResult } from '../types'

export default function Stats() {
  const [studySessions] = useLocalStorage<StudySession[]>('studySessions', [])
  const [quizResults] = useLocalStorage<QuizResult[]>('quizResults', [])

  const stats = useMemo(() => {
    if (studySessions.length === 0 && quizResults.length === 0) {
      return {
        totalSessionsStudied: 0,
        totalCardsStudied: 0,
        totalQuizzesTaken: 0,
        totalAccuracy: 0,
        totalStudyTime: 0,
        dailyStreak: 0,
        lastStudyDate: null,
        bestDayAccuracy: 0,
        weakestDecks: [] as any[],
      }
    }

    const totalSessionsStudied = studySessions.length
    const totalCardsStudied = studySessions.reduce((sum, s) => sum + s.correct + s.wrong, 0)
    const totalQuizzesTaken = quizResults.length
    
    const totalCorrect = studySessions.reduce((sum, s) => sum + s.correct, 0) + 
                         quizResults.reduce((sum, q) => sum + q.correct, 0)
    const totalQuestions = totalCardsStudied + quizResults.reduce((sum, q) => sum + q.total, 0)
    const totalAccuracy = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0

    const totalStudyTime = studySessions.reduce((sum, s) => sum + (s.duration || 0), 0) +
                           quizResults.reduce((sum, q) => sum + (q.duration || 0), 0)

    // Calculate daily streak
    let dailyStreak = 0
    let currentDate = new Date()
    const sessionDates = new Set(studySessions.map(s => s.date))
    
    while (sessionDates.has(currentDate.toLocaleDateString())) {
      dailyStreak++
      currentDate.setDate(currentDate.getDate() - 1)
    }

    // Best day accuracy
    const dayAccuracy = new Map<string, { correct: number; total: number }>()
    studySessions.forEach(s => {
      const existing = dayAccuracy.get(s.date) || { correct: 0, total: 0 }
      dayAccuracy.set(s.date, {
        correct: existing.correct + s.correct,
        total: existing.total + s.correct + s.wrong,
      })
    })

    let bestDayAccuracy = 0
    dayAccuracy.forEach(({ correct, total }) => {
      const accuracy = Math.round((correct / total) * 100)
      if (accuracy > bestDayAccuracy) bestDayAccuracy = accuracy
    })

    // Weakest decks
    const deckStats = new Map<string, { correct: number; wrong: number; name: string }>()
    studySessions.forEach(s => {
      const existing = deckStats.get(s.deckId) || { correct: 0, wrong: 0, name: s.deckName }
      deckStats.set(s.deckId, {
        correct: existing.correct + s.correct,
        wrong: existing.wrong + s.wrong,
        name: existing.name,
      })
    })

    const weakestDecks = Array.from(deckStats.entries())
      .map(([id, { correct, wrong, name }]) => ({
        id,
        name,
        accuracy: Math.round((correct / (correct + wrong)) * 100),
        correct,
        wrong,
      }))
      .sort((a, b) => a.accuracy - b.accuracy)
      .slice(0, 5)

    return {
      totalSessionsStudied,
      totalCardsStudied,
      totalQuizzesTaken,
      totalAccuracy,
      totalStudyTime,
      dailyStreak,
      lastStudyDate: studySessions.length > 0 ? studySessions[studySessions.length - 1].date : null,
      bestDayAccuracy,
      weakestDecks,
    }
  }, [studySessions, quizResults])

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    if (hours > 0) return `${hours}h ${minutes}m`
    return `${minutes}m`
  }

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-4xl font-bold mb-8 neon-text">Statistics</h1>

      {studySessions.length === 0 && quizResults.length === 0 ? (
        <div className="card p-8 text-center">
          <p className="text-slate-400 mb-4">No study data yet. Start studying to see your statistics!</p>
          <a href="/study" className="text-blue-400 hover:text-blue-300">Go to Study Mode →</a>
        </div>
      ) : (
        <>
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="card p-6 text-center">
              <p className="text-slate-400 text-sm mb-2">STUDY SESSIONS</p>
              <p className="text-4xl font-bold neon-text">{stats.totalSessionsStudied}</p>
            </div>

            <div className="card p-6 text-center">
              <p className="text-slate-400 text-sm mb-2">CARDS STUDIED</p>
              <p className="text-4xl font-bold text-blue-400">{stats.totalCardsStudied}</p>
            </div>

            <div className="card p-6 text-center">
              <p className="text-slate-400 text-sm mb-2">OVERALL ACCURACY</p>
              <p className="text-4xl font-bold text-green-400">{stats.totalAccuracy}%</p>
            </div>

            <div className="card p-6 text-center">
              <p className="text-slate-400 text-sm mb-2">DAILY STREAK</p>
              <p className="text-4xl font-bold text-purple-400">{stats.dailyStreak} 🔥</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            {/* Study Time */}
            <div className="card p-6">
              <h2 className="text-xl font-bold text-white mb-4">Total Study Time</h2>
              <p className="text-3xl font-bold text-cyan-400">{formatTime(stats.totalStudyTime)}</p>
              <p className="text-slate-400 text-sm mt-2">{stats.totalQuizzesTaken} quizzes completed</p>
            </div>

            {/* Last Study */}
            <div className="card p-6">
              <h2 className="text-xl font-bold text-white mb-4">Last Study Session</h2>
              <p className="text-2xl font-bold text-slate-200">
                {stats.lastStudyDate ? stats.lastStudyDate : 'Never'}
              </p>
              <p className="text-slate-400 text-sm mt-2">Best day accuracy: {stats.bestDayAccuracy}%</p>
            </div>
          </div>

          {/* Weakest Decks */}
          {stats.weakestDecks.length > 0 && (
            <div className="card p-6">
              <h2 className="text-xl font-bold text-white mb-4">Decks Needing Practice</h2>
              <div className="space-y-3">
                {stats.weakestDecks.map(deck => (
                  <div key={deck.id} className="flex items-center justify-between p-3 bg-slate-900/50 rounded">
                    <div>
                      <p className="text-white font-semibold">{deck.name}</p>
                      <p className="text-sm text-slate-400">
                        {deck.correct} correct, {deck.wrong} wrong
                      </p>
                    </div>
                    <div className="text-right">
                      <p className={`text-lg font-bold ${deck.accuracy < 50 ? 'text-red-400' : deck.accuracy < 70 ? 'text-yellow-400' : 'text-green-400'}`}>
                        {deck.accuracy}%
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recent Sessions */}
          {studySessions.length > 0 && (
            <div className="card p-6 mt-8">
              <h2 className="text-xl font-bold text-white mb-4">Recent Study Sessions</h2>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {[...studySessions].reverse().slice(0, 10).map((session, i) => (
                  <div key={i} className="flex justify-between items-center p-3 bg-slate-900/30 rounded text-sm">
                    <div>
                      <p className="text-white">{session.deckName}</p>
                      <p className="text-slate-400">{session.date}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-green-400">{session.correct} ✓</p>
                      <p className="text-slate-400">{session.accuracy}% accuracy</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
