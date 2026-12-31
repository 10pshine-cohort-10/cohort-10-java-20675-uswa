import Modal from '../../components/Modal.jsx'

function initialsOf(contact) {
  return `${contact.firstName.charAt(0)}${contact.lastName.charAt(0)}`.toUpperCase()
}

export default function ContactDetailsModal({ contact, onClose, onEdit, onDelete }) {
  return (
    <Modal title="Contact details" onClose={onClose}>
      <div className="profile-head">
        <span className="avatar avatar-soft" aria-hidden="true">
          {initialsOf(contact)}
        </span>
        <div>
          <p className="profile-name">
            {contact.firstName} {contact.lastName}
          </p>
          {contact.title && <p className="hint">{contact.title}</p>}
        </div>
      </div>

      <h3 className="detail-heading">Email addresses</h3>
      {contact.emails.length === 0 ? (
        <p className="hint">None saved</p>
      ) : (
        <ul className="detail-list">
          {contact.emails.map((entry, index) => (
            <li key={index}>
              <span className="chip">{entry.label}</span>
              {entry.email}
            </li>
          ))}
        </ul>
      )}

      <h3 className="detail-heading">Phone numbers</h3>
      {contact.phones.length === 0 ? (
        <p className="hint">None saved</p>
      ) : (
        <ul className="detail-list">
          {contact.phones.map((entry, index) => (
            <li key={index}>
              <span className="chip">{entry.label}</span>
              {entry.phone}
            </li>
          ))}
        </ul>
      )}

      <div className="modal-actions">
        <button type="button" className="btn btn-ghost-danger" onClick={() => onDelete(contact)}>
          Delete
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => onEdit(contact)}>
          Edit
        </button>
        <button type="button" className="btn btn-primary" onClick={onClose}>
          Close
        </button>
      </div>
    </Modal>
  )
}
