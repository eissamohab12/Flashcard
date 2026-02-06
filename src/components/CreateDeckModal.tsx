import React, { useState } from 'react'
import type { LanguagePair } from '../types'

const LANGUAGES = ['Arabic', 'English', 'Hindi', 'Spanish', 'French', 'German', 'Chinese', 'Japanese', 'Korean']

type Props = {
  open: boolean
  onClose: () => void
  onCreate: (name: string, pair: LanguagePair) => void
}

export default function CreateDeckModal({ open, onClose, onCreate }: Props) {
  const [name, setName] = useState('')
  const [fromLang, setFromLang] = useState('Arabic')
  const [toLang, setToLang] = useState('English')

  if (!open) return null

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    onCreate(name.trim(), { from: fromLang, to: toLang })
    setName('')
    setFromLang('Arabic')
    setToLang('English')
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <form onSubmit={handleSubmit} className="relative z-10 w-full max-w-md card">
        <h3 className="text-lg font-semibold neon-text">Create Deck</h3>
        <input
          className="mt-4 w-full p-2 rounded bg-transparent border border-white/10"
          placeholder="Deck name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoFocus
        />
        
        <div className="mt-4 flex gap-2">
          <select
            value={fromLang}
            onChange={(e) => setFromLang(e.target.value)}
            className="flex-1 p-2 rounded bg-transparent border border-white/10 text-slate-200"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang} value={lang} className="bg-slate-900">
                {lang}
              </option>
            ))}
          </select>
          <div className="flex items-center text-slate-400">→</div>
          <select
            value={toLang}
            onChange={(e) => setToLang(e.target.value)}
            className="flex-1 p-2 rounded bg-transparent border border-white/10 text-slate-200"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang} value={lang} className="bg-slate-900">
                {lang}
              </option>
            ))}
          </select>
        </div>
        
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="px-3 py-1 rounded bg-white/5">
            Cancel
          </button>
          <button type="submit" className="px-3 py-1 rounded bg-gradient-to-r from-[#7a00ff] to-[#00ffd1] text-black">
            Create
          </button>
        </div>
      </form>
    </div>
  )
}
