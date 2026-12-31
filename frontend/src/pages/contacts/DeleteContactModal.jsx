import { useState } from 'react'
import { deleteContact } from '../../api/contactApi.js'
import Alert from '../../components/Alert.jsx'
import Modal from '../../components/Modal.jsx'

export default function DeleteContactModal({ contact, onClose, onDeleted }) {
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    setError('')
    setDeleting(true)
    try {
      await deleteContact(contact.id)
      onDeleted()
    } catch (err) {
      setError(err.message)
      setDeleting(false)
    }
  }

  // Can't be dismissed while the request runs, so a finished request never closes a newer dialog.
  const handleDismiss = deleting ? () => {} : onClose

  return (
    <Modal title="Delete contact" onClose={handleDismiss}>
      <Alert>{error}</Alert>
      <p className="modal-text">
        Delete <strong>{contact.firstName} {contact.lastName}</strong>? This can't be undone.
      </p>
      <div className="modal-actions">
        <button type="button" className="btn btn-secondary" onClick={onClose} disabled={deleting}>
          Cancel
        </button>
        <button type="button" className="btn btn-danger" onClick={handleDelete} disabled={deleting}>
          {deleting ? 'Deleting...' : 'Delete'}
        </button>
      </div>
    </Modal>
  )
}
