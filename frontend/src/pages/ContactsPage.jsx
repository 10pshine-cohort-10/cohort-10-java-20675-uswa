import { IconUsers } from '../components/Icons.jsx'

export default function ContactsPage() {
  return (
    <>
      <div className="page-head">
        <h1>Contacts</h1>
        <p className="hint">Everyone you have saved, sorted by last name.</p>
      </div>
      <section className="card empty">
        <IconUsers size={36} />
        <p>Your contact list will appear here.</p>
      </section>
    </>
  )
}
