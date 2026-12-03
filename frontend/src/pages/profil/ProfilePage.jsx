import { useState } from 'react'
import './ProfilePage.css'

function initials(name) {
  return String(name || 'Pengguna')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('') || 'P'
}

function ProfilePage({ user, onProfileUpdate }) {
  const serverName = user?.name || ''
  const currentName = user?.display_name || serverName
  const [displayName, setDisplayName] = useState(currentName)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  function saveProfile(event) {
    event.preventDefault()
    const trimmedName = displayName.trim()
    if (!trimmedName) {
      setError('Nama tampilan wajib diisi.')
      setNotice('')
      return
    }

    onProfileUpdate(trimmedName)
    setDisplayName(trimmedName)
    setError('')
    setNotice('Nama tampilan tersimpan di browser ini.')
    window.setTimeout(() => setNotice(''), 3500)
  }

  function resetDisplayName() {
    setDisplayName(serverName)
    onProfileUpdate(serverName)
    setError('')
    setNotice('Nama tampilan dikembalikan ke nama akun.')
    window.setTimeout(() => setNotice(''), 3500)
  }

  return (
    <section className="profile-page">
      <header className="profile-heading">
        <span className="profile-kicker">PENGATURAN AKUN</span>
        <h1>Profil</h1>
        <p>Atur nama tampilan dan lihat informasi akun yang terhubung.</p>
      </header>

      {notice && <p className="profile-notice" role="status">{notice}</p>}
      {error && <p className="profile-error" role="alert">{error}</p>}

      <article className="profile-card">
        <div className="profile-card-heading">
          <div className="profile-avatar">{initials(currentName)}</div>
          <div><h2>{currentName || 'Pengguna'}</h2><p>{user?.email || 'Email tidak tersedia'}</p></div>
        </div>

        <form className="profile-form" onSubmit={saveProfile}>
          <div className="profile-section-title"><h3>Informasi profil</h3><p>Nama tampilan digunakan di navigasi aplikasi pada browser ini.</p></div>
          <label className="profile-field">Nama tampilan
            <input type="text" autoComplete="name" maxLength={255} required value={displayName} onChange={(event) => setDisplayName(event.target.value)} placeholder="Nama kamu" />
          </label>
          <label className="profile-field">Email akun
            <input type="email" value={user?.email || ''} readOnly aria-readonly="true" />
          </label>
          <p className="profile-storage-note">Perubahan nama disimpan di browser ini. Pengubahan email dan kata sandi belum tersedia karena API profil backend belum mendukungnya.</p>
          <div className="profile-actions">
            {user?.display_name && user.display_name !== serverName && <button type="button" className="profile-reset" onClick={resetDisplayName}>Kembalikan nama akun</button>}
            <button className="profile-save" type="submit">Simpan nama tampilan</button>
          </div>
        </form>
      </article>
    </section>
  )
}

export default ProfilePage
