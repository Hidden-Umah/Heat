import { useState, useEffect } from 'react'
import './Task.css'

type Category = 'work' | 'personal' | 'health' | 'study'

type Task = {
  id: string
  title: string
  category: Category
  done: boolean
  createdAt: number
}

const CATEGORIES: { value: Category; label: string; color: string }[] = [
  { value: 'work', label: 'Work', color: 'var(--heat-purple-soft)' },
  { value: 'personal', label: 'Personal', color: 'var(--heat-peach)' },
  { value: 'health', label: 'Health', color: 'var(--heat-mint)' },
  { value: 'study', label: 'Study', color: 'var(--heat-yellow)' },
]

const STORAGE_KEY = 'heat.tasks'

export default function Tasks() {
  const [tasks, setTasks] = useState<Task[]>(() => {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  })
  const [input, setInput] = useState('')
  const [activeCat, setActiveCat] = useState<Category>('work')
  const [filter, setFilter] = useState<'all' | 'active' | 'done'>('all')

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  }, [tasks])

  const addTask = () => {
    if (!input.trim()) return
    const newTask: Task = {
      id: crypto.randomUUID(),
      title: input.trim(),
      category: activeCat,
      done: false,
      createdAt: Date.now(),
    }
    setTasks([newTask, ...tasks])
    setInput('')
  }

  const toggle = (id: string) =>
    setTasks(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)))

  const remove = (id: string) => setTasks(tasks.filter((t) => t.id !== id))

  const filtered = tasks.filter((t) => {
    if (filter === 'active') return !t.done
    if (filter === 'done') return t.done
    return true
  })

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })

  const doneCount = tasks.filter((t) => t.done).length

  return (
    <div className="tasks">
      <header className="tasks__header">
        <p className="tasks__date">{today}</p>
        <h1 className="tasks__title">
          Your <em>tasks</em>
        </h1>
        <p className="tasks__sub">
          {tasks.length === 0
            ? 'Nothing yet — add your first one below.'
            : `${doneCount} of ${tasks.length} done. Keep going.`}
        </p>
      </header>

      <div className="tasks__compose glass-strong">
        <input
          className="tasks__input"
          placeholder="What needs to happen?"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addTask()}
        />
        <button className="tasks__add" onClick={addTask}>
          Add
        </button>
      </div>

      <div className="tasks__cats">
        {CATEGORIES.map((c) => (
          <button
            key={c.value}
            className={`cat-pill ${activeCat === c.value ? 'is-active' : ''}`}
            style={{ '--pill-color': c.color } as React.CSSProperties}
            onClick={() => setActiveCat(c.value)}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="tasks__filters">
        {(['all', 'active', 'done'] as const).map((f) => (
          <button
            key={f}
            className={`filter ${filter === f ? 'is-active' : ''}`}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      <ul className="tasks__list">
        {filtered.length === 0 && (
          <li className="tasks__empty glass">
            No tasks here yet.
          </li>
        )}
        {filtered.map((t) => {
          const cat = CATEGORIES.find((c) => c.value === t.category)!
          return (
            <li key={t.id} className={`task glass ${t.done ? 'is-done' : ''}`}>
              <button
                className={`task__check ${t.done ? 'is-checked' : ''}`}
                onClick={() => toggle(t.id)}
                aria-label="toggle"
              >
                {t.done && '✓'}
              </button>
              <span className="task__title">{t.title}</span>
              <span
                className="task__cat"
                style={{ background: cat.color }}
              >
                {cat.label}
              </span>
              <button
                className="task__remove"
                onClick={() => remove(t.id)}
                aria-label="remove"
              >
                ✕
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}