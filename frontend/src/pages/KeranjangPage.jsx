import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { api } from '../api.js'
import Gambar from '../components/Gambar.jsx'
import Panel from '../components/Panel.jsx'
import JumlahUnit from '../components/JumlahUnit.jsx'
import { Kosong } from '../components/Keadaan.jsx'
import PilihTanggal from '../components/PilihTanggal.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useKeranjang } from '../context/KeranjangContext.jsx'
import { useAmbil } from '../hooks/useAmbil.js'
import { hitungDurasi, rupiah } from '../utils/format.js'

function KeranjangPage() {
  const { user } = useAuth()
  const { items, totalUnit, startDate, endDate, kosongkan } = useKeranjang()
  const navigate = useNavigate()
  const [error, setError] = useState(null)
  const [mengirim, setMengirim] = useState(false)

  const durasi = hitungDurasi(startDate, endDate)
  const perHari = items.reduce((jumlah, i) => jumlah + Number(i.pricePerDay) * i.quantity, 0)

  async function buatBooking() {
    setMengirim(true)
    setError(null)
    try {
      await api('/bookings', { method: 'POST', body: { startDate, endDate, items: items.map((i) => ({ itemId: i.id, quantity: i.quantity })) } })
      kosongkan()
      navigate('/booking', { state: { pesan: 'Booking berhasil dibuat. Bayar sekarang supaya stoknya terkunci untukmu.' } })
    } catch (err) {
      setError(err)
      setMengirim(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="wadah halaman">
        <title>Keranjang | Rentify</title>
        <Kosong judul="Keranjang masih kosong">
          <p>Pilih alat yang kamu butuhkan untuk pendakian berikutnya.</p>
          <Link className="tombol" to="/">Lihat katalog</Link>
        </Kosong>
      </div>
    )
  }

  return (
    <div className="wadah halaman">
      <title>Keranjang | Rentify</title>
      <h1 className="judul-halaman">Keranjang</h1>
      <div className="dua-sisi">
        <Panel judul={`${items.length} barang, ${totalUnit} unit`}>
          <ul className="daftar">
            {items.map((item) => <BarisKeranjang key={item.id} item={item} />)}
          </ul>
        </Panel>

        <Panel judul="Ringkasan sewa" warna="nota">
          <PilihTanggal error={error?.detail} />
          <dl className="rincian">
            <div><dt>Lama sewa</dt><dd>{durasi > 0 ? `${durasi} hari` : 'Pilih tanggal'}</dd></div>
            <div><dt>Harga per hari</dt><dd>{rupiah(perHari)}</dd></div>
            <div className="total"><dt>Total</dt><dd>{rupiah(perHari * durasi)}</dd></div>
          </dl>
          {error && <p className="pesan pesan-gagal" role="alert">{error.message}</p>}
          <div className="panel-kaki">
            {user ? (
              <button className="tombol utama penuh" onClick={buatBooking} disabled={mengirim || durasi === 0}>
                {mengirim ? 'Memproses...' : 'Buat booking'}
              </button>
            ) : (
              <Link className="tombol utama penuh" to="/masuk" state={{ dari: '/keranjang' }}>Masuk untuk booking</Link>
            )}
          </div>
        </Panel>
      </div>
    </div>
  )
}

// Satu barang di keranjang. Sisa stoknya dicek ulang setiap kali tanggal diganti.
function BarisKeranjang({ item }) {
  const { startDate, endDate, aturJumlah, hapus } = useKeranjang()
  const query = hitungDurasi(startDate, endDate) > 0 ? `?startDate=${startDate}&endDate=${endDate}` : ''
  const { data: jadwal, loading, error } = useAmbil(`/items/${item.id}/availability${query}`)
  const maks = jadwal?.remaining ?? jadwal?.stock ?? item.quantity

  return (
    <li className="baris-barang">
      <Gambar className="mini" src={item.imageUrl} alt="" />
      <div className="lebar">
        <Link to={`/barang/${item.id}`}><strong>{item.name}</strong></Link>
        <p>{rupiah(item.pricePerDay)} / hari</p>
        <JumlahUnit nama={item.name} nilai={item.quantity} maks={maks} ubah={(jumlah) => aturJumlah(item.id, jumlah)} />
        {error && <p className="kolom-error">{error.message}</p>}
        {jadwal && !loading && item.quantity > maks && (
          <p className="kolom-error">{maks === 0 ? 'Stok habis di tanggal itu' : `Hanya tersisa ${maks} unit di tanggal itu`}</p>
        )}
      </div>
      <button className="tombol-ikon" onClick={() => hapus(item.id)} aria-label={`Hapus ${item.name}`}>
        <img src="/gambar/ikon-hapus.svg" alt="" width="22" height="22" />
      </button>
    </li>
  )
}

export default KeranjangPage
