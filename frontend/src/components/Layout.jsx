import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../auth/useAuth.js'
import Logo from './Logo.jsx'

export default function Layout() {
  const { logout } = useAuth()

  return (
    <>
      <header className="app-header">
        <div className="container app-header-inner">
          <Logo to="/contacts" />
          <nav aria-label="Main">
            <NavLink to="/contacts" className="nav-link">
              Contacts
            </NavLink>
            <NavLink to="/profile" className="nav-link">
              Profile
            </NavLink>
            <button type="button" className="btn btn-ghost" onClick={logout}>
              Log out
            </button>
          </nav>
        </div>
      </header>
      <main className="container app-main">
        <Outlet />
      </main>
    </>
  )
}
