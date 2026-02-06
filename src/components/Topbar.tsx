import React from 'react'
import { Link } from 'react-router-dom'

export default function Topbar() {
  return (
    <header className="topbar glass p-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#7a00ff] to-[#00ffd1] shadow-lg" />
        <h1 className="text-lg font-semibold neon-text">Brain AI — Flashcards</h1>
      </div>
      <nav className="space-x-4">
        <Link to="/">Home</Link>
        <Link to="/decks">Decks</Link>
        <Link to="/study">Study</Link>
        <Link to="/quiz">Quiz</Link>
        <Link to="/stats">Stats</Link>
        <Link to="/settings">Settings</Link>
      </nav>
    </header>
  )
}
