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
    setNotice('Your password was changed.')
  }

  const loading = !profile && !loadError
  const displayName = profile ? (profile.email ?? profile.phone) : ''

  return (
    <>
      <div className="page-head">
        <h1>Profile</h1>
        <p className="hint">Your account details and security.</p>
      </div>

      <section className="card profile">
        <Alert type="success">{notice}</Alert>
        <Alert>{loadError}</Alert>
        {loading && <p className="hint">Loading your details...</p>}

        {profile && (
          <>
            <div className="profile-head">
              <span className="avatar" aria-hidden="true">
                {displayName.charAt(0).toUpperCase()}
              </span>
              <p className="profile-name">{displayName}</p>
            </div>
            <dl className="details">
              <div className="detail-row">
                <dt>Email</dt>
                <dd>{profile.email ?? 'Not set'}</dd>
              </div>
              <div className="detail-row">
                <dt>Phone</dt>
                <dd>{profile.phone ?? 'Not set'}</dd>
              </div>
              <div className="detail-row">
                <dt>Member since</dt>
                <dd>{new Date(profile.createdAt).toLocaleDateString()}</dd>
              </div>
            </dl>
          </>
        )}

        <div className="actions">
          <button type="button" className="btn btn-primary" onClick={() => setShowModal(true)}>
            Change password
          </button>
          <button type="button" className="btn btn-secondary" onClick={logout}>
            Log out
          </button>
        </div>
      </section>

      {showModal && (
        <ChangePasswordModal onClose={() => setShowModal(false)} onSuccess={handlePasswordChanged} />
      )}
    </>
  )
}
