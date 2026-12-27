import { useCallback, useEffect, useState } from 'react'
import { api } from '../api.js'

// Mengambil data dari API sekaligus mencatat keadaannya: loading, error, atau berhasil.
// Contoh: const { data, loading, error, muatUlang } = useAmbil('/items')
export function useAmbil(path) {
  const [hasil, setHasil] = useState({ data: null, meta: null, loading: true, error: null })
  const [hitungan, setHitungan] = useState(0)

  useEffect(() => {
    const pembatal = new AbortController()
    setHasil((lama) => ({ ...lama, loading: true, error: null }))

    api(path, { signal: pembatal.signal })
      .then((json) => setHasil({ data: json.data, meta: json.meta, loading: false, error: null }))
      .catch((e) => {
        if (e.name === 'AbortError') return // halaman sudah ditutup, abaikan
        setHasil({ data: null, meta: null, loading: false, error: e })
      })

    return () => pembatal.abort() // batalkan permintaan lama kalau path berubah
  }, [path, hitungan])

  // Menambah hitungan membuat useEffect berjalan lagi.
  const muatUlang = useCallback(() => setHitungan((n) => n + 1), [])

  return { ...hasil, muatUlang }
}
