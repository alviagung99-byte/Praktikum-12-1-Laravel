import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const nav = ({ isActive }) =>
  `px-1 pb-1 text-sm border-b-2 ${isActive ? 'border-brand text-brand font-semibold' : 'border-transparent text-muted hover:text-ink'}`

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  return (
    <div className="min-h-screen">
      <header className="border-b border-line bg-card">
        <div className="mx-auto flex max-w-5xl flex-wrap items-end justify-between gap-3 px-4 pt-4 pb-2">
          <Link to="/" className="font-serif text-2xl font-bold text-brand">SiPustaka</Link>
          <nav className="flex items-end gap-5">
            <NavLink to="/" end className={nav}>Buku</NavLink>
            {user && <NavLink to="/loans" className={nav}>Peminjaman saya</NavLink>}
            {user ? (
              <>
                <span className="pb-1 text-sm text-muted">{user.name}</span>
                <button
                  className="btn-outline !py-1"
                  onClick={async () => { await logout(); navigate('/login') }}
                >Keluar</button>
              </>
            ) : (
              <>
                <NavLink to="/login" className={nav}>Masuk</NavLink>
                <NavLink to="/register" className={nav}>Daftar</NavLink>
              </>
            )}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8"><Outlet /></main>
    </div>
  )
}
