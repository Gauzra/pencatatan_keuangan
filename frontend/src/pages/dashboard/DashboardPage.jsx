import { useState } from 'react'
import { getDashboardSummary } from '../../api.js'
import { formatDate, formatIDR, transactionSign, transactionTitle, transactionType } from '../../lib/finance.js'
import './DashboardPage.css'
import './DashboardPageData.css'

const EMPTY_TOTALS = { income: 0, expense: 0, cash_balance: 0, net_profit: 0 }

function DashboardPage({ summary, loading, error, onNavigate, onSummaryChange }) {
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [filterLoading, setFilterLoading] = useState(false)
  const [filterError, setFilterError] = useState('')

  const totals = summary?.totals || EMPTY_TOTALS
  const months = summary?.trend || []
  const categories = summary?.expense_categories || []
  const transactions = summary?.transactions || []
  const dataLoading = loading || filterLoading
  const maxBar = Math.max(1, ...months.flatMap((item) => [item.income, item.expense]))
  const largestCategory = Math.max(1, ...categories.map((item) => item.amount))

  async function applyDateRange(event) {
    event.preventDefault()
    setFilterError('')
    if (from && to && from > to) {
      setFilterError('Tanggal akhir harus sama atau sesudah tanggal mulai.')
      return
    }

    setFilterLoading(true)
    try {
      onSummaryChange(await getDashboardSummary({ from, to }))
    } catch (requestError) {
      setFilterError(requestError.message || 'Ringkasan dashboard gagal dimuat.')
    } finally {
      setFilterLoading(false)
    }
  }

  async function showAllDates() {
    setFrom('')
    setTo('')
    setFilterError('')
    setFilterLoading(true)
    try {
      onSummaryChange(await getDashboardSummary())
    } catch (requestError) {
      setFilterError(requestError.message || 'Ringkasan dashboard gagal dimuat.')
    } finally {
      setFilterLoading(false)
    }
  }

  return (
    <section className="dashboard-page">
      <header className="dashboard-heading">
        <div>
          <span className="dashboard-kicker">RINGKASAN KEUANGAN</span>
          <h1>Dashboard</h1>
          <p>Ringkasan jurnal dan transaksi sesuai rentang tanggal.</p>
        </div>
        <button className="dashboard-primary-action" onClick={() => onNavigate('/transaksi')}>+ Catat transaksi</button>
      </header>

      {error && <p className="dashboard-state dashboard-error" role="alert">{error}</p>}
      {filterError && <p className="dashboard-state dashboard-error" role="alert">{filterError}</p>}

      <form className="dashboard-date-filter" onSubmit={applyDateRange}>
        <label><span>Dari</span><input type="date" value={from} onChange={(event) => setFrom(event.target.value)} aria-label="Tanggal mulai" /></label>
        <label><span>Sampai</span><input type="date" value={to} onChange={(event) => setTo(event.target.value)} aria-label="Tanggal akhir" /></label>
        <button type="submit" disabled={filterLoading}>{filterLoading ? 'Memuat…' : 'Terapkan'}</button>
        <button type="button" className="dashboard-date-reset" onClick={showAllDates} disabled={filterLoading || (!from && !to)}>Semua tanggal</button>
      </form>

      <div className="dashboard-summary-grid">
        <article className="dashboard-metric-card income">
          <div className="dashboard-metric-top"><span className="dashboard-stat-icon income">↙</span><span className="dashboard-metric-caption">{summary?.period.label || 'Semua tanggal'}</span></div>
          <span className="dashboard-metric-label">Pemasukan</span>
          <strong>{dataLoading ? 'Memuat…' : formatIDR(totals.income)}</strong>
          <small>Pendapatan usaha dari jurnal</small>
        </article>
        <article className="dashboard-metric-card expense">
          <div className="dashboard-metric-top"><span className="dashboard-stat-icon expense">↗</span><span className="dashboard-metric-caption">{summary?.period.label || 'Semua tanggal'}</span></div>
          <span className="dashboard-metric-label">Pengeluaran</span>
          <strong>{dataLoading ? 'Memuat…' : formatIDR(totals.expense)}</strong>
          <small>Beban usaha dari jurnal</small>
        </article>
        <article className="dashboard-metric-card cash">
          <div className="dashboard-metric-top"><span className="dashboard-stat-icon cash">▣</span><span className="dashboard-metric-caption">{summary?.period.to ? `Saldo s.d. ${formatDate(summary.period.to)}` : 'Saldo semua tanggal'}</span></div>
          <span className="dashboard-metric-label">Saldo kas</span>
          <strong>{dataLoading ? 'Memuat…' : formatIDR(totals.cash_balance)}</strong>
          <small>Saldo kumulatif akun Kas dan Bank sampai tanggal akhir pilihan</small>
        </article>
        <article className={`dashboard-metric-card profit ${totals.net_profit < 0 ? 'negative' : ''}`}>
          <div className="dashboard-metric-top"><span className={`dashboard-stat-icon profit ${totals.net_profit < 0 ? 'negative' : ''}`}>{totals.net_profit < 0 ? '−' : '+'}</span><span className="dashboard-metric-caption">{summary?.period.label || 'Semua tanggal'}</span></div>
          <span className="dashboard-metric-label">Laba bersih</span>
          <strong>{dataLoading ? 'Memuat…' : formatIDR(totals.net_profit)}</strong>
          <small>Pemasukan dikurangi beban periode ini</small>
        </article>
      </div>

      <div className="dashboard-content-grid">
        <article className="dashboard-panel dashboard-cashflow">
          <div className="dashboard-panel-heading"><div><h2>Arus keuangan</h2><p>Pemasukan dan pengeluaran per bulan</p></div><span className="dashboard-period">{months.length} bulan</span></div>
          <div className="dashboard-chart-legend"><span><i className="legend-income"/>Pemasukan</span><span><i className="legend-expense"/>Pengeluaran</span></div>
          {months.some((item) => item.income || item.expense) ? <div className="dashboard-chart-scroll"><div className="dashboard-bars" style={{ minWidth: `${Math.max(100, months.length * 44)}px` }} aria-label="Grafik transaksi bulanan">
            <div className="dashboard-chart-grid"><i/><i/><i/><i/></div>
            {months.map((item) => <div className="dashboard-bar-month" key={item.key}>
              <div className="dashboard-bar-pair"><i className="bar-income" style={{ height: `${(item.income / maxBar) * 100}%` }}/><i className="bar-expense" style={{ height: `${(item.expense / maxBar) * 100}%` }}/></div>
              <span>{item.label}</span>
            </div>)}
          </div></div> : <div className="dashboard-empty-chart">{dataLoading ? 'Memuat ringkasan…' : 'Belum ada pemasukan atau pengeluaran dalam rentang ini.'}</div>}
        </article>

        <article className="dashboard-panel dashboard-category-panel">
          <div className="dashboard-panel-heading"><div><h2>Beban per kategori</h2><p>{summary?.period.label || 'Semua tanggal'}</p></div><button className="dashboard-link-button" onClick={() => onNavigate('/laporan/laba-rugi')}>Lihat laporan →</button></div>
          {categories.length ? <div className="dashboard-category-list">{categories.map((item, index) => <div className="dashboard-category-row" key={item.name}>
            <span className={`dashboard-category-dot tone-${index % 4}`}/>
            <div className="dashboard-category-copy"><div><strong>{item.name}</strong><span>{formatIDR(item.amount)}</span></div><div className="dashboard-progress"><i style={{ width: `${(item.amount / largestCategory) * 100}%` }}/></div></div>
          </div>)}</div> : <div className="dashboard-empty-category">{dataLoading ? 'Memuat ringkasan…' : 'Belum ada beban dalam rentang ini.'}</div>}
        </article>
      </div>

      <article className="dashboard-panel dashboard-recent-panel">
        <div className="dashboard-panel-heading"><div><h2>Transaksi dalam rentang</h2><p>{transactions.length} transaksi posted</p></div><button className="dashboard-link-button" onClick={() => onNavigate('/transaksi')}>Kelola transaksi →</button></div>
        {dataLoading ? <p className="dashboard-state">Memuat transaksi…</p> : transactions.length ? <div className="dashboard-recent-list">{transactions.map((item) => <div className="dashboard-recent-row" key={item.id}>
          <span className={`dashboard-tx-mark ${transactionType(item)}`}>{['expense', 'withdrawal'].includes(transactionType(item)) ? '↗' : '↙'}</span>
          <div className="dashboard-recent-copy"><strong>{transactionTitle(item)}</strong><span>{item.category?.name || 'Tanpa kategori'} · {formatDate(item.transaction_date)}</span></div>
          <strong className={`dashboard-amount ${transactionType(item)}`}>{transactionSign(item)} {formatIDR(item.amount)}</strong>
        </div>)}</div> : <p className="dashboard-state">Tidak ada transaksi dalam rentang tanggal ini.</p>}
      </article>
    </section>
  )
}

export default DashboardPage
