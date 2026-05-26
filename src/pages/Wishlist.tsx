import { useState, useEffect } from 'react'
import './Wishlist.css'

type Priority = 'must' | 'want' | 'maybe'

type WishItem = {
  id: string
  name: string
  price: number
  image: string
  link: string
  priority: Priority
  got: boolean
  createdAt: number
}

const PRIORITIES: { value: Priority; label: string; color: string }[] = [
  { value: 'must', label: 'Must have', color: 'var(--heat-pink)' },
  { value: 'want', label: 'Want', color: 'var(--heat-purple-soft)' },
  { value: 'maybe', label: 'Maybe', color: 'var(--heat-mint)' },
]

const STORAGE_KEY = 'heat.wishlist'

export default function Wishlist() {
  const [items, setItems] = useState<WishItem[]>(() => {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  })
  const [showModal, setShowModal] = useState(false)
  const [sortBy, setSortBy] = useState<'priority' | 'date' | 'price'>('priority')
  const [filterGot, setFilterGot] = useState<'all' | 'open' | 'got'>('open')

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  const addItem = (item: Omit<WishItem, 'id' | 'createdAt' | 'got'>) => {
    const newItem: WishItem = {
      ...item,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
      got: false,
    }
    setItems([newItem, ...items])
    setShowModal(false)
  }

  const toggleGot = (id: string) =>
    setItems(items.map((i) => (i.id === id ? { ...i, got: !i.got } : i)))

  const remove = (id: string) => setItems(items.filter((i) => i.id !== id))

  const filtered = items.filter((i) => {
    if (filterGot === 'open') return !i.got
    if (filterGot === 'got') return i.got
    return true
  })

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === 'priority') {
      const order = { must: 0, want: 1, maybe: 2 }
      return order[a.priority] - order[b.priority]
    }
    if (sortBy === 'price') return b.price - a.price
    return b.createdAt - a.createdAt
  })

  const totalOpen = items
    .filter((i) => !i.got)
    .reduce((sum, i) => sum + i.price, 0)

  return (
    <div className="wishlist">
      <header className="wishlist__header">
        <div>
          <p className="wishlist__date">Your wishlist</p>
          <h1 className="wishlist__title">
            Things you <em>want</em>
          </h1>
          <p className="wishlist__sub">
            {items.length === 0
              ? 'Start dreaming. Add your first thing.'
              : `${items.length} item${items.length === 1 ? '' : 's'} · $${totalOpen.toLocaleString()} to go`}
          </p>
        </div>
        <button className="wishlist__add-btn" onClick={() => setShowModal(true)}>
          + Add
        </button>
      </header>

      <div className="wishlist__controls">
        <div className="wishlist__filters">
          {(['open', 'got', 'all'] as const).map((f) => (
            <button
              key={f}
              className={`filter ${filterGot === f ? 'is-active' : ''}`}
              onClick={() => setFilterGot(f)}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="wishlist__sort">
          <span className="wishlist__sort-label">Sort by</span>
          {(['priority', 'date', 'price'] as const).map((s) => (
            <button
              key={s}
              className={`sort-btn ${sortBy === s ? 'is-active' : ''}`}
              onClick={() => setSortBy(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {sorted.length === 0 ? (
        <div className="wishlist__empty glass">
          Nothing here yet. What are you eyeing?
        </div>
      ) : (
        <ul className="wishlist__grid">
          {sorted.map((item) => {
            const p = PRIORITIES.find((x) => x.value === item.priority)!
            return (
              <li
                key={item.id}
                className={`wish-card glass ${item.got ? 'is-got' : ''}`}
              >
                <div
                  className="wish-card__image"
                  style={{
                    backgroundImage: item.image
                      ? `url(${item.image})`
                      : undefined,
                    background: item.image
                      ? `url(${item.image}) center/cover`
                      : `linear-gradient(135deg, ${p.color}, var(--heat-peach))`,
                  }}
                >
                  <span
                    className="wish-card__priority"
                    style={{ background: p.color }}
                  >
                    {p.label}
                  </span>
                  <button
                    className="wish-card__remove"
                    onClick={() => remove(item.id)}
                    aria-label="remove"
                  >
                    ✕
                  </button>
                </div>
                <div className="wish-card__body">
                  <h3 className="wish-card__name">{item.name}</h3>
                  <div className="wish-card__row">
                    <span className="wish-card__price">
                      ${item.price.toLocaleString()}
                    </span>
                    {item.link && (
                      <a
                        className="wish-card__link"
                        href={item.link}
                        target="_blank"
                        rel="noreferrer"
                      >
                        View ↗
                      </a>
                    )}
                  </div>
                  <button
                    className={`wish-card__got ${item.got ? 'is-got' : ''}`}
                    onClick={() => toggleGot(item.id)}
                  >
                    {item.got ? '✓ Got it' : 'Mark as got'}
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {showModal && (
        <AddModal onClose={() => setShowModal(false)} onAdd={addItem} />
      )}
    </div>
  )
}

/* ---------- Add Modal ---------- */
function AddModal({
  onClose,
  onAdd,
}: {
  onClose: () => void
  onAdd: (item: Omit<WishItem, 'id' | 'createdAt' | 'got'>) => void
}) {
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [image, setImage] = useState('')
  const [link, setLink] = useState('')
  const [priority, setPriority] = useState<Priority>('want')

  const submit = () => {
    if (!name.trim()) return
    onAdd({
      name: name.trim(),
      price: parseFloat(price) || 0,
      image: image.trim(),
      link: link.trim(),
      priority,
    })
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal glass-strong"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="modal__header">
          <h2 className="modal__title">
            Add something <em>nice</em>
          </h2>
          <button className="modal__close" onClick={onClose}>
            ✕
          </button>
        </header>

        <div className="modal__body">
          <label className="field">
            <span className="field__label">Name</span>
            <input
              className="field__input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Sony WH-1000XM5"
              autoFocus
            />
          </label>

          <div className="field-row">
            <label className="field">
              <span className="field__label">Price ($)</span>
              <input
                className="field__input"
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="0"
              />
            </label>
            <label className="field">
              <span className="field__label">Link</span>
              <input
                className="field__input"
                value={link}
                onChange={(e) => setLink(e.target.value)}
                placeholder="https://..."
              />
            </label>
          </div>

          <label className="field">
            <span className="field__label">Image URL</span>
            <input
              className="field__input"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="https://..."
            />
          </label>

          <div className="field">
            <span className="field__label">Priority</span>
            <div className="modal__priorities">
              {PRIORITIES.map((p) => (
                <button
                  key={p.value}
                  className={`prio-pill ${priority === p.value ? 'is-active' : ''}`}
                  style={{ '--pill-color': p.color } as React.CSSProperties}
                  onClick={() => setPriority(p.value)}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <footer className="modal__footer">
          <button className="modal__cancel" onClick={onClose}>
            Cancel
          </button>
          <button className="modal__submit" onClick={submit}>
            Add to wishlist
          </button>
        </footer>
      </div>
    </div>
  )
}