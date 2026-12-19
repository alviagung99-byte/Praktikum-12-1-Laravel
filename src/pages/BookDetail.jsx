import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { apiRequest, dataOf } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { BOOK_FIELDS } from '../config/bookFields'
import Cover from '../components/Cover'
import ErrorMessage from '../components/ErrorMessage'

export default function BookDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [book, setBook] = useState(null)
  const [loadError, setLoadError] = useState(null)
  const [actionError, setActionError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let off = false
    apiRequest(`/books/${id}`)
      .then((r) => { if (!off) setBook(dataOf(r)) })
      .catch((e) => { if (!off) setLoadError(e) })
    return () => { off = true }
  }, [id])

  async function borrow() {
    setBusy(true); setActionError(null); setSuccess(null)
    try {
      await apiRequest('/loans', { method: 'POST', body: { book_id: Number(id) } })
      setSuccess('Buku berhasil dipinjam.')
    } catch (e) { setActionError(e) } finally { setBusy(false) }
  }

  async function remove() {
    if (!window.confirm(`Hapus buku "${book.title}"?`)) return
    setActionError(null)
    try {
      await apiRequest(`/books/${id}`, { method: 'DELETE' })
      navigate('/')
    } catch (e) { setActionError(e) }
  }

  if (loadError) return (
    <>
      <ErrorMessage error={loadError} />
      <Link to="/" className="text-brand underline">Kembali ke daftar buku</Link>
    </>
  )
  if (!book) return <p className="text-muted">Memuat buku…</p>

  return (
    <div>
      <Link to="/" className="text-sm text-brand underline">← Semua buku</Link>
      <div className="mt-4 grid gap-8 md:grid-cols-[240px_1fr]">
        <Cover book={book} />
        <div>
          <h1 className="text-4xl font-bold leading-tight">{book.title}</h1>
          <dl className="mt-5 divide-y divide-line border-y border-line">
            {BOOK_FIELDS.filter((f) => f.name !== 'title' && book[f.name]).map((f) => (
              <div key={f.name} className="grid grid-cols-[130px_1fr] gap-3 py-2 text-sm">
                <dt className="text-muted">{f.label}</dt>
                <dd>{book[f.name]}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-6">
            <ErrorMessage error={actionError} />
            {success && <p role="status" className="mb-4 rounded-md border border-brand/40 bg-brand/5 px-4 py-3 text-sm text-brand">{success} <Link to="/loans" className="underline">Lihat peminjaman saya</Link></p>}
            {user ? (
              <div className="flex flex-wrap gap-2">
                <button className="btn-primary" onClick={borrow} disabled={busy}>{busy ? 'Memproses…' : 'Pinjam buku'}</button>
                <Link to={`/books/${id}/edit`} className="btn-outline">Ubah</Link>
                <button className="btn-danger" onClick={remove}>Hapus</button>
              </div>
            ) : (
              <p className="text-sm text-muted"><Link to="/login" className="text-brand underline">Masuk</Link> untuk meminjam atau mengelola buku.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
