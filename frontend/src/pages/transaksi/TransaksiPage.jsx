import { useMemo, useState } from 'react'
import { createTransaction, deleteAllTransactions, deleteTransaction, updateTransaction } from '../../api.js'
import { currentMonth, formatDate, formatIDR, transactionCategory, transactionDate, transactionTitle, transactionType, transactionTypeLabel } from '../../lib/finance.js'
import './TransaksiPage.css'
import './TransaksiForm.css'
import './TransaksiJournal.css'

const categoryGroups = [
  { type: 'income', label: 'Pemasukan' },
  { type: 'expense', label: 'Pengeluaran' },
  { type: 'opening', label: 'Modal awal' },
  { type: 'contribution', label: 'Setoran modal' },
  { type: 'withdrawal', label: 'Prive' },
]

function localDateValue() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

function emptyForm() {
  return { categoryId: '', amount: '', description: '', date: localDateValue() }
}

function formatRupiahInput(value) {
  const digits = String(value ?? '').replace(/\D/g, '')
  return digits ? new Intl.NumberFormat('id-ID').format(Number(digits)) : ''
}

function entriesFor(transaction) {
  return transaction.journal_entries || transaction.journalEntries || []
}

function JournalSide({ entries, side }) {
  const lines = entries.filter((entry) => Number(entry[side]) > 0)
  if (!lines.length) return <span className="journal-empty">—</span>
  return <div className="journal-lines">{lines.map((entry) => <div className="journal-line" key={entry.id || `${entry.account?.code}-${side}`}><span><strong>{entry.account?.name || `Akun ${entry.account?.code || ''}`}</strong><small>{entry.account?.code || 'Kode akun'}</small></span><b>{formatIDR(entry[side])}</b></div>)}</div>
}

