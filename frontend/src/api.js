let csrfToken = null
const API_PREFIX = '/api'

async function readResponse(response) {
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) {
    const validationMessage = payload.errors
      ? Object.values(payload.errors).flat()[0]
      : null
    const message = response.status === 404
      ? 'Endpoint ini belum tersedia di API backend.'
      : response.status === 405
        ? 'Metode aksi ini belum tersedia di API backend.'
        : validationMessage || payload.message || 'Permintaan gagal. Coba lagi.'
    const error = new Error(message)
    error.status = response.status
    throw error
  }
  return payload
}

async function request(path, options = {}) {
  const response = await fetch(`${API_PREFIX}${path}`, {
    ...options,
    credentials: 'include',
    headers: { Accept: 'application/json', ...options.headers },
  })
  return readResponse(response)
}

async function ensureCsrfToken() {
  const payload = await request('/auth/csrf')
  csrfToken = payload.token
}

export async function getCurrentUser() {
  try {
    const payload = await request('/user')
    return payload.user
  } catch (error) {
    if (error.status === 401) return null
    throw error
  }
}

export async function authenticate(path, values) {
  await ensureCsrfToken()
  const payload = await request(path, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRF-TOKEN': csrfToken,
    },
    body: JSON.stringify(values),
  })
  return payload.user
}

export async function getCategories() {
  const payload = await request('/categories')
  return payload.data || []
}

export async function getAllTransactions() {
  const firstPage = await request('/transactions?page=1')
  const transactions = firstPage.data || []
  const lastPage = Number(firstPage.last_page || firstPage.meta?.last_page || 1)
  if (lastPage <= 1) return transactions

  const remainingPages = await Promise.all(
    Array.from({ length: lastPage - 1 }, (_, index) => request(`/transactions?page=${index + 2}`)),
  )
  return transactions.concat(...remainingPages.map((page) => page.data || []))
}

export async function getDashboardSummary({ from, to } = {}) {
  const query = new URLSearchParams()
  if (from) query.set('from', from)
  if (to) query.set('to', to)
  const suffix = query.size ? `?${query.toString()}` : ''
  const payload = await request(`/dashboard/summary${suffix}`)
  return payload.data
}

export async function loadFinanceData() {
  const [categories, transactions, dashboard] = await Promise.all([
    getCategories(),
    getAllTransactions(),
    getDashboardSummary(),
  ])
  return { categories, transactions, dashboard }
}

export async function createTransaction(values) {
  await ensureCsrfToken()
  return request('/transactions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRF-TOKEN': csrfToken,
    },
    body: JSON.stringify(values),
  })
}

export async function updateTransaction(id, values) {
  await ensureCsrfToken()
  return request(`/transactions/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRF-TOKEN': csrfToken,
    },
    body: JSON.stringify(values),
  })
}

export async function deleteTransaction(id) {
  await ensureCsrfToken()
  return request(`/transactions/${id}`, {
    method: 'DELETE',
    headers: { 'X-CSRF-TOKEN': csrfToken },
  })
}

export async function deleteAllTransactions() {
  await ensureCsrfToken()
  return request('/transactions', {
    method: 'DELETE',
    headers: { 'X-CSRF-TOKEN': csrfToken },
  })
}

export async function logout() {
  await ensureCsrfToken()
  await request('/logout', {
    method: 'POST',
    headers: {
      'X-CSRF-TOKEN': csrfToken,
    },
  })
  csrfToken = null
}
