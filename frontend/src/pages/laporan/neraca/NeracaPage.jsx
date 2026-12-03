import { useMemo, useState } from 'react'
import { formatDate, formatIDR } from '../../../lib/finance.js'
import { getBalanceSheet } from '../reportData.js'
import './NeracaPage.css'
import './NeracaPageData.css'

function monthEndDate() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const lastDay = String(new Date(year, now.getMonth() + 1, 0).getDate()).padStart(2, '0')
  return `${year}-${month}-${lastDay}`
}

function AccountRows({ accounts, emptyMessage }) {
  if (!accounts.length) return <p className="nr-muted">{emptyMessage}</p>

  return accounts.map((account) => (
    <div className="nr-line" key={account.code}>
      <span>{account.name}</span>
      <span>{formatIDR(account.reportBalance)}</span>
    </div>
  ))
}

function NeracaPage({ transactions, loading, error }) {
  const [asOfDate, setAsOfDate] = useState(monthEndDate)
  const report = useMemo(() => getBalanceSheet(transactions, asOfDate), [transactions, asOfDate])
  const hasJournalData = transactions.some((transaction) => transaction.status !== 'reversed'
    && String(transaction.transaction_date || '').slice(0, 10) <= asOfDate
    && (transaction.journal_entries || transaction.journalEntries || []).length)
  const totalLiabilitiesAndEquity = report.totalLiabilities + report.totalEquity

  return (
    <section className="nr-page">
      <header className="nr-heading">
        <div>
          <span className="nr-kicker">LAPORAN KEUANGAN</span>
          <h1>Neraca</h1>
          <p>Posisi aset, kewajiban, dan modal pada tanggal laporan.</p>
        </div>
        <label className="nr-date-filter">Tanggal laporan
          <input type="date" value={asOfDate} onChange={(event) => setAsOfDate(event.target.value)} />
        </label>
      </header>

      {error && <p className="nr-state nr-error" role="alert">{error}</p>}
      {loading && <p className="nr-empty">Memuat saldo akun…</p>}
      {!loading && !hasJournalData && <p className="nr-empty">Belum ada jurnal transaksi sampai {formatDate(asOfDate)}.</p>}

      {!loading && hasJournalData && (
        <article className="nr-statement">
          <div className="nr-statement-title">
            <div><h2>Posisi keuangan</h2><p>Per {formatDate(asOfDate)}</p></div>
            <span className={`nr-balance-status ${report.balanced ? 'is-balanced' : 'is-unbalanced'}`}>
              {report.balanced ? 'Balance' : 'Belum balance'}
            </span>
          </div>

          <div className="nr-list-head"><span>KETERANGAN</span><span>JUMLAH</span></div>
          <section className="nr-list-section">
            <h3>Aset</h3>
            <AccountRows accounts={report.assets} emptyMessage="Belum ada saldo aset tercatat." />
            <div className="nr-list-total"><strong>Total aset</strong><strong>{formatIDR(report.totalAssets)}</strong></div>
          </section>

          <section className="nr-list-section">
            <h3>Kewajiban</h3>
            <AccountRows accounts={report.liabilities} emptyMessage="Belum ada saldo kewajiban tercatat." />
            <div className="nr-list-total"><strong>Total kewajiban</strong><strong>{formatIDR(report.totalLiabilities)}</strong></div>
          </section>

          <section className="nr-list-section">
            <h3>Modal</h3>
            <AccountRows accounts={report.equity} emptyMessage="Belum ada saldo modal tercatat." />
            <div className="nr-line nr-income-line"><span>Laba / (rugi) berjalan</span><span>{formatIDR(report.netIncome)}</span></div>
            <div className="nr-list-total"><strong>Total modal</strong><strong>{formatIDR(report.totalEquity)}</strong></div>
          </section>

          <div className="nr-list-grand-total">
            <strong>Total kewajiban dan modal</strong>
            <strong>{formatIDR(totalLiabilitiesAndEquity)}</strong>
          </div>
          <footer className={`nr-balance-note ${report.balanced ? 'is-balanced' : 'is-unbalanced'}`}>
            {report.balanced
              ? 'Balance: total aset sama dengan total kewajiban dan modal.'
              : `Belum balance: selisih ${formatIDR(Math.abs(report.totalAssets - totalLiabilitiesAndEquity))}.`}
          </footer>
        </article>
      )}

      <p className="nr-note">Saldo dihitung dari jurnal sampai tanggal laporan. Laba berjalan termasuk dalam total modal.</p>
    </section>
  )
}

export default NeracaPage