function TransaksiPage({ categories, transactions, loading, error, onCreated }) {
  const [query, setQuery] = useState('')
  const [kind, setKind] = useState('semua')
  const [month, setMonth] = useState(currentMonth())
  const [editingId, setEditingId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [formError, setFormError] = useState('')
  const [actionError, setActionError] = useState('')
  const [notice, setNotice] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [editingTransaction, setEditingTransaction] = useState(null)
  const [form, setForm] = useState(emptyForm)

  const visibleTransactions = useMemo(() => transactions.filter((item) => {
    const matchesQuery = `${transactionTitle(item)} ${transactionCategory(item)}`.toLowerCase().includes(query.toLowerCase())
    const matchesType = kind === 'semua' || transactionType(item) === kind
    const matchesMonth = !month || transactionDate(item).startsWith(month)
    return item.status !== 'reversed' && matchesQuery && matchesType && matchesMonth
  }), [transactions, query, kind, month])

  function openCreateForm() {
    setEditingId(null)
    setEditingTransaction(null)
    setForm(emptyForm())
    setFormError('')
  }

  function openEditForm(transaction) {
    setEditingId(transaction.id)
    setEditingTransaction(transaction)
    setForm({
      categoryId: String(transaction.category_id ?? transaction.category?.id ?? ''),
      amount: formatRupiahInput(transaction.amount),
      description: transaction.description || '',
      date: transactionDate(transaction) || localDateValue(),
    })
    setFormError('')
    document.querySelector('.transaction-input-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  async function saveTransaction(event) {
    event.preventDefault()
    setFormError('')
    if (!form.categoryId) {
      setFormError('Pilih kategori transaksi terlebih dahulu.')
      return
    }
    setSaving(true)
    const values = {
      category_id: Number(form.categoryId),
      amount: Number(form.amount.replace(/\D/g, '')),
      description: form.description.trim() || null,
      transaction_date: form.date,
    }
    if (editingId && editingTransaction?.payment_method) {
      values.payment_method = editingTransaction.payment_method
    }
    try {
      if (editingId) {
        await updateTransaction(editingId, values)
      } else {
        await createTransaction(values)
      }
      setEditingId(null)
      setEditingTransaction(null)
      setForm(emptyForm())
      setMonth(form.date.slice(0, 7))
      setNotice(editingId ? 'Transaksi berhasil diperbarui.' : 'Transaksi berhasil disimpan.')
      onCreated()
      window.setTimeout(() => setNotice(''), 3000)
    } catch (requestError) {
      setFormError(requestError.message === 'Failed to fetch'
        ? 'Tidak dapat terhubung ke server. Coba lagi setelah koneksi pulih.'
        : requestError.message)
    } finally {
      setSaving(false)
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    setActionError('')
    try {
      if (deleteTarget === 'all') {
        await deleteAllTransactions()
        setNotice('Semua transaksi berhasil dihapus.')
      } else {
        await deleteTransaction(deleteTarget.id)
        setNotice('Transaksi berhasil dihapus.')
      }
      setDeleteTarget(null)
      onCreated()
      window.setTimeout(() => setNotice(''), 3000)
    } catch (requestError) {
      setActionError(requestError.message === 'Failed to fetch'
        ? 'Tidak dapat terhubung ke server. Coba lagi setelah koneksi pulih.'
        : requestError.message)
      setDeleteTarget(null)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <section className="transactions-page">
      <header className="transactions-heading">
        <div><span className="transactions-kicker">CATATAN KEUANGAN</span><h1>Pencatatan Transaksi</h1><p>Debit dan kredit ditampilkan sesuai jurnal yang tersimpan.</p></div>
      </header>

      {error && <p className="transactions-error" role="alert">{error}</p>}
      {actionError && <p className="transactions-error" role="alert">{actionError}</p>}


      <article className="transaction-input-card">
        <div className="transactions-card-heading"><div><h2>{editingId ? 'Edit transaksi' : 'Input transaksi'}</h2><p>Catat transaksi baru ke jurnal keuangan.</p></div>{editingId && <button type="button" className="transaction-cancel-edit" onClick={openCreateForm}>Batal edit</button>}</div>
        <form className="transaction-inline-form" onSubmit={saveTransaction}>
          {formError && <p className="transaction-form-error" role="alert">{formError}</p>}
          {categories.length===0 && <p className="transaction-form-error">Kategori belum tersedia di akun ini.</p>}
          <label className="transaction-form-label">Kategori<select required value={form.categoryId} onChange={(event) => setForm((current) => ({...current,categoryId:event.target.value}))}><option value="">Pilih kategori</option>{categoryGroups.map((group) => { const options=categories.filter((category)=>category.type===group.type); return options.length>0&&<optgroup key={group.type} label={group.label}>{options.map((category)=><option key={category.id} value={category.id}>{category.name}</option>)}</optgroup> })}</select></label>
          <label className="transaction-form-label">Nominal transaksi<div className="transaction-rupiah-input"><span>Rp</span><input required type="text" inputMode="numeric" placeholder="0" value={form.amount} onChange={(event) => setForm((current) => ({...current,amount:formatRupiahInput(event.target.value)}))}/></div></label>
          <label className="transaction-form-label">Keterangan<input maxLength="5000" placeholder="Contoh: belanja kebutuhan rumah" value={form.description} onChange={(event) => setForm((current) => ({...current,description:event.target.value}))}/></label>
          <label className="transaction-form-label">Tanggal<input required type="date" value={form.date} onChange={(event) => setForm((current) => ({...current,date:event.target.value}))}/></label>
          <button className="transaction-form-submit" type="submit" disabled={saving||categories.length===0}>{saving?'Menyimpan…':editingId?'Simpan perubahan':'Simpan transaksi'}</button>
        </form>
      </article>

      <article className="transactions-card">
        <div className="transactions-card-heading"><div><h2>Daftar transaksi</h2><p>Nilai di kolom debit/kredit bersumber langsung dari jurnal.</p></div><button type="button" className="transactions-delete-all" disabled={loading || transactions.length===0} onClick={()=>{setActionError('');setDeleteTarget('all')}}>Hapus semua</button></div>
        <div className="transactions-filters">
          <label className="transactions-search"><span>⌕</span><input aria-label="Cari transaksi" placeholder="Cari transaksi atau kategori" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
          <select aria-label="Filter jenis transaksi" value={kind} onChange={(event) => setKind(event.target.value)}><option value="semua">Semua jenis</option>{categoryGroups.map((group) => <option key={group.type} value={group.type}>{group.label}</option>)}</select>
          <label className="transactions-month-label">Periode<input aria-label="Filter bulan" type="month" value={month} onChange={(event) => setMonth(event.target.value)} /></label>
          <button type="button" className="transactions-reset" onClick={() => setMonth('')}>Semua</button>
        </div>

        <div className="transactions-table-wrap">
          <table className="transactions-table journal-transactions-table">
            <thead><tr><th>TANGGAL</th><th>TRANSAKSI</th><th>KATEGORI</th><th className="journal-heading-debit">DEBIT</th><th className="journal-heading-credit">KREDIT</th><th className="journal-action-heading">AKSI</th></tr></thead>
            <tbody>
              {visibleTransactions.map((item) => {
                const entries = entriesFor(item)
                const type = transactionType(item)
                return <tr key={item.id}>
                  <td>{formatDate(transactionDate(item))}</td>
                  <td><div className="tx-title-cell"><span className={`tx-type-icon ${type}`}>{type==='expense'||type==='withdrawal'?'↗':'↙'}</span><span className="journal-transaction-copy"><strong>{transactionTitle(item)}</strong><small>{transactionTypeLabel(item)}</small></span></div></td>
                  <td>{transactionCategory(item)}</td>
                  <td className="journal-amount-cell"><JournalSide entries={entries} side="debit" /></td>
                  <td className="journal-amount-cell"><JournalSide entries={entries} side="credit" /></td>
                  <td><div className="journal-row-actions"><button type="button" onClick={()=>openEditForm(item)} aria-label={`Edit ${transactionTitle(item)}`}>Edit</button><button type="button" className="journal-delete-action" onClick={()=>{setActionError('');setDeleteTarget(item)}} aria-label={`Hapus ${transactionTitle(item)}`}>Hapus</button></div></td>
                </tr>
              })}
            </tbody>
          </table>
          {!loading && visibleTransactions.length===0 && <div className="transactions-empty">Belum ada transaksi yang cocok dengan filter ini.</div>}
          {loading && <div className="transactions-empty">Memuat transaksi dari server…</div>}
        </div>
        <div className="transactions-card-footer"><span>Menampilkan {visibleTransactions.length} transaksi</span><span>{month || 'Semua periode'} · jurnal debit/kredit</span></div>
      </article>

      {notice && <div className="transactions-notice" role="status">{notice}</div>}

      {deleteTarget && <div className="transaction-delete-backdrop" onMouseDown={(event)=>{if(event.target===event.currentTarget&&!deleting)setDeleteTarget(null)}}><section className="transaction-delete-dialog" role="alertdialog" aria-modal="true" aria-labelledby="transaction-delete-title"><span className="transaction-delete-icon">!</span><h2 id="transaction-delete-title">{deleteTarget==='all'?'Hapus semua transaksi?':'Hapus transaksi ini?'}</h2><p>{deleteTarget==='all'?'Aksi ini akan menghapus semua transaksi akun, termasuk yang tidak terlihat karena filter. Tindakan ini tidak dapat dibatalkan.':`“${transactionTitle(deleteTarget)}” akan dihapus dari catatan.`}</p>{actionError&&<p className="transaction-form-error" role="alert">{actionError}</p>}<div className="transaction-delete-actions"><button type="button" disabled={deleting} onClick={()=>setDeleteTarget(null)}>Batal</button><button type="button" className="transaction-delete-confirm" disabled={deleting} onClick={confirmDelete}>{deleting?'Menghapus…':'Ya, hapus'}</button></div></section></div>}
    </section>
  )
}

export default TransaksiPage
