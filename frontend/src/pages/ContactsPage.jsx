import { useEffect, useState } from 'react'
import { listContacts } from '../api/contactApi.js'
import Alert from '../components/Alert.jsx'
import { IconSearch } from '../components/Icons.jsx'
import ContactDetailsModal from './contacts/ContactDetailsModal.jsx'
import ContactFormModal from './contacts/ContactFormModal.jsx'
import DeleteContactModal from './contacts/DeleteContactModal.jsx'
import Pagination from './contacts/Pagination.jsx'

const PAGE_SIZE = 10

function ContactRow({ contact, onView, onEdit, onDelete }) {
  const name = `${contact.firstName} ${contact.lastName}`
  const email = contact.emails[0]
  const phone = contact.phones[0]

  return (
    <li className="contact-row">
      <span className="contact-initials" aria-hidden="true">
        {`${contact.firstName.charAt(0)}${contact.lastName.charAt(0)}`.toUpperCase()}
      </span>
      <div className="contact-main">
        <button type="button" className="contact-name" onClick={() => onView(contact)}>
          {name}
        </button>
        {contact.title && <p className="contact-title">{contact.title}</p>}
        <div className="contact-meta">
          {email && (
            <span>
              <span className="chip">{email.label}</span>
              {email.email}
            </span>
          )}
          {phone && (
            <span>
              <span className="chip">{phone.label}</span>
              {phone.phone}
            </span>
          )}
        </div>
      </div>
      <div className="contact-actions">
        <button type="button" className="btn btn-secondary btn-sm" aria-label={`Edit ${name}`} onClick={() => onEdit(contact)}>
          Edit
        </button>
        <button type="button" className="btn btn-ghost-danger btn-sm" aria-label={`Delete ${name}`} onClick={() => onDelete(contact)}>
          Delete
        </button>
      </div>
    </li>
  )
}

export default function ContactsPage() {
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [reloadKey, setReloadKey] = useState(0)
  const [result, setResult] = useState({ key: '', data: null, error: '' })
  const [modal, setModal] = useState(null)
  const [notice, setNotice] = useState('')

  // Wait for a pause in typing before searching, and go back to the first page.
  // Nothing is scheduled when the typed text already matches the current search.
  useEffect(() => {
    const trimmed = searchInput.trim()
    if (trimmed === search) {
      return undefined
    }
    const timer = setTimeout(() => {
      setSearch(trimmed)
      setPage(0)
    }, 300)
    return () => clearTimeout(timer)
  }, [searchInput, search])

  // Each combination of search, page and reload gets its own key. A result is only shown
  // as "current" when its key matches, which is how the loading state is derived.
  const key = `${search}|${page}|${reloadKey}`

  useEffect(() => {
    let cancelled = false
    listContacts({ page, size: PAGE_SIZE, search })
      .then((data) => {
        if (cancelled) return
        // The page we asked for no longer exists (for example contacts were deleted or edited
        // so they no longer match). Step back to the last real page instead of showing an empty list.
        if (data.content.length === 0 && page > 0) {
          setPage(Math.max(data.totalPages - 1, 0))
          return
        }
        setResult({ key, data, error: '' })
      })
      .catch((err) => {
        if (!cancelled) setResult({ key, data: null, error: err.message })
      })
    return () => {
      cancelled = true
    }
  }, [key, page, search])

  const loading = result.key !== key
  const data = result.data
  const loadError = loading ? '' : result.error

  function reload() {
    setReloadKey((current) => current + 1)
  }

  function openModal(type, contact = null) {
    setNotice('')
    setModal({ type, contact })
  }

  function closeModal() {
    setModal(null)
  }

  function handleSaved(message) {
    setModal(null)
    setNotice(message)
    reload()
  }

  // Always reload. If that empties the current page, the fetch above steps back one page.
  function handleDeleted() {
    setModal(null)
    setNotice('Contact deleted')
    reload()
  }

  const total = data ? data.totalElements : 0
  const countText = data
    ? `${total} ${total === 1 ? 'contact' : 'contacts'}${search ? ` matching “${search}”` : ''}`
    : ''

  return (
    <>
      <div className="page-head page-head-row">
        <div>
          <h1>Contacts</h1>
          <p className="hint">Everyone you have saved, sorted by last name.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => openModal('create')}>
          New contact
        </button>
      </div>

      <Alert type="success">{notice}</Alert>

      <div className="toolbar">
        <div className="search">
          <IconSearch size={18} />
          <input
            type="search"
            aria-label="Search contacts by first or last name"
            placeholder="Search by first or last name"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
          />
        </div>
        <p className="hint" aria-live="polite">
          {countText}
        </p>
      </div>

      {loadError && (
        <Alert>
          {loadError}{' '}
          <button type="button" className="btn btn-link btn-sm" onClick={reload}>
            Try again
          </button>
        </Alert>
      )}

      {!data && !loadError && <p className="hint">Loading contacts...</p>}

      {data && data.content.length === 0 && (
        <section className="card empty">
          <p>{search ? `No contacts match “${search}”.` : 'You have no contacts yet.'}</p>
          {!search && (
            <button type="button" className="btn btn-primary" onClick={() => openModal('create')}>
              Add your first contact
            </button>
          )}
        </section>
      )}

      {data && data.content.length > 0 && (
        <section className="card contacts-card" aria-busy={loading}>
          <ul className={`contact-list${loading ? ' is-loading' : ''}`}>
            {data.content.map((contact) => (
              <ContactRow
                key={contact.id}
                contact={contact}
                onView={(selected) => openModal('view', selected)}
                onEdit={(selected) => openModal('edit', selected)}
                onDelete={(selected) => openModal('delete', selected)}
              />
            ))}
          </ul>
          <Pagination
            page={data.page}
            size={data.size}
            totalElements={data.totalElements}
            totalPages={data.totalPages}
            onPageChange={setPage}
          />
        </section>
      )}

      {modal?.type === 'create' && <ContactFormModal onClose={closeModal} onSaved={handleSaved} />}
      {modal?.type === 'edit' && <ContactFormModal contact={modal.contact} onClose={closeModal} onSaved={handleSaved} />}
      {modal?.type === 'view' && (
        <ContactDetailsModal
          contact={modal.contact}
          onClose={closeModal}
          onEdit={(selected) => openModal('edit', selected)}
          onDelete={(selected) => openModal('delete', selected)}
        />
      )}
      {modal?.type === 'delete' && (
        <DeleteContactModal contact={modal.contact} onClose={closeModal} onDeleted={handleDeleted} />
      )}
    </>
  )
}
