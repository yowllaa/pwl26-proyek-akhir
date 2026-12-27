import { createContext, useContext, useEffect, useState } from 'react'
import { hariIni } from '../utils/format.js'

const KeranjangContext = createContext(null)
const KOSONG = { items: [], startDate: '', endDate: '' }

function bacaPenyimpanan() {
  try {
    const isi = JSON.parse(localStorage.getItem('keranjang')) ?? KOSONG
    isi.items = isi.items.map((i) => ({ ...i, quantity: i.quantity ?? 1 })) // keranjang lama belum punya jumlah
    // Tanggal yang sudah lewat tidak dipakai lagi.
    return isi.startDate && isi.startDate < hariIni() ? { ...isi, startDate: '', endDate: '' } : isi
  } catch {
    return KOSONG
  }
}

// Isi keranjang disimpan di browser. Data baru masuk database saat booking dibuat.
export function KeranjangProvider({ children }) {
  const [isi, setIsi] = useState(bacaPenyimpanan)

  useEffect(() => {
    localStorage.setItem('keranjang', JSON.stringify(isi))
  }, [isi])

  const nilai = {
    ...isi,
    totalUnit: isi.items.reduce((jumlah, i) => jumlah + i.quantity, 0),
    tambah: ({ id, name, pricePerDay, imageUrl }, quantity) =>
      setIsi((lama) =>
        lama.items.some((i) => i.id === id)
          ? lama
          : { ...lama, items: [...lama.items, { id, name, pricePerDay, imageUrl, quantity }] },
      ),
    aturJumlah: (id, quantity) =>
      setIsi((lama) => ({ ...lama, items: lama.items.map((i) => (i.id === id ? { ...i, quantity } : i)) })),
    hapus: (id) => setIsi((lama) => ({ ...lama, items: lama.items.filter((i) => i.id !== id) })),
    aturTanggal: (perubahan) => setIsi((lama) => ({ ...lama, ...perubahan })),
    kosongkan: () => setIsi(KOSONG),
  }

  return <KeranjangContext.Provider value={nilai}>{children}</KeranjangContext.Provider>
}

export function useKeranjang() {
  return useContext(KeranjangContext)
}
