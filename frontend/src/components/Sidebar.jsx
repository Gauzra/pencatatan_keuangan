import { useState } from 'react'
import './Sidebar.css'
import './SidebarDialog.css'

const primaryLinks = [
  { path: '/dashboard', label: 'Dashboard', icon: 'grid' },
  { path: '/transaksi', label: 'Pencatatan Transaksi', icon: 'wallet' },
]

const profileLink = { path: '/profil', label: 'Profil', icon: 'profile' }

const reportLinks = [
  { path: '/laporan/laba-rugi', label: 'Laba Rugi' },
  { path: '/laporan/arus-kas', label: 'Arus Kas' },
  { path: '/laporan/perubahan-modal', label: 'Perubahan Modal' },
  { path: '/laporan/neraca', label: 'Neraca' },
]

function Icon({ name, size = 18 }) {
  const shapes = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="2" /><rect x="14" y="3" width="7" height="7" rx="2" /><rect x="3" y="14" width="7" height="7" rx="2" /><rect x="14" y="14" width="7" height="7" rx="2" /></>,
    wallet: <><rect x="3" y="5" width="18" height="15" rx="3" /><path d="M3 9h18M16 14h2M6 5V3h12" /></>,
    chart: <><path d="M4 19V5M4 19h17" /><path d="m7 15 4-4 3 2 6-7" /></>,
    logout: <><path d="M10 17l5-5-5-5M15 12H3" /><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" /></>,
    profile: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
    chevron: <path d="m7 10 5 5 5-5" />,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{shapes[name]}</svg>
}

function Sidebar({ route, onNavigate, onLogout, children }) {
  const [reportsOpen, setReportsOpen] = useState(route.startsWith('/laporan'))
  const [logoutOpen, setLogoutOpen] = useState(false)
  const activeReport = reportLinks.find((item) => item.path === route)
  const currentTitle = primaryLinks.find((item) => item.path === route)?.label || (route === profileLink.path ? profileLink.label : activeReport?.label) || 'Laporan Keuangan'

  function navigate(event, path) {
    event.preventDefault()
    onNavigate(path)
  }

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <a className="app-brand" href="/dashboard" onClick={(event) => navigate(event, '/dashboard')}><img className="app-brand-image" src="/cawang.png" alt="Cawang" /></a>
        <p className="app-nav-caption">MENU UTAMA</p>
        <nav className="app-navigation" aria-label="Navigasi utama">
          {primaryLinks.map((item) => <a key={item.path} className={`app-nav-link ${route === item.path ? 'is-active' : ''}`} href={item.path} onClick={(event) => navigate(event, item.path)}><Icon name={item.icon} /><span>{item.label}</span></a>)}
          <button className={`app-nav-link app-report-toggle ${route.startsWith('/laporan') ? 'is-active' : ''}`} type="button" aria-expanded={reportsOpen} onClick={() => setReportsOpen((open) => !open)}><Icon name="chart" /><span>Laporan Keuangan</span><Icon name="chevron" size={15} /></button>
          {reportsOpen && <div className="app-report-links">{reportLinks.map((item) => <a key={item.path} className={`app-report-link ${route === item.path ? 'is-active' : ''}`} href={item.path} onClick={(event) => navigate(event, item.path)}><span className="report-bullet" />{item.label}</a>)}</div>}
          <a className={`app-nav-link ${route === profileLink.path ? 'is-active' : ''}`} href={profileLink.path} onClick={(event) => navigate(event, profileLink.path)}><Icon name={profileLink.icon} /><span>{profileLink.label}</span></a>
        </nav>
      </aside>

      <main className="app-main">
        <header className="app-topbar"><div className="app-breadcrumb">Keuangan <span>/</span> <strong>{currentTitle}</strong></div><button type="button" className="app-top-logout" onClick={() => setLogoutOpen(true)}><Icon name="logout" size={16} /><span>Keluar</span></button></header>
        <div className="app-page-container">{children}</div>
      </main>
      {logoutOpen && <div className="logout-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setLogoutOpen(false) }}><section className="logout-dialog" role="alertdialog" aria-modal="true" aria-labelledby="logout-title" aria-describedby="logout-description"><span className="logout-dialog-icon"><Icon name="logout" size={21} /></span><h2 id="logout-title">Keluar dari akun?</h2><p id="logout-description">Kamu perlu masuk kembali untuk membuka catatan keuanganmu.</p><div className="logout-dialog-actions"><button type="button" className="logout-cancel" onClick={() => setLogoutOpen(false)}>Batal</button><button type="button" className="logout-confirm" onClick={async () => { setLogoutOpen(false); await onLogout() }}>Ya, keluar</button></div></section></div>}
    </div>
  )
}

export default Sidebar
