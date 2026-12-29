import { useState } from 'react'
import { changePassword } from '../api/userApi.js'
import Alert from '../components/Alert.jsx'
import FormField from '../components/FormField.jsx'
import Modal from '../components/Modal.jsx'

const EMPTY_FORM = { currentPassword: '', newPassword: '', confirmPassword: '' }

export default function ChangePasswordModal({ onClose, onSuccess }) {
  const [form, setForm] = useState(EMPTY_FORM)
  const [error, setError] = useState({ message: '', fields: {} })
  const [submitting, setSubmitting] = useState(false)

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (form.newPassword.length < 8) {
      setError({ message: '', fields: { newPassword: 'Password must be at least 8 characters' } })
      return
    }
    if (form.newPassword !== form.confirmPassword) {
      setError({ message: '', fields: { confirmPassword: 'Passwords do not match' } })
      return
    }

    setError({ message: '', fields: {} })
    setSubmitting(true)
    try {
      await changePassword(form.currentPassword, form.newPassword)
      onSuccess()
    } catch (err) {
      setError({ message: err.message, fields: err.data ?? {} })
      setSubmitting(false)
    }
  }

  // While the request is running the dialog can't be dismissed, so a finished request
  // can never close a different dialog that was opened afterwards.
  const handleDismiss = submitting ? () => {} : onClose

  return (
    <Modal title="Change password" onClose={handleDismiss}>
      <form onSubmit={handleSubmit} noValidate>
        <Alert>{error.message}</Alert>
        <FormField
          id="currentPassword"
          name="currentPassword"
          type="password"
          label="Current password"
          autoComplete="current-password"
          value={form.currentPassword}
          onChange={handleChange}
          error={error.fields.currentPassword}
          required
        />
        <FormField
          id="newPassword"
          name="newPassword"
          type="password"
          label="New password"
          autoComplete="new-password"
          value={form.newPassword}
          onChange={handleChange}
          error={error.fields.newPassword}
          required
        />
        <FormField
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          label="Confirm new password"
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={handleChange}
          error={error.fields.confirmPassword}
          required
        />
        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Saving...' : 'Reset password'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
