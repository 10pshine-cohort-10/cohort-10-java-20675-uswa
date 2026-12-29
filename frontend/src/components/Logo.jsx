import { Link } from 'react-router-dom'

export default function Logo({ to = '/', light = false }) {
  return (
    <Link to={to} className={`logo${light ? ' logo-light' : ''}`}>
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
        <rect x="5" y="3" width="18" height="26" rx="3" fill={light ? '#f2eff9' : '#2b1b4a'} />
        <rect x="23" y="8" width="5" height="5" rx="1.5" fill="#f5b83d" />
        <rect x="23" y="15" width="5" height="5" rx="1.5" fill="#8f7be0" />
        <circle cx="14" cy="12" r="3.2" fill={light ? '#2b1b4a' : '#f2eff9'} />
        <path d="M8.5 22c.8-3 3-4.3 5.5-4.3s4.7 1.3 5.5 4.3z" fill={light ? '#2b1b4a' : '#f2eff9'} />
      </svg>
      <span>Contact Manager</span>
    </Link>
  )
}
