import { NavLink } from 'react-router-dom'
import './BottomNav.css'

const links = [
  { to: '/tasks', label: 'Tasks', icon: '✓' },
  { to: '/timer', label: 'Timer', icon: '◷' },
  { to: '/wishlist', label: 'Wishlist', icon: '★' },
]

export default function BottomNav() {
  return (
    <nav className="bottom-nav glass-strong">
      {links.map((l) => (
        <NavLink
          key={l.to}
          to={l.to}
          className={({ isActive }) =>
            `bottom-nav__item ${isActive ? 'is-active' : ''}`
          }
        >
          <span className="bottom-nav__icon">{l.icon}</span>
          <span className="bottom-nav__label">{l.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}