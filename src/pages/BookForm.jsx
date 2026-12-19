import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { apiRequest, coverUrl, dataOf } from '../api/client'
import { BOOK_FIELDS } from '../config/bookFields'
import ErrorMessage from '../components/ErrorMessage'

const ALLOWED = ['image/jpeg', 'image/png']
const MAX_BYTES = 2 * 1024 * 1024

export default function BookForm() {
  const { id } = useParams()
  const editing = Boolean(id)
  const navigate = useNavigate()
  const [values, setValues] = useState(Object.fromEntries(BOOK_FIELDS.map((f) => [f.name, ''])))
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [fileError, setFileError] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(editing)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!editing) return
    apiRequest(`/books/${id}`)
      .then((r) => {
        const b = dataOf(r)
        setValues(Object.fromEntries(BOOK_FIELDS.map((f) => [f.name, b[f.name] ?? ''])))
        setPreview(coverUrl(b.id, b.updated_at))
      })
      .catch(setError)
      .finally(() => setLoading(false))
  }, [editing, id])

  // bersihkan object URL agar tidak bocor memori
  useEffect(() => () => { if (preview?.startsWith('blob:')) URL.revokeObjectURL(preview) }, [preview])

  function pickFile(e) {
    const f = e.target.files[0]
    setFileError(null)
    if (!f) { setFile(null); return }
    if (!ALLOWED.includes(f.type)) {
      setFileError('Format sampul harus jpg, jpeg, atau png.'); setFile(null); e.target.value = ''; return
    }
    if (f.size > MAX_BYTES) {
      setFileError('Ukuran sampul terlalu besar. Maksimal 2 MB.'); setFile(null); e.target.value = ''; return
    }
    setFile(f)
    setPreview(URL.createObjectURL(f))
  }

  async function submit(e) {
    e.preventDefault()
    setBusy(true); setError(null)
    const fd = new FormData()
    BOOK_FIELDS.forEach((f) => { if (values[f.name] !== '') fd.append(f.name, values[f.name]) })
    if (file) fd.append('cover', file)
    try {
      if (editing) {
        fd.append('_method', 'PATCH') // method spoofing: Laravel membaca multipart hanya lewat POST
        await apiRequest(`/books/${id}`, { method: 'POST', body: fd })
      } else {
        await apiRequest('/books', { method: 'POST', body: fd })
      }
      navigate(editing ? `/books/${id}` : '/')
    } catch (err) { setError(err) } finally { setBusy(false) }
  }

  if (loading) return <p className="text-muted">Memuat data buku…</p>

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="mb-6 text-3xl font-bold">{editing ? 'Ubah buku' : 'Tambah buku'}</h1>
      <ErrorMessage error={error} />
      <form onSubmit={submit} className="space-y-4">
        {BOOK_FIELDS.map((f) => (
          <div key={f.name}>
            <label className="label" htmlFor={f.name}>{f.label}</label>
            {f.type === 'textarea' ? (
              <textarea id={f.name} rows={4} className="input" value={values[f.name]}
                onChange={(e) => setValues({ ...values, [f.name]: e.target.value })} />
            ) : (
              <input id={f.name} type={f.type || 'text'} required={f.required} className="input" value={values[f.name]}
                onChange={(e) => setValues({ ...values, [f.name]: e.target.value })} />
            )}
          </div>
        ))}
        <div>
          <label className="label" htmlFor="cover">Sampul (jpg, jpeg, png, maks. 2 MB)</label>
          <input id="cover" type="file" accept=".jpg,.jpeg,.png" onChange={pickFile} className="text-sm" />
          {fileError && <p role="alert" className="mt-1 text-sm text-danger">{fileError}</p>}
          {preview && !fileError && (
            <img src={preview} alt="Pratinjau sampul" className="mt-3 h-48 rounded border border-line object-cover"
              onError={(e) => { e.currentTarget.style.display = 'none' }} />
          )}
        </div>
        <div className="flex gap-2 pt-2">
          <button className="btn-primary" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan'}</button>
          <Link to={editing ? `/books/${id}` : '/'} className="btn-outline">Batal</Link>
        </div>
      </form>
    </div>
  )
}
