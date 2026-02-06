import React, { useState, useEffect } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage'
import type { Deck, StudySession, QuizResult } from '../types'

type Theme = 'dark' | 'light'
type AccentColor = 'cyan' | 'blue' | 'purple' | 'pink'

export default function Settings() {
  const [theme, setTheme] = useLocalStorage<Theme>('theme', 'dark')
  const [accentColor, setAccentColor] = useLocalStorage<AccentColor>('accentColor', 'cyan')
  const [decks, setDecks] = useLocalStorage<any[]>('decks', [])
  const [studySessions, setStudySessions] = useLocalStorage<StudySession[]>('studySessions', [])
  const [quizResults, setQuizResults] = useLocalStorage<QuizResult[]>('quizResults', [])
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [exportMessage, setExportMessage] = useState('')

  // Apply theme on mount
  useEffect(() => {
    const htmlElement = document.documentElement
    if (theme === 'light') {
      htmlElement.classList.add('light-mode')
    } else {
      htmlElement.classList.remove('light-mode')
    }
  }, [])

  const handleThemeChange = (newTheme: Theme) => {
    setTheme(newTheme)
    const htmlElement = document.documentElement
    if (newTheme === 'light') {
      htmlElement.classList.add('light-mode')
    } else {
      htmlElement.classList.remove('light-mode')
    }
  }

  const handleAccentColorChange = (color: AccentColor) => {
    setAccentColor(color)
  }

  const handleExportData = () => {
    const data = {
      decks,
      studySessions,
      quizResults,
      exportDate: new Date().toISOString(),
    }
    
    const dataStr = JSON.stringify(data, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `brain-ai-backup-${new Date().toISOString().split('T')[0]}.json`
    link.click()
    
    setExportMessage('Data exported successfully!')
    setTimeout(() => setExportMessage(''), 3000)
  }

  const handleImportData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const imported = JSON.parse(e.target?.result as string)
        
        if (imported.decks) setDecks(imported.decks)
        if (imported.studySessions) setStudySessions(imported.studySessions)
        if (imported.quizResults) setQuizResults(imported.quizResults)
        
        setExportMessage('Data imported successfully!')
        setTimeout(() => setExportMessage(''), 3000)
      } catch (error) {
        setExportMessage('Failed to import data. Invalid file format.')
        setTimeout(() => setExportMessage(''), 3000)
      }
    }
    reader.readAsText(file)
  }

  const handleClearAllData = () => {
    setDecks([])
    setStudySessions([])
    setQuizResults([])
    setShowDeleteConfirm(false)
    setExportMessage('All data cleared!')
    setTimeout(() => setExportMessage(''), 3000)
  }

  const totalDecks = decks.length
  const totalCards = decks.reduce((sum: number, d: Deck) => sum + d.cards.length, 0)
  const totalSessions = studySessions.length + quizResults.length

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-4xl font-bold mb-8 neon-text">Settings</h1>

      {/* Data Summary */}
      <div className="card p-6 mb-8">
        <h2 className="text-xl font-bold text-white mb-4">Your Data Summary</h2>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <p className="text-slate-400 text-sm">Decks</p>
            <p className="text-2xl font-bold text-blue-400">{totalDecks}</p>
          </div>
          <div className="text-center">
            <p className="text-slate-400 text-sm">Cards</p>
            <p className="text-2xl font-bold text-green-400">{totalCards}</p>
          </div>
          <div className="text-center">
            <p className="text-slate-400 text-sm">Sessions</p>
            <p className="text-2xl font-bold text-purple-400">{totalSessions}</p>
          </div>
        </div>
      </div>

      {/* Theme Settings */}
      <div className="card p-6 mb-8">
        <h2 className="text-xl font-bold text-primary mb-4">Theme</h2>
        <div className="flex gap-4 mb-6">
          <button
            onClick={() => handleThemeChange('dark')}
            className={`flex-1 px-4 py-3 rounded border transition ${
              theme === 'dark'
                ? 'bg-blue-600/20 border-blue-500/50 text-blue-300'
                : 'bg-slate-900/50 border-slate-600/50 text-slate-300 hover:border-slate-500'
            }`}
          >
            Dark Mode 🌙
          </button>
          <button
            onClick={() => handleThemeChange('light')}
            className={`flex-1 px-4 py-3 rounded border transition ${
              theme === 'light'
                ? 'bg-blue-600/20 border-blue-500/50 text-blue-300'
                : 'bg-slate-900/50 border-slate-600/50 text-slate-300 hover:border-slate-500'
            }`}
          >
            Light Mode ☀️
          </button>
        </div>

        <p className="text-secondary text-sm mb-3">Accent Color</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <button
            onClick={() => handleAccentColorChange('cyan')}
            className={`px-4 py-2 rounded border transition ${
              accentColor === 'cyan'
                ? 'bg-cyan-600/20 border-cyan-500/50 text-cyan-300'
                : 'bg-slate-900/50 border-slate-600/50 text-slate-300 hover:border-cyan-500'
            }`}
          >
            Cyan 🔵
          </button>
          <button
            onClick={() => handleAccentColorChange('blue')}
            className={`px-4 py-2 rounded border transition ${
              accentColor === 'blue'
                ? 'bg-blue-600/20 border-blue-500/50 text-blue-300'
                : 'bg-slate-900/50 border-slate-600/50 text-slate-300 hover:border-blue-500'
            }`}
          >
            Blue 🔷
          </button>
          <button
            onClick={() => handleAccentColorChange('purple')}
            className={`px-4 py-2 rounded border transition ${
              accentColor === 'purple'
                ? 'bg-purple-600/20 border-purple-500/50 text-purple-300'
                : 'bg-slate-900/50 border-slate-600/50 text-slate-300 hover:border-purple-500'
            }`}
          >
            Purple 💜
          </button>
          <button
            onClick={() => handleAccentColorChange('pink')}
            className={`px-4 py-2 rounded border transition ${
              accentColor === 'pink'
                ? 'bg-pink-600/20 border-pink-500/50 text-pink-300'
                : 'bg-slate-900/50 border-slate-600/50 text-slate-300 hover:border-pink-500'
            }`}
          >
            Pink 💗
          </button>
        </div>
      </div>

      {/* Backup & Restore */}
      <div className="card p-6 mb-8">
        <h2 className="text-xl font-bold text-white mb-4">Backup & Restore</h2>
        <p className="text-slate-400 text-sm mb-4">
          Export your decks and statistics as a JSON file, or import a previously saved backup.
        </p>
        
        <div className="flex gap-4 mb-4">
          <button
            onClick={handleExportData}
            className="flex-1 px-4 py-2 rounded bg-green-600/20 border border-green-500/50 text-green-300 hover:bg-green-600/40"
          >
            📥 Export Data
          </button>
          <label className="flex-1">
            <input
              type="file"
              accept=".json"
              onChange={handleImportData}
              className="hidden"
            />
            <button
              onClick={(e) => {
                const input = (e.target as HTMLButtonElement).previousElementSibling as HTMLInputElement
                input.click()
              }}
              className="w-full px-4 py-2 rounded bg-cyan-600/20 border border-cyan-500/50 text-cyan-300 hover:bg-cyan-600/40"
            >
              📤 Import Data
            </button>
          </label>
        </div>

        {exportMessage && (
          <p className={`text-sm ${exportMessage.includes('successfully') ? 'text-green-400' : 'text-red-400'}`}>
            {exportMessage}
          </p>
        )}
      </div>

      {/* Danger Zone */}
      <div className="card p-6 border-2 border-red-900/50">
        <h2 className="text-xl font-bold text-red-400 mb-4">⚠️ Danger Zone</h2>
        <p className="text-slate-400 text-sm mb-4">
          Clear all your data. This action cannot be undone.
        </p>
        
        {!showDeleteConfirm ? (
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="w-full px-4 py-2 rounded bg-red-600/20 border border-red-500/50 text-red-300 hover:bg-red-600/40"
          >
            🗑️ Clear All Data
          </button>
        ) : (
          <div className="p-4 bg-red-900/20 rounded border border-red-600/50 mb-4">
            <p className="text-red-300 font-semibold mb-3">Are you absolutely sure?</p>
            <p className="text-sm text-slate-300 mb-4">
              This will delete all decks, cards, study sessions, and quiz results. This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={handleClearAllData}
                className="flex-1 px-4 py-2 rounded bg-red-600/40 border border-red-500/50 text-red-300 hover:bg-red-600/60 font-semibold"
              >
                Yes, Delete Everything
              </button>
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 px-4 py-2 rounded bg-slate-600/20 border border-slate-500/50 text-slate-300 hover:bg-slate-600/40"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* About */}
      <div className="card p-6 mt-8 text-center">
        <p className="text-slate-400 text-sm">
          Brain AI • Flashcard Learning App
        </p>
        <p className="text-slate-500 text-xs mt-2">
          Made with ❤️ | All data stored locally
        </p>
      </div>
    </div>
  )
}
