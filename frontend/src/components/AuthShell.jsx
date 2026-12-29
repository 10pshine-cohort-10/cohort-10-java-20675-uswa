import Logo from './Logo.jsx'

/** Two-column frame shared by the login and register screens. */
export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="auth-shell">
      <aside className="auth-aside">
        <Logo light />
        <p className="aside-copy">Everyone you know, in alphabetical order.</p>
        <span className="aside-letters" aria-hidden="true">
          A–Z
        </span>
      </aside>
      <main className="auth-main">
        <div className="auth-panel">
          <h1>{title}</h1>
          <p className="hint">{subtitle}</p>
          {children}
          <p className="auth-switch">{footer}</p>
        </div>
      </main>
    </div>
  )
}
