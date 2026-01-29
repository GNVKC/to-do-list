import React, { useEffect, useRef, useState } from 'react'

export default function App() {
  const [todos, setTodos] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('todos') || '[]')
    } catch (e) {
      return []
    }
  })
  const [text, setText] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editText, setEditText] = useState('')

  const dragItem = useRef(null)
  const dragOverItem = useRef(null)

  useEffect(() => {
    localStorage.setItem('todos', JSON.stringify(todos))
  }, [todos])

  function addTodo(e) {
    e?.preventDefault()
    const value = text.trim()
    if (!value) return
    const newTodo = { id: Date.now(), text: value, completed: false }
    setTodos((s) => [...s, newTodo])
    setText('')
  }

  function toggleComplete(id) {
    setTodos((s) => s.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)))
  }

  function startEdit(id, currentText) {
    setEditingId(id)
    setEditText(currentText)
  }

  function saveEdit(id) {
    const value = editText.trim()
    if (!value) return
    setTodos((s) => s.map((t) => (t.id === id ? { ...t, text: value } : t)))
    setEditingId(null)
    setEditText('')
  }

  function cancelEdit() {
    setEditingId(null)
    setEditText('')
  }

  function deleteTodo(id) {
    setTodos((s) => s.filter((t) => t.id !== id))
  }

  function moveItem(from, to) {
    if (to < 0 || to >= todos.length) return
    setTodos((s) => {
      const copy = [...s]
      const [moved] = copy.splice(from, 1)
      copy.splice(to, 0, moved)
      return copy
    })
  }

  function handleDragStart(e, index) {
    dragItem.current = index
    e.dataTransfer.effectAllowed = 'move'
  }

  function handleDragEnter(e, index) {
    e.preventDefault()
    dragOverItem.current = index
  }

  function handleDragEnd() {
    const from = dragItem.current
    const to = dragOverItem.current
    if (from == null || to == null || from === to) {
      dragItem.current = null
      dragOverItem.current = null
      return
    }
    setTodos((s) => {
      const copy = [...s]
      const [moved] = copy.splice(from, 1)
      copy.splice(to, 0, moved)
      return copy
    })
    dragItem.current = null
    dragOverItem.current = null
  }

  return (
    <div style={{ fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial', maxWidth: 720, margin: '0 auto', padding: 24, color: '#111' }}>
      <h1 style={{ textAlign: 'center' }}>To‑Do List</h1>

      <form onSubmit={addTodo} style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <input
          aria-label="Add todo"
          placeholder="Task need to done it?"
          value={text}
          onChange={(e) => setText(e.target.value)}
          style={{ flex: 1, padding: '10px 12px', fontSize: 16, background: '#fff', color: '#111', border: '1px solid #ddd', borderRadius: 6 }}
        />
        <button type="submit" style={{ padding: '10px 14px', fontSize: 16 }}>Add</button>
      </form>

      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {todos.map((todo, index) => (
          <li
            key={todo.id}
            draggable
            onDragStart={(e) => handleDragStart(e, index)}
            onDragEnter={(e) => handleDragEnter(e, index)}
            onDragOver={(e) => e.preventDefault()}
            onDragEnd={handleDragEnd}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 12px',
              marginBottom: 8,
              background: '#ffffff',
              border: '1px solid #e6e6e6',
              borderRadius: 8,
            }}
          >
            <input type="checkbox" checked={todo.completed} onChange={() => toggleComplete(todo.id)} aria-label={`Toggle ${todo.text}`} />

            <div style={{ flex: 1 }}>
              {editingId === todo.id ? (
                <div style={{ display: 'flex', gap: 8 }}>
                  <input value={editText} onChange={(e) => setEditText(e.target.value)} style={{ flex: 1, padding: '8px 10px', background: '#fff', color: '#111', border: '1px solid #ddd', borderRadius: 6 }} />
                  <button onClick={() => saveEdit(todo.id)}>Save</button>
                  <button onClick={cancelEdit}>Cancel</button>
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ textDecoration: todo.completed ? 'line-through' : 'none' }}>{todo.text}</span>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: 6 }}>
              <button onClick={() => startEdit(todo.id, todo.text)} aria-label="Edit">Edit</button>
              <button onClick={() => deleteTodo(todo.id)} aria-label="Delete">Delete</button>
              <button onClick={() => moveItem(index, index - 1)} aria-label="Move up">▲</button>
              <button onClick={() => moveItem(index, index + 1)} aria-label="Move down">▼</button>
            </div>
          </li>
        ))}
      </ul>

      {todos.length === 0 && (
        <p style={{ color: '#666' }}>No todos yet — add one above ✨</p>
      )}

    </div>
  )
}
