import { useState } from 'react'
import { Link, useParams } from 'react-router'
import Gambar from '../components/Gambar.jsx'
import Panel from '../components/Panel.jsx'
import JumlahUnit from '../components/JumlahUnit.jsx'
import { GagalMuat, Loading } from '../components/Keadaan.jsx'
import PilihTanggal from '../components/PilihTanggal.jsx'
import Status from '../components/Status.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useKeranjang } from '../context/KeranjangContext.jsx'
import { useAmbil } from '../hooks/useAmbil.js'
import { hitungDurasi, namaPemilik, rupiah, STATUS_BARANG, stokSiap, tanggal } from '../utils/format.js'

function DetailBarangPage() {
  const { id } = useParams()
  const { data: item, loading, error, muatUlang } = useAmbil(`/items/${id}`)

  if (loading) return <div className="wadah halaman"><Loading teks="Membuka detail barang" /></div>
  if (error) return <div className="wadah halaman"><GagalMuat error={error} cobaLagi={muatUlang} /></div>

  return (
    <div className="wadah halaman">
      <title>{`${item.name} | Rentify`}</title>
      <Link to="/" className="tautan-kembali">Kembali ke katalog</Link>
      <div className="detail">
        <figure className="polaroid">
          <Gambar src={item.imageUrl} alt={`Foto ${item.name}`} />
          <figcaption>{item.category.name}</figcaption>
        </figure>
        <div>
          <Status daftar={STATUS_BARANG} nilai={item.status} />
          <h1 className="judul-halaman">{item.name}</h1>
          <p className="harga besar">{rupiah(item.pricePerDay)}<small> / hari</small></p>
          <p className="paragraf">{item.description}</p>
          <dl className="ringkas">
            <div><dt>Kondisi</dt><dd>{item.condition}</dd></div>
            <div><dt>Stok</dt><dd>{stokSiap(item)} unit</dd></div>
            <div><dt>Pemilik</dt><dd>{namaPemilik(item.owner)}</dd></div>
          </dl>
          <SewaBarang item={item} />
        </div>
      </div>
    </div>
  )
}

function SewaBarang({ item }) {
  const { user } = useAuth()
  const { items, startDate, endDate, tambah } = useKeranjang()
  const [jumlah, setJumlah] = useState(1)
  const durasi = hitungDurasi(startDate, endDate)
  const query = durasi > 0 ? `?startDate=${startDate}&endDate=${endDate}` : ''
  const { data: jadwal, loading, error } = useAmbil(`/items/${item.id}/availability${query}`)

  if (item.status !== 'AVAILABLE') {
    return <p className="pesan pesan-info">Barang ini sedang dirawat dan belum bisa disewa.</p>
  }
  if (user?.role === 'ADMIN') {
    return <p className="pesan pesan-info">Akun Admin tidak bisa menyewa barang.</p>
  }
  if (user?.id === item.owner.id) {
    return <p className="pesan pesan-info">Ini barang milikmu sendiri, jadi tidak bisa kamu sewa.</p>
  }

  const sudahDiKeranjang = items.some((i) => i.id === item.id)
  const sisa = jadwal?.remaining ?? 0 // sisa unit di tanggal yang dipilih
  const siapDicek = durasi > 0 && !loading && jadwal
  const bisaDisewa = siapDicek && sisa >= jumlah

  return (
    <Panel judul="Sewa barang ini" warna="biru">
      <PilihTanggal />
      {!sudahDiKeranjang && <JumlahUnit nama={item.name} nilai={jumlah} maks={stokSiap(item)} ubah={setJumlah} />}

      {jadwal?.bookedDates.length > 0 && (
        <div className="jadwal">
          <p>Sudah disewa pada:</p>
          <ul>
            {jadwal.bookedDates.map((j, urutan) => (
              <li key={urutan}>{tanggal(j.startDate)} sampai {tanggal(j.endDate)}, {j.quantity} unit</li>
            ))}
          </ul>
        </div>
      )}

      <div aria-live="polite">
        {error && <p className="pesan pesan-gagal">{error.message}</p>}
        {durasi > 0 && loading && <p className="pesan pesan-info">Mengecek tanggal...</p>}
        {siapDicek && !bisaDisewa && (
          <p className="pesan pesan-gagal">
            {sisa === 0 ? 'Stok habis di tanggal itu. Pilih tanggal lain.' : `Hanya tersisa ${sisa} unit di tanggal itu. Kurangi jumlahnya.`}
          </p>
        )}
        {bisaDisewa && (
          <p className="pesan pesan-berhasil">
            Tersedia {sisa} unit. {jumlah} unit × {durasi} hari × {rupiah(item.pricePerDay)} = <strong>{rupiah(jumlah * durasi * item.pricePerDay)}</strong>
          </p>
        )}
      </div>

      {sudahDiKeranjang ? (
        <Link className="tombol biru" to="/keranjang">Sudah masuk, buka keranjang</Link>
      ) : (
        <button className="tombol utama" disabled={!bisaDisewa} onClick={() => tambah(item, jumlah)}>
          {durasi > 0 ? 'Masukkan ke keranjang' : 'Pilih tanggal dulu'}
        </button>
      )}
    </Panel>
  )
}

export default DetailBarangPage
