import { accountBalances, transactionDate, transactionsInMonth } from '../../lib/finance.js'

export function getPeriodTransactions(transactions, month) {
  return transactionsInMonth(transactions, month)
}

export function getPeriodSummary(transactions, month) {
  const statement = getIncomeStatementForTransactions(getPeriodTransactions(transactions, month))
  return { income: statement.income, expense: statement.expense }
}

function getIncomeStatementForTransactions(transactions) {
  const incomeAccounts = new Map()
  const expenseAccounts = new Map()

  for (const transaction of transactions) {
    if (transaction.status === 'reversed') continue

    for (const entry of transaction.journal_entries || transaction.journalEntries || []) {
      const account = entry.account
      if (!account?.code || !['income', 'expense'].includes(account.type)) continue

      const isIncome = account.type === 'income'
      const accounts = isIncome ? incomeAccounts : expenseAccounts
      const current = accounts.get(account.code) || {
        name: account.name || String(account.code),
        amount: 0,
      }
      const debit = Number(entry.debit) || 0
      const credit = Number(entry.credit) || 0
      current.amount += isIncome ? credit - debit : debit - credit
      accounts.set(account.code, current)
    }
  }

  const incomeRows = [...incomeAccounts.values()].filter((account) => Math.abs(account.amount) > 0.0001)
  const expenseRows = [...expenseAccounts.values()].filter((account) => Math.abs(account.amount) > 0.0001)

  return {
    incomeRows,
    expenseRows,
    income: incomeRows.reduce((sum, account) => sum + account.amount, 0),
    expense: expenseRows.reduce((sum, account) => sum + account.amount, 0),
  }
}

export function getIncomeStatement(transactions, fromDate, toDate) {
  const periodTransactions = transactions.filter((transaction) => {
    const date = transactionDate(transaction)
    return date >= fromDate && date <= toDate && transaction.status !== 'reversed'
  })

  return getIncomeStatementForTransactions(periodTransactions)
}

const CASH_ACCOUNT_CODES = new Set(['1101', '1201'])
const LONG_TERM_ASSET_CLASSIFICATIONS = new Set(['fixed_asset', 'non_current_asset', 'intangible_asset'])

function amountToCents(value) {
  return Math.round((Number(value) || 0) * 100)
}

function cashBalanceCents(transactions, throughDate = null) {
  return transactions.reduce((balance, transaction) => {
    if (transaction.status !== 'posted' || (throughDate && transactionDate(transaction) > throughDate)) return balance
    for (const entry of transaction.journal_entries || transaction.journalEntries || []) {
      if (!CASH_ACCOUNT_CODES.has(String(entry.account?.code))) continue
      balance += amountToCents(entry.debit) - amountToCents(entry.credit)
    }
    return balance
  }, 0)
}

function cashFlowActivity(account, transaction) {
  if (account?.type === 'equity') return 'financing'
  if (account?.type === 'liability') {
    return account.classification === 'non_current_liability' ? 'financing' : 'operating'
  }
  if (account?.type === 'asset') {
    return LONG_TERM_ASSET_CLASSIFICATIONS.has(account.classification) ? 'investing' : 'operating'
  }
  if (['income', 'expense'].includes(account?.type)) return 'operating'
  if (['opening', 'contribution', 'withdrawal'].includes(transaction.type)) return 'financing'
  return 'operating'
}

export function getCashFlowStatement(transactions, fromDate, toDate) {
  const definitions = [
    ['operating', 'Aktivitas operasi'],
    ['investing', 'Aktivitas investasi'],
    ['financing', 'Aktivitas pendanaan'],
  ]
  const sections = new Map(definitions.map(([key, label]) => [key, {
    key,
    label,
    rows: new Map(),
    inflowCents: 0,
    outflowCents: 0,
  }]))
  const periodTransactions = transactions.filter((transaction) => {
    const date = transactionDate(transaction)
    return transaction.status === 'posted' && date >= fromDate && date <= toDate
  })

  for (const transaction of periodTransactions) {
    const entries = transaction.journal_entries || transaction.journalEntries || []
    const cashEntries = entries.filter((entry) => CASH_ACCOUNT_CODES.has(String(entry.account?.code)))
    const nonCashEntries = entries.filter((entry) => !CASH_ACCOUNT_CODES.has(String(entry.account?.code)))
    const cashInCents = cashEntries.reduce((sum, entry) => sum + amountToCents(entry.debit) - amountToCents(entry.credit), 0)
    if (cashInCents === 0 || nonCashEntries.length === 0) continue

    const isInflow = cashInCents > 0
    const counterpartEntries = nonCashEntries.filter((entry) => {
      const debit = amountToCents(entry.debit)
      const credit = amountToCents(entry.credit)
      return isInflow ? credit > debit : debit > credit
    })
    let remainingCents = Math.abs(cashInCents)

    for (const entry of counterpartEntries) {
      if (remainingCents <= 0) break
      const debit = amountToCents(entry.debit)
      const credit = amountToCents(entry.credit)
      const entryCents = Math.min(remainingCents, Math.abs(credit - debit))
      const activity = sections.get(cashFlowActivity(entry.account, transaction))
      const name = transaction.category?.name || entry.account?.name || 'Arus kas lainnya'
      const row = activity.rows.get(name) || { name, inflowCents: 0, outflowCents: 0 }

      if (isInflow) {
        row.inflowCents += entryCents
        activity.inflowCents += entryCents
      } else {
        row.outflowCents += entryCents
        activity.outflowCents += entryCents
      }

      activity.rows.set(name, row)
      remainingCents -= entryCents
    }

    if (remainingCents > 0) {
      const activity = sections.get(cashFlowActivity(null, transaction))
      const name = transaction.category?.name || 'Arus kas lainnya'
      const row = activity.rows.get(name) || { name, inflowCents: 0, outflowCents: 0 }
      if (isInflow) {
        row.inflowCents += remainingCents
        activity.inflowCents += remainingCents
      } else {
        row.outflowCents += remainingCents
        activity.outflowCents += remainingCents
      }
      activity.rows.set(name, row)
    }
  }

  const activityRows = [...sections.values()].map((section) => ({
    key: section.key,
    label: section.label,
    rows: [...section.rows.values()].map((row) => ({
      name: row.name,
      inflow: row.inflowCents / 100,
      outflow: row.outflowCents / 100,
    })),
    inflow: section.inflowCents / 100,
    outflow: section.outflowCents / 100,
    net: (section.inflowCents - section.outflowCents) / 100,
  }))
  const openingCash = cashBalanceCents(transactions.filter((transaction) => transactionDate(transaction) < fromDate)) / 100
  const endingCash = cashBalanceCents(transactions, toDate) / 100
  const cashIn = activityRows.reduce((sum, section) => sum + section.inflow, 0)
  const cashOut = activityRows.reduce((sum, section) => sum + section.outflow, 0)

  return {
    periodTransactions,
    sections: activityRows,
    openingCash,
    endingCash,
    cashIn,
    cashOut,
    netChange: endingCash - openingCash,
  }
}

