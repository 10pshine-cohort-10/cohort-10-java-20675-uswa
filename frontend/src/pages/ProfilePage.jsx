import { useEffect, useState } from 'react'
import { getProfile } from '../api/userApi.js'
import Alert from '../components/Alert.jsx'
import { useAuth } from '../auth/useAuth.js'
import ChangePasswordModal from './ChangePasswordModal.jsx'

export default function ProfilePage() {
  const { logout } = useAuth()
  const [profile, setProfile] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let cancelled = false
    getProfile()
      .then((data) => {
        if (!cancelled) setProfile(data)
      })
      .catch((err) => {
        if (!cancelled) setLoadError(err.message)
      })
    return () => {
      cancelled = true
    }
  }, [])

  function handlePasswordChanged() {
    setShowModal(false)
    setNotice('Your password was changed successfully.')
  }

  const loading = !profile && !loadError

  return (
    <section className="card">
      <h1>My profile</h1>
      <Alert type="success">{notice}</Alert>
      <Alert>{loadError}</Alert>
      {loading && <p className="hint">Loading...</p>}

      {profile && (
        <dl className="details">
          <dt>Email</dt>
          <dd>{profile.email ?? 'Not set'}</dd>
          <dt>Phone</dt>
          <dd>{profile.phone ?? 'Not set'}</dd>
          <dt>Member since</dt>
          <dd>{new Date(profile.createdAt).toLocaleDateString()}</dd>
        </dl>
      )}

      <div className="actions">
        <button type="button" className="btn btn-primary" onClick={() => setShowModal(true)}>
          Change password
        </button>
        <button type="button" className="btn btn-secondary" onClick={logout}>
          Logout
        </button>
      </div>

      {showModal && (
        <ChangePasswordModal onClose={() => setShowModal(false)} onSuccess={handlePasswordChanged} />
      )}
    </section>
  )
}
