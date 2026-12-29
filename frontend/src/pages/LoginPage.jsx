import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import Alert from '../components/Alert.jsx'
import AuthShell from '../components/AuthShell.jsx'
import FormField from '../components/FormField.jsx'
import { useAuth } from '../auth/useAuth.js'

const EMPTY_ERROR = { message: '', fields: {} }

export default function LoginPage() {
  const { isAuthenticated, login } = useAuth()
  const [form, setForm] = useState({ identifier: '', password: '' })
  const [error, setError] = useState(EMPTY_ERROR)
  const [submitting, setSubmitting] = useState(false)

  // Already logged in (or just logged in): go to the contacts screen.
  if (isAuthenticated) {
    return <Navigate to="/contacts" replace />
  }

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
    if (error.message || Object.keys(error.fields).length > 0) {
      setError(EMPTY_ERROR)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const fields = {}
    if (!form.identifier.trim()) {
      fields.identifier = 'Enter your email or phone number'
    }
    if (!form.password) {
      fields.password = 'Enter your password'
    }
    if (Object.keys(fields).length > 0) {
      setError({ message: '', fields })
      return
    }

    setError(EMPTY_ERROR)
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
    <AuthShell
      title="Welcome back"
      subtitle="Log in to see your contacts."
      footer={
        <>
          New here? <Link to="/register">Create an account</Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate>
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
        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? 'Logging in...' : 'Log in'}
        </button>
      </form>
    </AuthShell>
  )
}
