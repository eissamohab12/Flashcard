import React, { useState } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { motion } from 'framer-motion'

export type TodoItem = {
  id: string
  title: string
  description: string
  status: 'pending' | 'in-progress' | 'completed'
  priority: 'low' | 'medium' | 'high'
  dueDate: string
  createdAt: string
}

export default function Todo() {
  const [todos, setTodos] = useLocalStorage<TodoItem[]>('todos', [])
  const [showAddForm, setShowAddForm] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium')
  const [dueDate, setDueDate] = useState('')
  const [filter, setFilter] = useState<'all' | 'pending' | 'in-progress' | 'completed'>('all')
  const [editingId, setEditingId] = useState<string | null>(null)

  const filteredTodos = todos.filter(todo => 
    filter === 'all' ? true : todo.status === filter
  )

  const stats = {
    total: todos.length,
    completed: todos.filter(t => t.status === 'completed').length,
    inProgress: todos.filter(t => t.status === 'in-progress').length,
    pending: todos.filter(t => t.status === 'pending').length,
  }

  const addTodo = () => {
    if (!title.trim()) return

    if (editingId) {
      setTodos(todos.map(t => 
        t.id === editingId 
          ? { ...t, title, description, priority, dueDate }
          : t
      ))
      setEditingId(null)
    } else {
      const newTodo: TodoItem = {
        id: `todo-${Date.now()}`,
        title: title.trim(),
        description: description.trim(),
        priority,
        dueDate,
        status: 'pending',
        createdAt: new Date().toISOString(),
      }
      setTodos([...todos, newTodo])
    }

    setTitle('')
    setDescription('')
    setPriority('medium')
    setDueDate('')
    setShowAddForm(false)
  }

  const updateStatus = (id: string, newStatus: 'pending' | 'in-progress' | 'completed') => {
    setTodos(todos.map(t => t.id === id ? { ...t, status: newStatus } : t))
  }

  const deleteTodo = (id: string) => {
    setTodos(todos.filter(t => t.id !== id))
  }

  const editTodo = (todo: TodoItem) => {
    setTitle(todo.title)
    setDescription(todo.description)
    setPriority(todo.priority)
    setDueDate(todo.dueDate)
    setEditingId(todo.id)
    setShowAddForm(true)
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-400 bg-red-600/10 border-red-500/30'
      case 'medium': return 'text-yellow-400 bg-yellow-600/10 border-yellow-500/30'
      case 'low': return 'text-green-400 bg-green-600/10 border-green-500/30'
      default: return 'text-slate-400'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-600/20 border-green-500/50'
      case 'in-progress': return 'bg-blue-600/20 border-blue-500/50'
      case 'pending': return 'bg-slate-700/20 border-slate-500/50'
      default: return ''
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-4xl font-bold mb-8 neon-text">Study Todos</h1>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="card p-4 text-center">
          <p className="text-secondary text-sm mb-1">Total</p>
          <p className="text-3xl font-bold neon-text">{stats.total}</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-secondary text-sm mb-1">Completed</p>
          <p className="text-3xl font-bold text-green-400">{stats.completed}</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-secondary text-sm mb-1">In Progress</p>
          <p className="text-3xl font-bold text-blue-400">{stats.inProgress}</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-secondary text-sm mb-1">Pending</p>
          <p className="text-3xl font-bold text-yellow-400">{stats.pending}</p>
        </div>
      </div>

      {/* Add Todo Form */}
      {showAddForm && (
        <motion.div
          className="card p-6 mb-8"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h2 className="text-xl font-bold text-primary mb-4">
            {editingId ? 'Edit Todo' : 'Add New Todo'}
          </h2>
          <div className="space-y-4">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addTodo()}
              placeholder="Todo title..."
              className="w-full px-4 py-2 rounded bg-slate-900/50 border border-slate-600 text-white placeholder-slate-500 focus:border-blue-500/50 outline-none"
            />
            
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description (optional)..."
              className="w-full px-4 py-2 rounded bg-slate-900/50 border border-slate-600 text-white placeholder-slate-500 focus:border-blue-500/50 outline-none resize-none h-20"
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-secondary text-sm mb-2 block">Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as any)}
                  className="w-full px-4 py-2 rounded bg-slate-900/50 border border-slate-600 text-white focus:border-blue-500/50 outline-none"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              <div>
                <label className="text-secondary text-sm mb-2 block">Due Date</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-4 py-2 rounded bg-slate-900/50 border border-slate-600 text-white focus:border-blue-500/50 outline-none"
                />
              </div>

              <div className="flex items-end gap-2">
                <button
                  onClick={addTodo}
                  className="flex-1 px-4 py-2 rounded bg-green-600/20 border border-green-500/50 text-green-300 hover:bg-green-600/40 font-semibold"
                >
                  {editingId ? 'Update' : 'Add'}
                </button>
                <button
                  onClick={() => {
                    setShowAddForm(false)
                    setEditingId(null)
                    setTitle('')
                    setDescription('')
                    setPriority('medium')
                    setDueDate('')
                  }}
                  className="flex-1 px-4 py-2 rounded bg-slate-600/20 border border-slate-500/50 text-slate-300 hover:bg-slate-600/40"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Add Todo Button */}
      {!showAddForm && (
        <button
          onClick={() => setShowAddForm(true)}
          className="w-full px-4 py-3 mb-8 rounded bg-gradient-to-r from-cyan-600/20 to-blue-600/20 border border-cyan-500/30 text-cyan-300 hover:from-cyan-600/40 hover:to-blue-600/40 font-semibold"
        >
          + Add New Todo
        </button>
      )}

      {/* Filters */}
      <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
        {(['all', 'pending', 'in-progress', 'completed'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded whitespace-nowrap transition ${
              filter === f
                ? 'bg-blue-600/20 border border-blue-500/50 text-blue-300'
                : 'bg-slate-900/50 border border-slate-600/50 text-slate-300 hover:border-slate-500'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1).replace('-', ' ')}
          </button>
        ))}
      </div>

      {/* Todos List */}
      <div className="space-y-3">
        {filteredTodos.length === 0 ? (
          <div className="card p-8 text-center">
            <p className="text-secondary">No todos in this category. Keep up the great work! 🎉</p>
          </div>
        ) : (
          filteredTodos.map((todo, i) => (
            <motion.div
              key={todo.id}
              className={`card p-4 border-l-4 ${getStatusColor(todo.status)}`}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <div className="flex items-start gap-4">
                {/* Status Selector */}
                <select
                  value={todo.status}
                  onChange={(e) => updateStatus(todo.id, e.target.value as any)}
                  className="px-2 py-1 rounded bg-slate-900/50 border border-slate-600 text-sm text-white focus:border-blue-500/50 outline-none"
                >
                  <option value="pending">Pending</option>
                  <option value="in-progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>

                {/* Content */}
                <div className="flex-1">
                  <h3 className={`font-semibold ${todo.status === 'completed' ? 'line-through text-secondary' : 'text-primary'}`}>
                    {todo.title}
                  </h3>
                  {todo.description && (
                    <p className="text-secondary text-sm mt-1">{todo.description}</p>
                  )}
                  <div className="flex items-center gap-3 mt-2">
                    <span className={`text-xs px-2 py-1 rounded border ${getPriorityColor(todo.priority)}`}>
                      {todo.priority.charAt(0).toUpperCase() + todo.priority.slice(1)}
                    </span>
                    {todo.dueDate && (
                      <span className="text-xs text-secondary">
                        Due: {new Date(todo.dueDate).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={() => editTodo(todo)}
                    className="px-3 py-1 rounded bg-blue-600/20 border border-blue-500/50 text-blue-300 hover:bg-blue-600/40 text-sm"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => deleteTodo(todo.id)}
                    className="px-3 py-1 rounded bg-red-600/20 border border-red-500/50 text-red-300 hover:bg-red-600/40 text-sm"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  )
}
