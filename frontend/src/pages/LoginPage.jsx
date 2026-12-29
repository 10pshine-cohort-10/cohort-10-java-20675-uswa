import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import Alert from '../components/Alert.jsx'
import FormField from '../components/FormField.jsx'
import { useAuth } from '../auth/useAuth.js'

export default function LoginPage() {
  const { isAuthenticated, login } = useAuth()
  const [form, setForm] = useState({ identifier: '', password: '' })
  const [error, setError] = useState({ message: '', fields: {} })
  const [submitting, setSubmitting] = useState(false)

  // Already logged in (or just logged in): go to the contacts screen.
  if (isAuthenticated) {
    return <Navigate to="/contacts" replace />
  }

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError({ message: '', fields: {} })
    setSubmitting(true)
    try {
      await login(form.identifier.trim(), form.password)
    } catch (err) {
      setError({ message: err.message, fields: err.data ?? {} })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-page">
      <form className="card auth-card" onSubmit={handleSubmit} noValidate>
        <h1>Log in</h1>
        <Alert>{error.message}</Alert>
        <FormField
          id="identifier"
          name="identifier"
          label="Email or phone number"
          autoComplete="username"
          value={form.identifier}
          onChange={handleChange}
          error={error.fields.identifier}
          required
        />
        <FormField
          id="password"
          name="password"
          type="password"
          label="Password"
          autoComplete="current-password"
          value={form.password}
          onChange={handleChange}
          error={error.fields.password}
          required
        />
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Logging in...' : 'Log in'}
        </button>
        <p className="auth-switch">
          No account yet? <Link to="/register">Register</Link>
        </p>
      </form>
    </div>
  )
}
