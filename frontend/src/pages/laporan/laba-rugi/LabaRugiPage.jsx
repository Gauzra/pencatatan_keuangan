import { useMemo, useState } from 'react'
import { formatDate, formatIDR } from '../../../lib/finance.js'
import { getIncomeStatement } from '../reportData.js'
import './LabaRugiPage.css'
import './LabaRugiPageData.css'
import './LabaRugiFilter.css'

function currentMonthRange() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const lastDay = String(new Date(year, now.getMonth() + 1, 0).getDate()).padStart(2, '0')
  return { from: `${year}-${month}-01`, to: `${year}-${month}-${lastDay}` }
}

function LabaRugiPage({ transactions, loading, error }) {
  const [initialRange] = useState(() => currentMonthRange())
  const [from, setFrom] = useState(initialRange.from)
  const [to, setTo] = useState(initialRange.to)
  const [appliedFrom, setAppliedFrom] = useState(initialRange.from)
  const [appliedTo, setAppliedTo] = useState(initialRange.to)
  const [filterError, setFilterError] = useState('')
  const statement = useMemo(
    () => getIncomeStatement(transactions, appliedFrom, appliedTo),
    [transactions, appliedFrom, appliedTo],
  )
  const { incomeRows, expenseRows, income, expense } = statement
  const net = income - expense

  function applyDateRange(event) {
    event.preventDefault()
    setFilterError('')
    if (from > to) {
      setFilterError('Tanggal akhir harus sama atau sesudah tanggal mulai.')
      return
    }
    setAppliedFrom(from)
    setAppliedTo(to)
  }

  const periodLabel = `${formatDate(appliedFrom)} – ${formatDate(appliedTo)}`

  return (
    <section className="lr-page">
      <header className="lr-heading">
        <div>
          <span className="lr-kicker">LAPORAN KEUANGAN</span>
          <h1>Laba Rugi</h1>
          <p>Ringkasan akun pendapatan dan beban dari jurnal.</p>
        </div>
      </header>

      <form className="lr-date-filter" onSubmit={applyDateRange}>
        <span className="lr-calendar-icon" aria-hidden="true">▦</span>
        <label><span>Dari tanggal</span><input aria-label="Tanggal mulai" type="date" value={from} onChange={(event) => setFrom(event.target.value)} required /></label>
        <span className="lr-date-separator">s/d</span>
        <label><span>Sampai tanggal</span><input aria-label="Tanggal akhir" type="date" value={to} onChange={(event) => setTo(event.target.value)} required /></label>
        <button type="submit" disabled={loading}>Tampilkan</button>
      </form>

      {error && <p className="lr-state lr-error" role="alert">{error}</p>}
      {filterError && <p className="lr-state lr-error" role="alert">{filterError}</p>}

      <article className="lr-statement">
        <div className="lr-statement-title">
          <div><h2>Rincian laba rugi</h2><p>Periode {periodLabel}</p></div>
          <span>DATA JURNAL</span>
        </div>
        <table>
          <thead><tr><th>KETERANGAN</th><th>JUMLAH</th></tr></thead>
          <tbody>
            {incomeRows.length > 0 && <>
              <tr className="lr-strong"><td>Pemasukan</td><td>{formatIDR(income)}</td></tr>
              {incomeRows.map((row) => <tr key={`income-${row.name}`}><td className="lr-indent">{row.name}</td><td>{formatIDR(row.amount)}</td></tr>)}
            </>}
            {expenseRows.length > 0 && <>
              <tr className="lr-strong"><td>Pengeluaran</td><td className="lr-negative">− {formatIDR(expense)}</td></tr>
              {expenseRows.map((row) => <tr key={`expense-${row.name}`}><td className="lr-indent">{row.name}</td><td className="lr-negative">{formatIDR(row.amount)}</td></tr>)}
            </>}
            {!incomeRows.length && !expenseRows.length && <tr><td colSpan="2" className="lr-no-rows">{loading ? 'Memuat transaksi…' : 'Tidak ada transaksi pendapatan atau beban pada rentang ini.'}</td></tr>}
            <tr className="lr-net"><td>Laba / (rugi) bersih periode ini</td><td>{formatIDR(net)}</td></tr>
          </tbody>
        </table>
        <footer>Perhitungan dari jurnal: pendapatan dikreditkan dan beban didebitkan. Prive tidak termasuk beban usaha.</footer>
      </article>
    </section>
  )
}

export default LabaRugiPage
