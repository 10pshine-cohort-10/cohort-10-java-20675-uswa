import { Link } from 'react-router-dom'
import { useAuth } from '../auth/useAuth.js'
import Logo from '../components/Logo.jsx'
import { IconLock, IconSearch, IconTag } from '../components/Icons.jsx'

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

// Sample entries for the illustration only.
const ENTRIES = [
  { letter: 'A', name: 'Amna Rehman', title: 'Product designer', email: 'amna@studio.pk', phone: '0300 1234567' },
  { letter: 'F', name: 'Fatima Noor', title: 'Paediatrician', email: 'f.noor@clinic.pk', phone: '0321 7654321' },
  { letter: 'S', name: 'Sara Malik', title: 'Photographer', email: 'sara@malik.photo', phone: '0333 5551212' },
]
const USED_LETTERS = new Set(ENTRIES.map((entry) => entry.letter))

export default function HomePage() {
  const { isAuthenticated } = useAuth()

  return (
    <div className="home">
      <header className="container site-header">
        <Logo />
        <nav aria-label="Account">
          {isAuthenticated ? (
            <Link to="/contacts" className="btn btn-primary">
              Open your contacts
            </Link>
          ) : (
            <>
              <Link to="/login" className="nav-link">
                Log in
              </Link>
              <Link to="/register" className="btn btn-primary">
                Create an account
              </Link>
            </>
          )}
        </nav>
      </header>

      <section className="container hero">
        <div className="hero-copy">
          <h1>Your address book, kept in order.</h1>
          <p className="lead">
            Save names, email addresses and phone numbers, label each one as work, home or personal, and find anyone
            in seconds. Your contacts are visible only to you.
          </p>
          <div className="hero-actions">
            {isAuthenticated ? (
              <Link to="/contacts" className="btn btn-primary btn-lg">
                Open your contacts
              </Link>
            ) : (
              <>
                <Link to="/register" className="btn btn-primary btn-lg">
                  Create an account
                </Link>
                <Link to="/login" className="btn btn-secondary btn-lg">
                  Log in
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="book" aria-hidden="true">
          <div className="book-page">
            <ul className="ledger">
              {ENTRIES.map((entry) => (
                <li key={entry.letter}>
                  <span className="ledger-letter">{entry.letter}</span>
                  <div>
                    <p className="ledger-name">{entry.name}</p>
                    <p className="ledger-title">{entry.title}</p>
                    <p className="ledger-line">
                      <span className="chip">work</span>
                      {entry.email}
                    </p>
                    <p className="ledger-line">
                      <span className="chip">home</span>
                      {entry.phone}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="book-index">
            {LETTERS.map((letter, index) => (
              <span key={letter} className={USED_LETTERS.has(letter) ? 'is-on' : ''} style={{ '--i': index }}>
                {letter}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="container features">
        <h2>Everything stays in one place</h2>
        <div className="features-grid">
          <article className="feature">
            <IconTag size={28} />
            <h3>Label every detail</h3>
            <p>Mark each email address and phone number as work, home or personal, so you know which one to use.</p>
          </article>
          <article className="feature">
            <IconSearch size={28} />
            <h3>Find anyone by name</h3>
            <p>Search by first or last name. Long lists are split into pages and sorted by last name.</p>
          </article>
          <article className="feature">
            <IconLock size={28} />
            <h3>Private to your account</h3>
            <p>Contacts belong to the account that saved them. Nobody else can see or change them.</p>
          </article>
        </div>
      </section>

      <section className="container">
        <div className="cta">
          <div>
            <h2>Start your address book.</h2>
            <p>Registering takes a minute, with your email address or phone number.</p>
          </div>
          <Link to={isAuthenticated ? '/contacts' : '/register'} className="btn btn-accent btn-lg">
            {isAuthenticated ? 'Open your contacts' : 'Create an account'}
          </Link>
        </div>
      </section>

      <footer className="container site-footer">Contact Manager is a Spring Boot and React project.</footer>
    </div>
  )
}
