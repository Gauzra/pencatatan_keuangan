import { useMemo, useState } from 'react'
import { formatDate, formatIDR } from '../../../lib/finance.js'
import { getCapitalStatement } from '../reportData.js'
import './PerubahanModalPage.css'
import './PerubahanModalPageData.css'
import './PerubahanModalDateFilter.css'

function currentMonthRange() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const lastDay = String(new Date(year, now.getMonth() + 1, 0).getDate()).padStart(2, '0')
  return { from: `${year}-${month}-01`, to: `${year}-${month}-${lastDay}` }
}

function PerubahanModalPage({ transactions, loading, error }) {
  const [initialRange] = useState(() => currentMonthRange())
  const [from, setFrom] = useState(initialRange.from)
  const [to, setTo] = useState(initialRange.to)
  const [appliedFrom, setAppliedFrom] = useState(initialRange.from)
  const [appliedTo, setAppliedTo] = useState(initialRange.to)
  const [filterError, setFilterError] = useState('')
  const report = useMemo(
    () => getCapitalStatement(transactions, appliedFrom, appliedTo),
    [transactions, appliedFrom, appliedTo],
  )
  const periodLabel = `${formatDate(appliedFrom)} – ${formatDate(appliedTo)}`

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

  return (
    <section className="pm-page">
      <header className="pm-heading">
        <div><span className="pm-kicker">LAPORAN KEUANGAN</span><h1>Perubahan Modal</h1><p>Perubahan ekuitas berdasarkan saldo dan jurnal periode.</p></div>
      </header>

      <form className="pm-date-filter" onSubmit={applyDateRange}>
        <span className="pm-calendar-icon" aria-hidden="true">▦</span>
        <label><span>Dari tanggal</span><input aria-label="Tanggal mulai" type="date" value={from} onChange={(event) => setFrom(event.target.value)} required /></label>
        <span className="pm-date-separator">s/d</span>
        <label><span>Sampai tanggal</span><input aria-label="Tanggal akhir" type="date" value={to} onChange={(event) => setTo(event.target.value)} required /></label>
        <button type="submit" disabled={loading}>Tampilkan</button>
      </form>

      {error && <p className="pm-state pm-error" role="alert">{error}</p>}
      {filterError && <p className="pm-state pm-error" role="alert">{filterError}</p>}

      <article className="pm-statement">
        <div className="pm-title"><div><h2>Rincian perubahan modal</h2><p>Periode {periodLabel}</p></div><span>DATA JURNAL</span></div>
        <table>
          <thead><tr><th>PERUBAHAN</th><th>JUMLAH</th><th>SALDO</th></tr></thead>
          <tbody>
            {report.hasOpeningData && <tr className="pm-opening"><td>Modal awal periode</td><td>—</td><td>{formatIDR(report.openingCapital)}</td></tr>}
            {report.equityChanges.map((item) => <tr key={item.code}>
              <td>{item.name}</td>
              <td className={item.movement < 0 ? 'pm-negative' : 'pm-positive'}>{item.movement < 0 ? '− ' : '+ '}{formatIDR(Math.abs(item.movement))}</td>
              <td>—</td>
            </tr>)}
            {report.hasActivity && <tr>
              <td>Laba / (rugi) bersih</td>
              <td className={report.netProfit < 0 ? 'pm-negative' : 'pm-positive'}>{report.netProfit < 0 ? '− ' : '+ '}{formatIDR(Math.abs(report.netProfit))}</td>
              <td>—</td>
            </tr>}
            {!report.hasActivity && <tr><td colSpan="3" className="pm-no-rows">{loading ? 'Memuat jurnal…' : 'Tidak ada perubahan modal pada rentang ini.'}</td></tr>}
            <tr className="pm-ending-row">
              <td>Modal akhir periode</td>
              <td>{report.canCalculateEnding ? formatIDR(report.capitalMovement + report.netProfit) : '—'}</td>
              <td>{report.canCalculateEnding ? formatIDR(report.endingCapital) : 'Belum tercatat'}</td>
            </tr>
          </tbody>
        </table>
        <footer>Modal akhir dihitung dari saldo ekuitas sebelum tanggal mulai, perubahan modal dalam rentang, dan laba/rugi periode.</footer>
      </article>
    </section>
  )
}

export default PerubahanModalPage
