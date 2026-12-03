import { useEffect, useState } from 'react'
import { authenticate } from '../../api.js'
import './AuthPage.css'
import './AuthPageVisuals.css'
import './AuthPageData.css'

export function AuthLoading() {
  return <main className="auth-loading" aria-label="Memeriksa sesi"><img className="auth-loading-logo" src="/cawang.png" alt="" /><span>Memeriksa sesi...</span></main>
}

function PasswordVisibilityButton({ visible, onClick }) {
  return (
    <button
      className="auth-password-toggle"
      type="button"
      aria-label={visible ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
      aria-pressed={visible}
      onClick={onClick}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {visible
          ? <><path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>
          : <><path d="m3 3 18 18" /><path d="M10.6 6.1A10.9 10.9 0 0 1 12 6c6.4 0 10 6 10 6a15.8 15.8 0 0 1-3.2 3.7M6.2 6.3C3.5 8 2 12 2 12s3.6 6 10 6c1.4 0 2.6-.3 3.7-.8" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></>}
      </svg>
    </button>
  )
}

function AuthPage({ onAuthenticated, backendMessage }) {
  const [mode, setMode] = useState(() => window.location.pathname === '/register' ? 'register' : 'login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false)
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const isRegister = mode === 'register'

  useEffect(() => {
    const syncModeWithPath = () => setMode(window.location.pathname === '/register' ? 'register' : 'login')
    window.addEventListener('popstate', syncModeWithPath)
    return () => window.removeEventListener('popstate', syncModeWithPath)
  }, [])

  function switchMode(nextMode) {
    window.history.pushState({}, '', nextMode === 'register' ? '/register' : '/login')
    setMode(nextMode)
    setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (isRegister && password !== passwordConfirmation) {
      setError('Konfirmasi kata sandi belum sama.')
      return
    }

    setLoading(true)
    try {
      const user = await authenticate(isRegister ? '/register' : '/login', {
        ...(isRegister ? { name } : {}),
        email,
        password,
        ...(isRegister ? { password_confirmation: passwordConfirmation } : { remember }),
      })
      onAuthenticated(user)
    } catch (requestError) {
      setError(requestError.message === 'Failed to fetch'
        ? 'Tidak dapat terhubung ke Laravel. Pastikan backend berjalan di localhost:8000.'
        : requestError.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-story" aria-label="Tentang Saku">
        <a className="auth-brand" href="/" aria-label="Beranda Cawang"><img className="auth-brand-image" src="/cawang.png" alt="Cawang" /></a>
        <div className="story-content">
          <h1>Uangmu, ceritamu.<br /><em>Catat di sini Ya.</em></h1>
          <p>Catat pemasukan dan pengeluaran usaha kamu, sistem akan mengahsilkan laporan keuangan secara otomatis.</p>
        </div>
        <div className="story-footer"><span>© 2026 Cawang</span><span>Privasi & keamanan</span></div>
        <span className="story-orb story-orb-one" /><span className="story-orb story-orb-two" />
      </section>

      <section className="auth-form-side">
        <div className="auth-mobile-brand"><img className="auth-brand-image" src="/cawang.png" alt="Cawang" /></div>
        <div className="auth-form-wrap">
          <div className="auth-heading"><span className="auth-kicker">{isRegister ? 'MULAI PERJALANANMU' : 'SELAMAT DATANG KEMBALI'}</span><h2>{isRegister ? 'Buat akun Cawang' : 'Masuk ke akunmu'}</h2><p>{isRegister ? 'Isi data di bawah untuk mulai mengatur keuangan.' : 'Masuk ke Cawang untuk mengelola keuanganmu.'}</p></div>
          {backendMessage && <div className="auth-info" role="status">{backendMessage}</div>}
          {error && <div className="auth-error" role="alert">{error}</div>}
          <form className="auth-form" onSubmit={handleSubmit}>
            {isRegister && <label className="auth-label">Nama lengkap<input autoComplete="name" required maxLength="255" placeholder="Contoh: Andi Pratama" value={name} onChange={(event) => setName(event.target.value)} /></label>}
            <label className="auth-label">Email<input autoComplete="email" required type="email" maxLength="255" placeholder="nama@email.com" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
            <label className="auth-label">Kata sandi<div className="auth-password-control"><input autoComplete={isRegister ? 'new-password' : 'current-password'} required minLength={isRegister ? 8 : undefined} type={showPassword ? 'text' : 'password'} placeholder={isRegister ? 'Minimal 8 karakter' : 'Masukkan kata sandi'} value={password} onChange={(event) => setPassword(event.target.value)} /><PasswordVisibilityButton visible={showPassword} onClick={() => setShowPassword((visible) => !visible)} /></div></label>
            {isRegister ? <label className="auth-label">Konfirmasi kata sandi<div className="auth-password-control"><input autoComplete="new-password" required minLength="8" type={showPasswordConfirmation ? 'text' : 'password'} placeholder="Ulangi kata sandi" value={passwordConfirmation} onChange={(event) => setPasswordConfirmation(event.target.value)} /><PasswordVisibilityButton visible={showPasswordConfirmation} onClick={() => setShowPasswordConfirmation((visible) => !visible)} /></div></label> : <div className="auth-options"><label className="remember-option"><input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} /><span>Ingat saya</span></label><span className="forgot-link" title="Fitur reset kata sandi belum tersedia">Lupa kata sandi?</span></div>}
            <button className="auth-submit" type="submit" disabled={loading}>{loading ? <><span className="button-spinner" />Memproses...</> : isRegister ? 'Buat akun' : 'Masuk'}<span aria-hidden="true">→</span></button>
          </form>
          <div className="auth-switch">{isRegister ? 'Sudah punya akun?' : 'Belum punya akun?'} <button type="button" onClick={() => switchMode(isRegister ? 'login' : 'register')}>{isRegister ? 'Masuk' : 'Daftar gratis'}</button></div>
          <div className="auth-terms">Dengan melanjutkan, kamu menyetujui <a href="#terms" onClick={(event) => event.preventDefault()}>Ketentuan Layanan</a> dan <a href="#privacy" onClick={(event) => event.preventDefault()}>Kebijakan Privasi</a>.</div>
        </div>
        <div className="auth-side-footer"><span>AMAN & TERENKRIPSI</span>⌄</div>
      </section>
    </main>
  )
}

export default AuthPage
