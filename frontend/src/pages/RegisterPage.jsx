import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import Alert from '../components/Alert.jsx'
import AuthShell from '../components/AuthShell.jsx'
import FormField from '../components/FormField.jsx'
import { useAuth } from '../auth/useAuth.js'

const EMPTY_ERROR = { message: '', fields: {} }

export default function RegisterPage() {
  const { isAuthenticated, register } = useAuth()
  const [form, setForm] = useState({ email: '', phone: '', password: '', confirmPassword: '' })
  const [error, setError] = useState(EMPTY_ERROR)
  const [submitting, setSubmitting] = useState(false)

  if (isAuthenticated) {
    return <Navigate to="/contacts" replace />
  }

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
    if (error.message || Object.keys(error.fields).length > 0) {
      setError(EMPTY_ERROR)
    }
  }

  // Returns an error object, or null when the form is fine.
  function validate() {
    const email = form.email.trim()
    const phone = form.phone.trim()
    if (!email && !phone) {
      return { message: 'Enter an email address or a phone number', fields: {} }
    }
    if (form.password.length < 8) {
      return { message: '', fields: { password: 'Password must be at least 8 characters' } }
    }
    if (form.password !== form.confirmPassword) {
      return { message: '', fields: { confirmPassword: 'Passwords do not match' } }
    }
    return null
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const problem = validate()
    if (problem) {
      setError(problem)
      return
    }

    setError(EMPTY_ERROR)
    setSubmitting(true)
    try {
      await register({
        email: form.email.trim() || null,
        phone: form.phone.trim() || null,
        password: form.password,
      })
    } catch (err) {
      setError({ message: err.message, fields: err.data ?? {} })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Register with an email address, a phone number, or both."
      footer={
        <>
          Already registered? <Link to="/login">Log in</Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate>
        <Alert>{error.message}</Alert>
        <FormField
          id="email"
          name="email"
          type="email"
          label="Email"
          autoComplete="email"
          value={form.email}
          onChange={handleChange}
          error={error.fields.email}
        />
        <FormField
          id="phone"
          name="phone"
          type="tel"
          label="Phone number"
          autoComplete="tel"
          placeholder="03001234567"
          value={form.phone}
          onChange={handleChange}
          error={error.fields.phone}
        />
        <FormField
          id="password"
          name="password"
          type="password"
          label="Password"
          autoComplete="new-password"
          value={form.password}
          onChange={handleChange}
          error={error.fields.password}
          required
        />
        <FormField
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          label="Confirm password"
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={handleChange}
          error={error.fields.confirmPassword}
          required
        />
        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? 'Creating account...' : 'Create account'}
        </button>
      </form>
    </AuthShell>
  )
}
