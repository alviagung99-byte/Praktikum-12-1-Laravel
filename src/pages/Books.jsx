import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiRequest, listOf } from '../api/client'
import { useAuth } from '../context/AuthContext'
import Cover from '../components/Cover'
import ErrorMessage from '../components/ErrorMessage'

export default function Books() {
  const { user } = useAuth()
  const [books, setBooks] = useState([])
  const [meta, setMeta] = useState(null)
  const [page, setPage] = useState(1)
  const [q, setQ] = useState('')
  const [status, setStatus] = useState({ loading: true, error: null })
  const [notice, setNotice] = useState(null)

  useEffect(() => {
    let off = false
    setStatus({ loading: true, error: null })
    apiRequest(`/books?page=${page}`)
      .then((r) => { if (off) return; setBooks(listOf(r)); setMeta(r?.meta ?? null); setStatus({ loading: false, error: null }) })
      .catch((e) => { if (!off) setStatus({ loading: false, error: e }) })
    return () => { off = true }
  }, [page])

  async function remove(book) {
    if (!window.confirm(`Hapus buku "${book.title}"?`)) return
    setNotice(null)
    try {
      await apiRequest(`/books/${book.id}`, { method: 'DELETE' })
      setBooks((b) => b.filter((x) => x.id !== book.id))
    } catch (e) { setNotice(e) }
  }

  const shown = books.filter((b) => `${b.title} ${b.author ?? ''}`.toLowerCase().includes(q.toLowerCase()))

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Koleksi buku</h1>
        <div className="flex gap-2">
          <input className="input !w-56" placeholder="Cari judul atau penulis" value={q} onChange={(e) => setQ(e.target.value)} />
          {user && <Link to="/books/new" className="btn-primary">Tambah buku</Link>}
        </div>
      </div>

      <ErrorMessage error={status.error} />
      <ErrorMessage error={notice} />
      {status.loading && <p className="text-muted">Memuat buku…</p>}
      {!status.loading && !status.error && shown.length === 0 && (
        <p className="text-muted">{q ? 'Tidak ada buku yang cocok dengan pencarian.' : 'Belum ada buku.'}</p>
      )}

      <ul className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4">
        {shown.map((b) => (
          <li key={b.id} className="rounded-lg border border-line bg-card p-3">
            <Link to={`/books/${b.id}`} className="block">
              <Cover book={b} />
              <h2 className="mt-3 text-lg font-bold leading-tight">{b.title}</h2>
              <p className="text-sm text-muted">{b.author}</p>
            </Link>
            {user && (
              <div className="mt-3 flex gap-2">
                <Link to={`/books/${b.id}/edit`} className="btn-outline !px-3 !py-1">Ubah</Link>
                <button onClick={() => remove(b)} className="btn-danger !px-3 !py-1">Hapus</button>
              </div>
            )}
          </li>
        ))}
      </ul>

      {meta?.last_page > 1 && (
        <div className="mt-8 flex items-center justify-center gap-4">
          <button className="btn-outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Sebelumnya</button>
          <span className="text-sm text-muted">Halaman {page} dari {meta.last_page}</span>
          <button className="btn-outline" disabled={page >= meta.last_page} onClick={() => setPage(page + 1)}>Berikutnya</button>
        </div>
      )}
    </>
  )
}
