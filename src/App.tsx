import React from 'react'
import { Routes, Route, Link } from 'react-router-dom'
import Home from './pages/Home'
import Decks from './pages/Decks'
import DeckDetail from './pages/DeckDetail'
import Study from './pages/Study'
import Quiz from './pages/Quiz'
import Stats from './pages/Stats'
import Settings from './pages/Settings'
import './App.css'

function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="topbar glass p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#7a00ff] to-[#00ffd1] shadow-lg" />
          <h1 className="text-lg font-semibold neon-text">Brain AI — Flashcards</h1>
        </div>
        <nav className="space-x-4">
          <Link to="/" className="hover:underline">Home</Link>
          <Link to="/decks" className="hover:underline">Decks</Link>
          <Link to="/study" className="hover:underline">Study</Link>
          <Link to="/quiz" className="hover:underline">Quiz</Link>
          <Link to="/stats" className="hover:underline">Stats</Link>
          <Link to="/settings" className="hover:underline">Settings</Link>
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
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
