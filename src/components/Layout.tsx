import { Outlet } from 'react-router-dom'
import BottomNav from './BottomNav'
import './Layout.css'

export default function Layout() {
  return (
    <div className="layout">
      <div className="bg-blobs" />
      <main className="layout__main">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  )
}