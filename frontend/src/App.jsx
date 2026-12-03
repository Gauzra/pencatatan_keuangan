import { useEffect, useState } from 'react'
import Sidebar from './components/Sidebar.jsx'
import { getCurrentUser, loadFinanceData, logout } from './api.js'
import AuthPage, { AuthLoading } from './pages/auth/AuthPage.jsx'
import DashboardPage from './pages/dashboard/DashboardPage.jsx'
import TransaksiPage from './pages/transaksi/TransaksiPage.jsx'
import LabaRugiPage from './pages/laporan/laba-rugi/LabaRugiPage.jsx'
import ArusKasPage from './pages/laporan/arus-kas/ArusKasPage.jsx'
import PerubahanModalPage from './pages/laporan/perubahan-modal/PerubahanModalPage.jsx'
import NeracaPage from './pages/laporan/neraca/NeracaPage.jsx'
import ProfilePage from './pages/profil/ProfilePage.jsx'

const pagePaths = [
  '/dashboard',
  '/transaksi',
  '/laporan/laba-rugi',
  '/laporan/arus-kas',
  '/laporan/perubahan-modal',
  '/laporan/neraca',
  '/profil',
]

function profileStorageKey(user) {
  return `cawang-profile-${user?.id ?? user?.email ?? 'current'}`
}

function withSavedDisplayName(user) {
  if (!user) return user
  try {
    const displayName = window.localStorage.getItem(profileStorageKey(user))
    return displayName ? { ...user, display_name: displayName } : user
  } catch {
    return user
  }
}

function App() {
  const [user, setUser] = useState(null)
  const [checkingSession, setCheckingSession] = useState(true)
  const [route, setRoute] = useState(window.location.pathname)
  const [backendMessage, setBackendMessage] = useState('')
  const [financeData, setFinanceData] = useState({ categories: [], transactions: [], dashboard: null })
  const [hasFinanceLoaded, setHasFinanceLoaded] = useState(false)
  const [financeError, setFinanceError] = useState('')
  const [financeVersion, setFinanceVersion] = useState(0)

  useEffect(() => {
    let active = true
    getCurrentUser()
      .then((currentUser) => {
        if (!active) return
        setUser(withSavedDisplayName(currentUser))
        if (currentUser && !pagePaths.includes(window.location.pathname)) {
          window.history.replaceState({}, '', '/dashboard')
          setRoute('/dashboard')
        } else if (!currentUser && !['/register', '/login'].includes(window.location.pathname)) {
          window.history.replaceState({}, '', '/login')
          setRoute('/login')
        }
        setCheckingSession(false)
      })
      .catch(() => {
        if (!active) return
        setBackendMessage('Backend Laravel belum terhubung. Halaman login tetap dapat dibuka.')
        if (!['/register', '/login'].includes(window.location.pathname)) {
          window.history.replaceState({}, '', '/login')
          setRoute('/login')
        }
        setCheckingSession(false)
      })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!user) return undefined

    let active = true
    loadFinanceData()
      .then((data) => {
        if (!active) return
        setFinanceData(data)
        setHasFinanceLoaded(true)
      })
      .catch((error) => {
        if (!active) return
        if (error.status === 401) {
          setUser(null)
          window.history.replaceState({}, '', '/login')
          setRoute('/login')
          return
        }
        setFinanceError(error.message || 'Data keuangan gagal dimuat.')
        setHasFinanceLoaded(true)
      })

    return () => { active = false }
  }, [user, financeVersion])

  useEffect(() => {
    function handlePopState() {
      const nextPath = window.location.pathname
      if (user && !pagePaths.includes(nextPath)) {
        window.history.replaceState({}, '', '/dashboard')
        setRoute('/dashboard')
        return
      }
      if (!user && !['/login', '/register'].includes(nextPath)) {
        window.history.replaceState({}, '', '/login')
        setRoute('/login')
        return
      }
      setRoute(nextPath)
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [user])

  function navigate(path, replace = false) {
    const destination = pagePaths.includes(path) || path === '/register' || path === '/login' ? path : user ? '/dashboard' : '/login'
    window.history[replace ? 'replaceState' : 'pushState']({}, '', destination)
    setRoute(destination)
  }

  async function handleLogout() {
    try {
      await logout()
    } catch {
      setBackendMessage('Sesi lokal berakhir. Sambungan ke backend belum tersedia.')
    }
    setFinanceData({ categories: [], transactions: [], dashboard: null })
    setHasFinanceLoaded(false)
    setFinanceError('')
    setUser(null)
    navigate('/login', true)
  }

  function refreshFinanceData() {
    setHasFinanceLoaded(false)
    setFinanceError('')
    setFinanceVersion((version) => version + 1)
  }

  function updateDashboardSummary(dashboard) {
    setFinanceData((current) => ({ ...current, dashboard }))
  }

  function handleAuthenticated(authenticatedUser) {
    setFinanceData({ categories: [], transactions: [], dashboard: null })
    setHasFinanceLoaded(false)
    setFinanceError('')
    setUser(withSavedDisplayName(authenticatedUser))
    setBackendMessage('')
    navigate('/dashboard', true)
  }

  function handleProfileUpdate(displayName) {
    const storageKey = profileStorageKey(user)
    try {
      window.localStorage.setItem(storageKey, displayName)
    } catch {
      // Keep the updated name for this session even when storage is unavailable.
    }
    setUser((currentUser) => {
      if (!currentUser) return currentUser
      return { ...currentUser, display_name: displayName }
    })
  }

  if (checkingSession) {
    return <AuthLoading />
  }

  if (!user) {
    return <AuthPage backendMessage={backendMessage} onAuthenticated={handleAuthenticated} />
  }

  let page
  switch (route) {
    case '/transaksi': page = <TransaksiPage categories={financeData.categories} transactions={financeData.transactions} loading={user && !hasFinanceLoaded} error={financeError} onCreated={refreshFinanceData} />; break
    case '/laporan/laba-rugi': page = <LabaRugiPage transactions={financeData.transactions} loading={user && !hasFinanceLoaded} error={financeError} />; break
    case '/laporan/arus-kas': page = <ArusKasPage transactions={financeData.transactions} loading={user && !hasFinanceLoaded} error={financeError} />; break
    case '/laporan/perubahan-modal': page = <PerubahanModalPage transactions={financeData.transactions} loading={user && !hasFinanceLoaded} error={financeError} />; break
    case '/laporan/neraca': page = <NeracaPage transactions={financeData.transactions} loading={user && !hasFinanceLoaded} error={financeError} />; break
    case '/profil': page = <ProfilePage user={user} onProfileUpdate={handleProfileUpdate} />; break
    default: page = <DashboardPage summary={financeData.dashboard} loading={user && !hasFinanceLoaded} error={financeError} onNavigate={navigate} onSummaryChange={updateDashboardSummary} />
  }

  return <Sidebar user={user} route={route} onNavigate={navigate} onLogout={handleLogout}>{page}</Sidebar>
}

export default App
