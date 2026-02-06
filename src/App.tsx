import React, { useEffect } from 'react'
import { Routes, Route, Link } from 'react-router-dom'
import { useLocalStorage } from './hooks/useLocalStorage'
import Home from './pages/Home'
import Decks from './pages/Decks'
import DeckDetail from './pages/DeckDetail'
import Study from './pages/Study'
import Quiz from './pages/Quiz'
import Stats from './pages/Stats'
import Settings from './pages/Settings'
import Todo from './pages/Todo'
import './App.css'

function App() {
  const [theme] = useLocalStorage<'dark' | 'light'>('theme', 'dark')

  // Apply theme on mount
  useEffect(() => {
    const htmlElement = document.documentElement
    if (theme === 'light') {
      htmlElement.classList.add('light-mode')
    } else {
      htmlElement.classList.remove('light-mode')
    }
  }, [theme])

  return (
    <div className="min-h-screen flex flex-col">
      <header className="topbar glass p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#7a00ff] to-[#00ffd1] shadow-lg" />
          <h1 className="text-lg font-semibold neon-text">Brain AI — Flashcards</h1>
        </div>
        <nav className="space-x-4 flex items-center text-primary hover:text-primary transition">
          <Link to="/" className="hover:text-neon">Home</Link>
          <Link to="/decks" className="hover:text-neon">Decks</Link>
          <Link to="/study" className="hover:text-neon">Study</Link>
          <Link to="/quiz" className="hover:text-neon">Quiz</Link>
          <Link to="/stats" className="hover:text-neon">Stats</Link>
          <Link to="/todo" className="hover:text-neon">Todos</Link>
          <Link to="/settings" className="hover:text-neon">Settings</Link>
        </nav>
      </header>

      <main className="flex-1 p-6">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/decks" element={<Decks />} />
          <Route path="/decks/:deckId" element={<DeckDetail />} />
          <Route path="/study" element={<Study />} />
          <Route path="/quiz" element={<Quiz />} />
          <Route path="/stats" element={<Stats />} />
          <Route path="/todo" element={<Todo />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
