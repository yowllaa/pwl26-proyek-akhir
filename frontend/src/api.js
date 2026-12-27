// Satu-satunya tempat yang memanggil back end.
const BASE_URL = import.meta.env.VITE_API_URL

export class ApiError extends Error {
  constructor(status, kode, pesan, detail) {
    super(pesan)
    this.status = status
    this.kode = kode
    this.detail = detail ?? {} // pesan per kolom form, misalnya { email: '...' }
  }
}

export function ambilToken() {
  return localStorage.getItem('token')
}
export function simpanToken(token) {
  localStorage.setItem('token', token)
}
export function hapusToken() {
  localStorage.removeItem('token')
}

// Diisi oleh AuthContext: apa yang dilakukan kalau server menolak token.
let saatSesiHabis = () => {}
export function aturSaatSesiHabis(fn) {
  saatSesiHabis = fn
}

export async function api(path, { method = 'GET', body, signal } = {}) {
  const headers = {}
  const token = ambilToken()
  // FormData berisi file. Browser mengatur Content-Type-nya sendiri dan isinya tidak diubah ke JSON.
  const berisiFile = body instanceof FormData
  if (body !== undefined && !berisiFile) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  let res
  try {
    res = await fetch(BASE_URL + path, {
      method,
      headers,
      body: body === undefined || berisiFile ? body : JSON.stringify(body),
      signal,
    })
  } catch (e) {
    if (e.name === 'AbortError') throw e
    throw new ApiError(0, 'JARINGAN', 'Tidak bisa terhubung ke server. Periksa koneksi lalu coba lagi.')
  }

  if (res.status === 204) return null
  const json = await res.json().catch(() => null)
  if (!res.ok) {
    if (res.status === 401 && token) saatSesiHabis()
    throw new ApiError(
      res.status,
      json?.error?.kode ?? 'ERROR',
      json?.error?.pesan ?? 'Terjadi kesalahan pada server',
      json?.error?.detail,
    )
  }
  return json
}
