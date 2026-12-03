import { useMemo, useState } from 'react'
import { formatDate, formatIDR } from '../../../lib/finance.js'
import { getCashFlowStatement } from '../reportData.js'
import './ArusKasPage.css'
import './ArusKasPageData.css'
import './ArusKasDateFilter.css'

function currentMonthRange() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const lastDay = String(new Date(year, now.getMonth() + 1, 0).getDate()).padStart(2, '0')
  return { from: `${year}-${month}-01`, to: `${year}-${month}-${lastDay}` }
}

function ArusKasPage({ transactions, loading, error }) {
  const [initialRange] = useState(() => currentMonthRange())
  const [from, setFrom] = useState(initialRange.from)
  const [to, setTo] = useState(initialRange.to)
  const [appliedFrom, setAppliedFrom] = useState(initialRange.from)
  const [appliedTo, setAppliedTo] = useState(initialRange.to)
  const [filterError, setFilterError] = useState('')
  const report = useMemo(
    () => getCashFlowStatement(transactions, appliedFrom, appliedTo),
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
    <section className="ak-page">
      <header className="ak-heading">
        <div><span className="ak-kicker">LAPORAN KEUANGAN</span><h1>Arus Kas</h1><p>Kas masuk dan keluar berdasarkan aktivitas usaha.</p></div>
      </header>

      <form className="ak-date-filter" onSubmit={applyDateRange}>
        <span className="ak-calendar-icon" aria-hidden="true">▦</span>
        <label><span>Dari tanggal</span><input aria-label="Tanggal mulai" type="date" value={from} onChange={(event) => setFrom(event.target.value)} required /></label>
        <span className="ak-date-separator">s/d</span>
        <label><span>Sampai tanggal</span><input aria-label="Tanggal akhir" type="date" value={to} onChange={(event) => setTo(event.target.value)} required /></label>
        <button type="submit" disabled={loading}>Tampilkan</button>
      </form>

      {error && <p className="ak-state ak-error" role="alert">{error}</p>}
      {filterError && <p className="ak-state ak-error" role="alert">{filterError}</p>}

    

      <article className="ak-statement">
        <div className="ak-title"><div><h2>Laporan arus kas</h2><p>Metode langsung · {periodLabel}</p></div><span>DATA JURNAL</span></div>
        <div className="ak-table">
          <div className="ak-table-head"><span>KETERANGAN</span><span>JUMLAH</span></div>
          <div className="ak-row ak-opening"><strong>Kas dan setara kas awal periode</strong><strong>{formatIDR(report.openingCash)}</strong></div>

          {report.sections.map((section) => <section className="ak-group" key={section.key}>
            <h3>Arus kas dari {section.label.toLowerCase()}</h3>
            {section.rows.map((row) => <div key={`${section.key}-${row.name}`}>
              {row.inflow > 0 && <div className="ak-row ak-detail"><span>{row.name}</span><span>{formatIDR(row.inflow)}</span></div>}
              {row.outflow > 0 && <div className="ak-row ak-detail"><span>{row.name}</span><span className="ak-minus">− {formatIDR(row.outflow)}</span></div>}
            </div>)}
            {!section.rows.length && <div className="ak-row ak-detail"><span>Tidak ada arus kas</span><span>—</span></div>}
            <div className="ak-row ak-subtotal"><strong>Arus kas bersih {section.label.toLowerCase()}</strong><strong className={section.net < 0 ? 'ak-minus' : ''}>{formatIDR(section.net)}</strong></div>
          </section>)}

          <div className="ak-row ak-closing"><strong>Kenaikan / (penurunan) bersih kas</strong><strong className={report.netChange < 0 ? 'ak-minus' : ''}>{formatIDR(report.netChange)}</strong></div>
          <div className="ak-row ak-ending"><strong>Kas dan setara kas akhir periode</strong><strong>{formatIDR(report.endingCash)}</strong></div>
        </div>
        <footer>Kas dihitung dari akun Kas (1101) dan Bank (1201). Setoran modal, pinjaman jangka panjang, dan Prive disajikan sebagai aktivitas pendanaan, bukan pendapatan atau beban.</footer>
      </article>
    </section>
  )
}

export default ArusKasPage