export function monthLabel(month) {
  if (!month) return 'Semua periode'
  const date = new Date(`${month}-01T12:00:00`)
  return Number.isNaN(date.getTime()) ? month : new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(date)
}

function accountPeriodChanges(transactions, fromDate, toDate, codePrefix) {
  const accounts = new Map()
  for (const transaction of transactions) {
    const date = transactionDate(transaction)
    if (date < fromDate || date > toDate || transaction.status !== 'posted') continue
    for (const entry of transaction.journal_entries || transaction.journalEntries || []) {
      const account = entry.account
      if (!account?.code || !String(account.code).startsWith(codePrefix)) continue
      const current = accounts.get(account.code) || { code: String(account.code), name: account.name || String(account.code), normalBalance: account.normal_balance, debit: 0, credit: 0 }
      current.debit += Number(entry.debit) || 0
      current.credit += Number(entry.credit) || 0
      accounts.set(account.code, current)
    }
  }
  return [...accounts.values()].map((account) => {
    const normalMovement = account.normalBalance === 'debit' ? account.debit - account.credit : account.credit - account.debit
    const contraEquity = codePrefix === '3' && account.code.startsWith('33')
    return { ...account, movement: contraEquity ? -normalMovement : normalMovement }
  })
}

export function getCapitalStatement(transactions, fromDate, toDate) {
  const priorTransactions = transactions.filter((transaction) => transactionDate(transaction) < fromDate)
  const openingAccounts = accountBalances(priorTransactions).filter((account) => account.code.startsWith('3'))
  const openingCapital = openingAccounts.reduce((total, account) => {
    const value = account.code.startsWith('33') ? -account.balance : account.balance
    return total + value
  }, 0)
  const equityChanges = accountPeriodChanges(transactions, fromDate, toDate, '3')
  const capitalMovement = equityChanges.reduce((total, account) => total + account.movement, 0)
  const period = transactions.filter((transaction) => {
    const date = transactionDate(transaction)
    return date >= fromDate && date <= toDate && transaction.status === 'posted'
  })
  const { income, expense } = getIncomeStatementForTransactions(period)
  const netProfit = income - expense
  const hasOpeningData = openingAccounts.some((account) => account.debit || account.credit)
  const hasOpeningTransactionInPeriod = period.some((transaction) => transaction.type === 'opening')
  const hasEquityChanges = equityChanges.some((account) => account.debit || account.credit)
  return {
    openingCapital,
    hasOpeningData,
    equityChanges,
    capitalMovement,
    netProfit,
    endingCapital: openingCapital + capitalMovement + netProfit,
    hasActivity: hasOpeningData || hasEquityChanges || period.length > 0,
    canCalculateEnding: hasOpeningData || hasOpeningTransactionInPeriod,
  }
}

function reportAccountValue(account) {
  const normalValue = account.balance
  const normalSide = account.normalBalance
  if (account.code.startsWith('1') && normalSide === 'credit') return -normalValue
  if ((account.code.startsWith('2') || account.code.startsWith('3')) && normalSide === 'debit') return -normalValue
  if (account.code.startsWith('33')) return -Math.abs(normalValue)
  return normalValue
}

export function getBalanceSheet(transactions, asOfDate) {
  const balances = accountBalances(transactions, asOfDate)
  const classify = (prefix) => balances
    .filter((account) => account.code.startsWith(prefix) && Math.abs(account.balance) > 0.0001)
    .map((account) => ({ ...account, reportBalance: reportAccountValue(account) }))
  const assets = classify('1')
  const liabilities = classify('2')
  const equity = classify('3')
  const retainedIncome = getIncomeStatementForTransactions(
    transactions.filter((transaction) => transactionDate(transaction) <= asOfDate),
  )
  const netIncome = retainedIncome.income - retainedIncome.expense
  const totalAssets = assets.reduce((sum, account) => sum + account.reportBalance, 0)
  const totalLiabilities = liabilities.reduce((sum, account) => sum + account.reportBalance, 0)
  const totalEquity = equity.reduce((sum, account) => sum + account.reportBalance, 0) + netIncome
  return { assets, liabilities, equity, netIncome, totalAssets, totalLiabilities, totalEquity, balanced: Math.abs(totalAssets - totalLiabilities - totalEquity) < 0.01 }
}
