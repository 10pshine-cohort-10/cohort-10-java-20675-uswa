import { useState } from 'react'
import { createContact, updateContact } from '../../api/contactApi.js'
import Alert from '../../components/Alert.jsx'
import FormField from '../../components/FormField.jsx'
import Modal from '../../components/Modal.jsx'

const EMAIL_LABELS = ['work', 'personal', 'other']
const PHONE_LABELS = ['work', 'home', 'personal', 'mobile', 'other']
const TOP_FIELDS = ['firstName', 'lastName', 'title']
// Deliberately as lenient as the API's @Email check (it also accepts addresses like user@localhost).
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+$/
const PHONE_PATTERN = /^\+?[0-9]{7,15}$/

const EMPTY_ERROR = { message: '', fields: {} }

// "0300 123-4567" and "(0300) 1234567" are fine: spacing and punctuation are removed before checking.
function cleanPhone(value) {
  return value.replace(/[\s\-()]/g, '')
}

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

function initialForm(contact) {
  if (!contact) {
    return {
      firstName: '',
      lastName: '',
      title: '',
      emails: [{ label: 'work', value: '' }],
      phones: [{ label: 'work', value: '' }],
    }
  }
  return {
    firstName: contact.firstName,
    lastName: contact.lastName,
    title: contact.title ?? '',
    emails: contact.emails.map((entry) => ({ label: entry.label, value: entry.email })),
    phones: contact.phones.map((entry) => ({ label: entry.label, value: entry.phone })),
  }
}

function validate(form) {
  const fields = {}
  if (!form.firstName.trim()) {
    fields.firstName = 'First name is required'
  }
  if (!form.lastName.trim()) {
    fields.lastName = 'Last name is required'
  }
  form.emails.forEach((row, index) => {
    const value = row.value.trim()
    if (value && !EMAIL_PATTERN.test(value)) {
      fields[`email-${index}`] = 'Enter a valid email address'
    }
  })
  form.phones.forEach((row, index) => {
    const value = cleanPhone(row.value)
    if (value && !PHONE_PATTERN.test(value)) {
      fields[`phone-${index}`] = 'Phone must be 7 to 15 digits, with an optional leading +'
    }
  })
  return fields
}

// Rows left empty are simply not saved.
function buildBody(form) {
  return {
    firstName: form.firstName.trim(),
    lastName: form.lastName.trim(),
    title: form.title.trim() || null,
    emails: form.emails
      .filter((row) => row.value.trim())
      .map((row) => ({ label: row.label, email: row.value.trim() })),
    phones: form.phones
      .filter((row) => cleanPhone(row.value))
      .map((row) => ({ label: row.label, phone: cleanPhone(row.value) })),
  }
}

function RowsEditor({ legend, kind, rows, labels, inputType, placeholder, errors, onChange, onAdd, onRemove }) {
  return (
    <fieldset className="repeat-group">
      <legend>{legend}</legend>
      {rows.map((row, index) => {
        const inputId = `${kind}-${index}`
        const errorId = `${inputId}-error`
        const error = errors[inputId]
        // Keep a label that was saved earlier even if it isn't one of the suggestions.
        const options = labels.includes(row.label) ? labels : [row.label, ...labels]

        return (
          <div key={index} className="repeat-item">
            <div className="repeat-row">
              <select
                aria-label={`${capitalize(kind)} ${index + 1} label`}
                value={row.label}
                onChange={(event) => onChange(index, { label: event.target.value })}
              >
                {options.map((label) => (
                  <option key={label} value={label}>
                    {capitalize(label)}
                  </option>
                ))}
              </select>
              <input
                id={inputId}
                type={inputType}
                aria-label={`${capitalize(kind)} ${index + 1}`}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? errorId : undefined}
                placeholder={placeholder}
                value={row.value}
                onChange={(event) => onChange(index, { value: event.target.value })}
              />
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                aria-label={`Remove ${kind} ${index + 1}`}
                onClick={() => onRemove(index)}
              >
                Remove
              </button>
            </div>
            {error && (
              <p id={errorId} className="field-error">
                {error}
              </p>
            )}
          </div>
        )
      })}
      <button type="button" className="btn btn-ghost btn-sm" onClick={onAdd}>
        Add {kind}
      </button>
    </fieldset>
  )
}

