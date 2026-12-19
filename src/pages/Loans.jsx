import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiRequest, listOf, dataOf } from '../api/client'
import ErrorMessage from '../components/ErrorMessage'

const RETURNED = 'Dikembalikan'
const dateOf = (l) => {
  const d = l.borrowed_at || l.loan_date || l.created_at
  return d ? new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '-'
}

export default function Loans() {
  const [loans, setLoans] = useState([])
  const [status, setStatus] = useState({ loading: true, error: null })
  const [actionError, setActionError] = useState(null)
  const [busyId, setBusyId] = useState(null)

  useEffect(() => {
    apiRequest('/loans')
      .then((r) => setLoans(listOf(r)))
      .then(() => setStatus({ loading: false, error: null }))
      .catch((e) => setStatus({ loading: false, error: e }))
  }, [])

  async function markReturned(loan) {
    setBusyId(loan.id); setActionError(null)
    try {
      const r = await apiRequest(`/loans/${loan.id}`, { method: 'PATCH', body: { status: RETURNED } })
      const updated = dataOf(r)
      setLoans((ls) => ls.map((l) => (l.id === loan.id ? { ...l, ...(updated?.id ? updated : { status: RETURNED }) } : l)))
    } catch (e) { setActionError(e) } finally { setBusyId(null) }
  }

  async function remove(loan) {
    if (!window.confirm('Hapus peminjaman ini?')) return
    setBusyId(loan.id); setActionError(null)
    try {
      await apiRequest(`/loans/${loan.id}`, { method: 'DELETE' })
      setLoans((ls) => ls.filter((l) => l.id !== loan.id))
    } catch (e) { setActionError(e) } finally { setBusyId(null) }
  }

  return (
    <>
      <h1 className="mb-6 text-3xl font-bold">Peminjaman saya</h1>
      <ErrorMessage error={status.error} />
      <ErrorMessage error={actionError} />
      {status.loading && <p className="text-muted">Memuat peminjaman…</p>}
      {!status.loading && !status.error && loans.length === 0 && (
        <p className="text-muted">Anda belum meminjam buku. <Link to="/" className="text-brand underline">Lihat koleksi buku</Link></p>
      )}
      <ul className="space-y-3">
        {loans.map((l) => {
          const returned = l.status === RETURNED
          return (
            <li key={l.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-card px-4 py-3">
              <div>
                <Link to={`/books/${l.book_id ?? l.book?.id}`} className="font-serif text-lg font-bold hover:underline">
                  {l.book?.title ?? `Buku #${l.book_id}`}
                </Link>
                <p className="text-sm text-muted">Dipinjam {dateOf(l)}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${returned ? 'bg-brand/10 text-brand' : 'bg-amber/15 text-amber'}`}>
                  {l.status}
                </span>
                {!returned && (
                  <button className="btn-outline !py-1" disabled={busyId === l.id} onClick={() => markReturned(l)}>Tandai dikembalikan</button>
                )}
                <button className="btn-danger !py-1" disabled={busyId === l.id} onClick={() => remove(l)}>Hapus</button>
              </div>
            </li>
          )
        })}
      </ul>
    </>
  )
}
