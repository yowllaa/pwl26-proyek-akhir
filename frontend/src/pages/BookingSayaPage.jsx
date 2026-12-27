import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import { api } from '../api.js'
import Dialog from '../components/Dialog.jsx'
import IsiBooking from '../components/IsiBooking.jsx'
import Panel from '../components/Panel.jsx'
import { GagalMuat, Kosong, Loading } from '../components/Keadaan.jsx'
import { useAmbil } from '../hooks/useAmbil.js'
import { rupiah, tanggal } from '../utils/format.js'

const METODE = ['QRIS', 'E-Wallet', 'Transfer Bank']

const PETUNJUK = {
  PENDING_PAYMENT: () => 'Stok belum terkunci sebelum kamu membayar.',
  CONFIRMED: (b) => `Ambil barang di lokasi Rentify mulai ${tanggal(b.startDate)}.`,
  ONGOING: (b) => `Kembalikan barang paling lambat ${tanggal(b.endDate)}.`,
}

function BookingSayaPage() {
  const lokasi = useLocation()
  const { data: bookings, loading, error, muatUlang } = useAmbil('/bookings/me')
  const [pesan, setPesan] = useState(lokasi.state?.pesan ? { jenis: 'berhasil', teks: lokasi.state.pesan } : null)
  const [dialog, setDialog] = useState(null) // { jenis: 'bayar' atau 'batal', booking }

  // Dipanggil setelah pembayaran atau pembatalan, berhasil maupun gagal.
  function selesai(jenis, teks) {
    setDialog(null)
    setPesan({ jenis, teks })
    muatUlang()
    window.scrollTo(0, 0)
  }

  return (
    <div className="wadah halaman">
      <title>Booking Saya | Rentify</title>
      <h1 className="judul-halaman">Booking Saya</h1>
      {pesan && <p className={`pesan pesan-${pesan.jenis}`} role="status">{pesan.teks}</p>}

      {loading && !bookings && <Loading teks="Memuat booking" />}
      {error && <GagalMuat error={error} cobaLagi={muatUlang} />}
      {bookings?.length === 0 && (
        <Kosong judul="Belum ada booking">
          <p>Booking yang kamu buat akan muncul di sini.</p>
          <Link className="tombol" to="/">Cari alat hiking</Link>
        </Kosong>
      )}

      <div className="kisi-lebar">
        {bookings?.map((b) => (
          <Panel key={b.id} judul={`Booking #${b.id}`}>
            <IsiBooking booking={b}>
              {PETUNJUK[b.status] && <p className="catatan">{PETUNJUK[b.status](b)}</p>}
              {b.status === 'PENDING_PAYMENT' && (
                <div className="baris-tombol">
                  <button className="tombol utama" onClick={() => setDialog({ jenis: 'bayar', booking: b })}>Bayar</button>
                  <button className="tombol" onClick={() => setDialog({ jenis: 'batal', booking: b })}>Batalkan</button>
                </div>
              )}
            </IsiBooking>
          </Panel>
        ))}
      </div>

      {dialog?.jenis === 'bayar' && <DialogBayar booking={dialog.booking} tutup={() => setDialog(null)} selesai={selesai} />}
      {dialog?.jenis === 'batal' && <DialogBatal booking={dialog.booking} tutup={() => setDialog(null)} selesai={selesai} />}
    </div>
  )
}

function DialogBayar({ booking, tutup, selesai }) {
  const [method, setMethod] = useState(METODE[0])
  const [mengirim, setMengirim] = useState(false)

  async function bayar(e) {
    e.preventDefault()
    setMengirim(true)
    try {
      await api(`/bookings/${booking.id}/payment`, { method: 'POST', body: { method } })
      selesai('berhasil', `Pembayaran booking #${booking.id} berhasil. Stoknya sudah terkunci untukmu.`)
    } catch (err) {
      selesai('gagal', err.message)
    }
  }

  return (
    <Dialog judul={`Bayar booking #${booking.id}`} tutup={tutup}>
      <form onSubmit={bayar}>
        <p className="harga besar">{rupiah(booking.totalAmount)}</p>
        <p className="catatan">Ini simulasi untuk tugas kuliah. Tidak ada uang sungguhan yang dipotong.</p>
        <fieldset className="pilihan">
          <legend>Metode pembayaran</legend>
          {METODE.map((m) => (
            <label key={m}>
              <input type="radio" name="method" value={m} checked={method === m} onChange={() => setMethod(m)} /> {m}
            </label>
          ))}
        </fieldset>
        <button className="tombol utama penuh" disabled={mengirim}>{mengirim ? 'Memproses...' : 'Bayar sekarang'}</button>
      </form>
    </Dialog>
  )
}

function DialogBatal({ booking, tutup, selesai }) {
  async function batalkan() {
    try {
      await api(`/bookings/${booking.id}/cancel`, { method: 'PATCH' })
      selesai('berhasil', `Booking #${booking.id} dibatalkan.`)
    } catch (err) {
      selesai('gagal', err.message)
    }
  }

  return (
    <Dialog judul="Batalkan booking" tutup={tutup}>
      <p>Batalkan booking #{booking.id}? Kamu perlu membuat booking baru kalau berubah pikiran.</p>
      <div className="baris-tombol">
        <button className="tombol merah" onClick={batalkan}>Ya, batalkan</button>
        <button className="tombol" onClick={tutup}>Tidak jadi</button>
      </div>
    </Dialog>
  )
}

export default BookingSayaPage