/** Create a contact (no `contact` prop) or edit one (prefilled). */
export default function ContactFormModal({ contact, onClose, onSaved }) {
  const isEdit = Boolean(contact)
  const [form, setForm] = useState(() => initialForm(contact))
  const [error, setError] = useState(EMPTY_ERROR)
  const [submitting, setSubmitting] = useState(false)

  function clearError() {
    if (error.message || Object.keys(error.fields).length > 0) {
      setError(EMPTY_ERROR)
    }
  }

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
    clearError()
  }

  function changeRow(kind, index, patch) {
    setForm({ ...form, [kind]: form[kind].map((row, i) => (i === index ? { ...row, ...patch } : row)) })
    clearError()
  }

  function addRow(kind) {
    setForm({ ...form, [kind]: [...form[kind], { label: 'work', value: '' }] })
  }

  function removeRow(kind, index) {
    setForm({ ...form, [kind]: form[kind].filter((_, i) => i !== index) })
    clearError()
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const fields = validate(form)
    if (Object.keys(fields).length > 0) {
      setError({ message: '', fields })
      return
    }

    setError(EMPTY_ERROR)
    setSubmitting(true)
    try {
      const body = buildBody(form)
      if (isEdit) {
        await updateContact(contact.id, body)
      } else {
        await createContact(body)
      }
      onSaved(isEdit ? 'Contact updated' : 'Contact created')
    } catch (err) {
      // Errors for the name fields go under those fields; any others (emails, phones) go in the alert.
      const data = err.data ?? {}
      const topFields = Object.fromEntries(Object.entries(data).filter(([key]) => TOP_FIELDS.includes(key)))
      const other = Object.entries(data)
        .filter(([key]) => !TOP_FIELDS.includes(key))
        .map(([, message]) => message)
      const message = other.length > 0 ? other.join('. ') : Object.keys(topFields).length > 0 ? '' : err.message
      setError({ message, fields: topFields })
      setSubmitting(false)
    }
  }

  // Can't be dismissed while saving, so a finished request never closes a newer dialog.
  const handleDismiss = submitting ? () => {} : onClose

  return (
    <Modal title={isEdit ? 'Edit contact' : 'New contact'} onClose={handleDismiss} wide>
      <form onSubmit={handleSubmit} noValidate>
        <Alert>{error.message}</Alert>
        {/* Everything is locked while the request runs, so the saved data always matches the screen. */}
        <fieldset className="form-lock" disabled={submitting}>
          <div className="form-grid">
            <FormField
              id="firstName"
              name="firstName"
              label="First name"
              autoComplete="off"
              value={form.firstName}
              onChange={handleChange}
              error={error.fields.firstName}
              required
            />
            <FormField
              id="lastName"
              name="lastName"
              label="Last name"
              autoComplete="off"
              value={form.lastName}
              onChange={handleChange}
              error={error.fields.lastName}
              required
            />
          </div>
          <FormField
            id="title"
            name="title"
            label="Title"
            autoComplete="off"
            placeholder="For example, Product designer"
            value={form.title}
            onChange={handleChange}
            error={error.fields.title}
          />

          <RowsEditor
            legend="Email addresses"
            kind="email"
            rows={form.emails}
            labels={EMAIL_LABELS}
            inputType="email"
            placeholder="name@example.com"
            errors={error.fields}
            onChange={(index, patch) => changeRow('emails', index, patch)}
            onAdd={() => addRow('emails')}
            onRemove={(index) => removeRow('emails', index)}
          />
          <RowsEditor
            legend="Phone numbers"
            kind="phone"
            rows={form.phones}
            labels={PHONE_LABELS}
            inputType="tel"
            placeholder="03001234567"
            errors={error.fields}
            onChange={(index, patch) => changeRow('phones', index, patch)}
            onAdd={() => addRow('phones')}
            onRemove={(index) => removeRow('phones', index)}
          />
        </fieldset>

        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Saving...' : 'Save'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
