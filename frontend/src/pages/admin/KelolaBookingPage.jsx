import { useState } from 'react'
import { api } from '../../api.js'
import Dialog from '../../components/Dialog.jsx'
import FilterStatus from '../../components/FilterStatus.jsx'
import IsiBooking from '../../components/IsiBooking.jsx'
import Panel from '../../components/Panel.jsx'
import { GagalMuat, Kosong, Loading } from '../../components/Keadaan.jsx'
import Kolom from '../../components/Kolom.jsx'
import { useAmbil } from '../../hooks/useAmbil.js'
import { STATUS_BOOKING } from '../../utils/format.js'

function KelolaBookingPage() {
  const { data: bookings, loading, error, muatUlang } = useAmbil('/admin/bookings')
  const [status, setStatus] = useState('')
  const [pesan, setPesan] = useState(null)
  const [dikembalikan, setDikembalikan] = useState(null) // booking yang sedang dicatat pengembaliannya

  async function catatPengambilan(b) {
    try {
      await api(`/admin/bookings/${b.id}/pickup`, { method: 'PATCH' })
      setPesan({ jenis: 'berhasil', teks: `Booking #${b.id} sudah diambil oleh ${b.user.name}.` })
      muatUlang()
    } catch (err) {
      setPesan({ jenis: 'gagal', teks: err.message })
    }
    window.scrollTo(0, 0)
  }

  function selesaiKembali(b) {
    setDikembalikan(null)
    setPesan({ jenis: 'berhasil', teks: `Booking #${b.id} selesai. Kondisi barang sudah dicatat.` })
    muatUlang()
    window.scrollTo(0, 0)
  }

  const tampil = bookings?.filter((b) => !status || b.status === status)

  return (
    <div className="wadah halaman">
      <title>Kelola Booking | Rentify</title>
      <h1 className="judul-halaman">Kelola Booking</h1>
      {pesan && <p className={`pesan pesan-${pesan.jenis}`} role="status">{pesan.teks}</p>}

      {loading && !bookings && <Loading teks="Memuat booking" />}
      {error && <GagalMuat error={error} cobaLagi={muatUlang} />}
      {bookings && <FilterStatus daftar={STATUS_BOOKING} data={bookings} dipilih={status} pilih={setStatus} />}
      {tampil?.length === 0 && <Kosong judul="Tidak ada booking di sini"><p>Pilih status lain di atas.</p></Kosong>}

      <div className="kisi-lebar">
        {tampil?.map((b) => (
          <Panel key={b.id} judul={`Booking #${b.id}`}>
            <p className="penyewa"><strong>{b.user.name}</strong> {b.user.phone || b.user.email}</p>
            <IsiBooking booking={b}>
              {b.status === 'CONFIRMED' && (
                <button className="tombol utama" onClick={() => catatPengambilan(b)}>Catat pengambilan</button>
              )}
              {b.status === 'ONGOING' && (
                <button className="tombol biru" onClick={() => setDikembalikan(b)}>Catat pengembalian</button>
              )}
            </IsiBooking>
          </Panel>
        ))}
      </div>

      {dikembalikan && <DialogKembali booking={dikembalikan} tutup={() => setDikembalikan(null)} selesai={selesaiKembali} />}
    </div>
  )
}

function DialogKembali({ booking, tutup, selesai }) {
  // Satu catatan kondisi untuk setiap barang di booking ini.
  const [items, setItems] = useState(
    booking.bookingItems.map((b) => ({ itemId: b.itemId, condition: 'Baik', damagedQuantity: 0 })),
  )
  const [error, setError] = useState(null)
  const [mengirim, setMengirim] = useState(false)

  function ubah(itemId, perubahan) {
    setItems(items.map((i) => (i.itemId === itemId ? { ...i, ...perubahan } : i)))
  }

  async function kirim(e) {
    e.preventDefault()
    setMengirim(true)
    try {
      await api(`/admin/bookings/${booking.id}/return`, { method: 'PATCH', body: { items } })
      selesai(booking)
    } catch (err) {
      setError(err)
      setMengirim(false)
    }
  }

  return (
    <Dialog judul={`Pengembalian booking #${booking.id}`} tutup={tutup}>
      <form onSubmit={kirim}>
        {booking.bookingItems.map((b, urutan) => (
          <div key={b.id} className="blok-kembali">
            <Kolom label={`Kondisi ${b.item.name}`}>
              <input required minLength="3" value={items[urutan].condition}
                onChange={(e) => ubah(b.itemId, { condition: e.target.value })} />
            </Kolom>
            <Kolom label={`Unit rusak dari ${b.quantity} unit`} bantuan="Unit rusak masuk perawatan. Isi 0 kalau semuanya baik.">
              <input type="number" required min="0" max={b.quantity} value={items[urutan].damagedQuantity}
                onChange={(e) => ubah(b.itemId, { damagedQuantity: e.target.value })} />
            </Kolom>
          </div>
        ))}
        {error && <p className="pesan pesan-gagal" role="alert">{error.message}</p>}
        <button className="tombol biru penuh" disabled={mengirim}>{mengirim ? 'Menyimpan...' : 'Selesaikan booking'}</button>
      </form>
    </Dialog>
  )
}

export default KelolaBookingPage
