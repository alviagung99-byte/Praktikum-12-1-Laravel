// Satu-satunya pintu untuk semua request ke REST API SiPustaka (auth, books, loans).
const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000/api').replace(/\/$/, '')
const TOKEN_KEY = 'sipustaka_token'

export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const setToken = (t) => localStorage.setItem(TOKEN_KEY, t)
export const clearToken = () => localStorage.removeItem(TOKEN_KEY)

export const coverUrl = (id, version) =>
  `${BASE_URL}/books/${id}/cover${version ? `?v=${encodeURIComponent(version)}` : ''}`

export class ApiError extends Error {
  constructor(status, message, errors = null) {
    super(message)
    this.status = status
    this.errors = errors // objek { field: [pesan, ...] } untuk 422
  }
}

const DEFAULT_MESSAGES = {
  401: 'Anda belum login atau sesi telah berakhir. Silakan login kembali.',
  403: 'Anda tidak memiliki izin untuk melakukan aksi ini.',
  404: 'Data yang diminta tidak ditemukan.',
  409: 'Terjadi konflik data. Aksi ini tidak dapat diproses.',
  422: 'Data yang dikirim tidak valid. Periksa kembali isian Anda.',
}

// Respons Laravel bisa berbentuk { data: ... } atau langsung objek/array.
export const dataOf = (r) => (r && !Array.isArray(r) && r.data !== undefined ? r.data : r)
export const listOf = (r) => (Array.isArray(r) ? r : Array.isArray(r?.data) ? r.data : [])

export async function apiRequest(path, { method = 'GET', body } = {}) {
  const headers = { Accept: 'application/json' }
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`

  let payload
  if (body instanceof FormData) {
    payload = body // browser mengatur Content-Type + boundary sendiri
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    payload = JSON.stringify(body)
  }

  let res
  try {
    res = await fetch(`${BASE_URL}${path}`, { method, headers, body: payload })
  } catch {
    throw new ApiError(0, 'Tidak dapat terhubung ke server. Pastikan server Laravel sedang berjalan.')
  }

  let data = null
  if (res.status !== 204) {
    const text = await res.text()
    try { data = text ? JSON.parse(text) : null } catch { data = null }
  }

  if (!res.ok) {
    // 401 pada request yang membawa token = token tidak valid/kedaluwarsa
    if (res.status === 401 && token && !path.startsWith('/auth/login')) {
      clearToken()
      window.dispatchEvent(new Event('auth:unauthorized'))
    }
    const message = data?.message || DEFAULT_MESSAGES[res.status] || `Terjadi kesalahan pada server (${res.status}).`
    throw new ApiError(res.status, message, data?.errors || null)
  }
  return data
}
