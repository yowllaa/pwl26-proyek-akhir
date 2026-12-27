import { createContext, useContext, useEffect, useState } from 'react'
import { ambilToken, api, aturSaatSesiHabis, hapusToken, simpanToken } from '../api.js'

const AuthContext = createContext(null)

// Menyimpan siapa yang sedang login, supaya bisa dibaca dari komponen mana pun.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [memeriksa, setMemeriksa] = useState(ambilToken() !== null)

  function logout() {
    hapusToken()
    setUser(null)
  }

  async function login(email, password) {
    const { data } = await api('/auth/login', { method: 'POST', body: { email, password } })
    simpanToken(data.token)
    setUser(data.user)
    return data.user
  }

  // Saat halaman di-refresh, token masih ada. Tanyakan ke server siapa pemiliknya.
  useEffect(() => {
    aturSaatSesiHabis(logout)
    if (!ambilToken()) return
    api('/auth/me')
      .then(({ data }) => setUser(data))
      .catch(() => {})
      .finally(() => setMemeriksa(false))
  }, [])

  return (
    <AuthContext.Provider value={{ user, memeriksa, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
