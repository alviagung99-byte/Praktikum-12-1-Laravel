import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { apiRequest, clearToken, dataOf, getToken, setToken } from '../api/client'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

const pickToken = (r) => r?.token ?? r?.access_token ?? r?.data?.token ?? r?.data?.access_token
const pickUser = (r) => r?.user ?? r?.data?.user ?? null

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(!!getToken())

  // Periksa token tersimpan lewat GET /auth/me agar tetap login saat halaman dimuat ulang
  useEffect(() => {
    if (!getToken()) return
    apiRequest('/auth/me')
      .then((r) => setUser(pickUser(r) ?? dataOf(r)))
      .catch(() => { clearToken(); setUser(null) })
      .finally(() => setLoading(false))
  }, [])

  // Dipicu apiRequest saat server menjawab 401
  useEffect(() => {
    const onUnauthorized = () => setUser(null)
    window.addEventListener('auth:unauthorized', onUnauthorized)
    return () => window.removeEventListener('auth:unauthorized', onUnauthorized)
  }, [])

  const login = useCallback(async (email, password) => {
    const r = await apiRequest('/auth/login', { method: 'POST', body: { email, password } })
    setToken(pickToken(r))
    const me = pickUser(r) ?? dataOf(await apiRequest('/auth/me'))
    setUser(me)
  }, [])

  const register = useCallback(async (form) => {
    const r = await apiRequest('/auth/register', { method: 'POST', body: form })
    if (pickToken(r)) {
      setToken(pickToken(r))
      setUser(pickUser(r) ?? dataOf(await apiRequest('/auth/me')))
    } else {
      await login(form.email, form.password)
    }
  }, [login])

  const logout = useCallback(async () => {
    try { await apiRequest('/auth/logout', { method: 'POST' }) } catch { /* token dibuang di sisi klien tetap */ }
    clearToken()
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
