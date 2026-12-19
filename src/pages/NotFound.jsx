import { Link } from 'react-router-dom'
export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <h1 className="text-3xl font-bold">Halaman tidak ditemukan</h1>
      <p className="mt-2 text-muted">Alamat yang Anda buka tidak tersedia.</p>
      <Link to="/" className="btn-primary mt-6">Kembali ke daftar buku</Link>
    </div>
  )
}
