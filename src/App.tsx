import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import Tasks from './pages/Task'
import Timer from './pages/Timer'
import Wishlist from './pages/Wishlist'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Navigate to="/tasks" replace />} />
        <Route path="tasks" element={<Tasks />} />
        <Route path="timer" element={<Timer />} />
        <Route path="wishlist" element={<Wishlist />} />
      </Route>
    </Routes>
  )
}