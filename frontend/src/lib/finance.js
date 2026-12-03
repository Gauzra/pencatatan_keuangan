export const currentMonth = () => {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

export const transactionDate = (transaction) => String(transaction?.transaction_date ?? '').slice(0, 10)
export const transactionCategory = (transaction) => transaction?.category?.name || 'Tanpa kategori'
export const transactionTitle = (transaction) => transaction?.description?.trim() || transactionCategory(transaction)
export const transactionType = (transaction) => transaction?.type || transaction?.category?.type || 'expense'
export const transactionTypeLabel = (transaction) => {
  const type = transactionType(transaction)
  if (type === 'income') return 'Pemasukan'
  if (type === 'expense') return 'Pengeluaran'
  if (type === 'opening') return 'Modal awal'
  if (type === 'contribution') return 'Setoran modal'
  if (type === 'withdrawal') return 'Prive'
  return 'Transaksi'
}

export const transactionSign = (transaction) => ['expense', 'withdrawal'].includes(transactionType(transaction)) ? '−' : '+'

export const formatIDR = (amount) => new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
}).format(Number(amount) || 0)

export const formatDate = (value) => {
  if (!value) return '—'
  const date = new Date(`${String(value).slice(0, 10)}T12:00:00`)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(date)
}

export function transactionsInMonth(transactions, month) {
  return transactions.filter((transaction) => transactionDate(transaction).startsWith(month)
    && transaction.status !== 'reversed')
}

export function summarizeTransactions(transactions) {
  return transactions.reduce((result, transaction) => {
    const amount = Number(transaction.amount) || 0
    const type = transactionType(transaction)
    if (type === 'income') result.income += amount
    if (type === 'expense') result.expense += amount
    return result
  }, { income: 0, expense: 0 })
}

export function groupTransactionsByCategory(transactions, type) {
  const groups = new Map()
  for (const transaction of transactions) {
    if (type && transactionType(transaction) !== type) continue
    const name = transactionCategory(transaction)
    groups.set(name, (groups.get(name) || 0) + (Number(transaction.amount) || 0))
  }
  return [...groups.entries()]
    .map(([name, amount]) => ({ name, amount }))
    .sort((a, b) => b.amount - a.amount)
}

export function accountBalances(transactions, throughDate = '9999-12-31') {
  const accounts = new Map()
  for (const transaction of transactions) {
    if (transaction.status === 'reversed' || transactionDate(transaction) > throughDate) continue
    for (const entry of transaction.journal_entries || transaction.journalEntries || []) {
      const account = entry.account
      if (!account?.code) continue
      const key = account.code
      const current = accounts.get(key) || {
        code: String(account.code),
        name: account.name || String(account.code),
        normalBalance: account.normal_balance,
        debit: 0,
        credit: 0,
      }
      current.debit += Number(entry.debit) || 0
      current.credit += Number(entry.credit) || 0
      accounts.set(key, current)
    }
  }
  return [...accounts.values()].map((account) => ({
    ...account,
    balance: account.normalBalance === 'debit'
      ? account.debit - account.credit
      : account.credit - account.debit,
  }))
}
