// Sesuaikan dengan kolom tabel books pada API Laravel Anda.
export const BOOK_FIELDS = [
  { name: 'title', label: 'Judul', required: true },
  { name: 'author', label: 'Penulis', required: true },
  { name: 'publisher', label: 'Penerbit' },
  { name: 'year', label: 'Tahun terbit', type: 'number' },
  { name: 'description', label: 'Deskripsi', type: 'textarea' },
]
