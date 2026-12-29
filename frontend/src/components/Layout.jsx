import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../auth/useAuth.js'

export default function Layout() {
  const { logout } = useAuth()

  return (
    <>
      <header className="navbar">
        <span className="brand">Contact Manager</span>
        <nav>
          <NavLink to="/contacts">Contacts</NavLink>
          <NavLink to="/profile">Profile</NavLink>
          <button type="button" className="btn btn-link" onClick={logout}>
            Logout
          </button>
        </nav>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </>
  )
}
