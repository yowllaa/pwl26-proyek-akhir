import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import { api } from '../api.js'
import Dialog from '../components/Dialog.jsx'
import Gambar from '../components/Gambar.jsx'
import Panel from '../components/Panel.jsx'
import { GagalMuat, Kosong, Loading } from '../components/Keadaan.jsx'
import Status from '../components/Status.jsx'
import { useAmbil } from '../hooks/useAmbil.js'
import { rupiah, STATUS_BARANG, tulisanStok } from '../utils/format.js'

const PETUNJUK = {
  PENDING: 'Admin sedang memeriksa data barangmu.',
  APPROVED: 'Antar barang ke lokasi Rentify supaya bisa tampil di katalog.',
  AVAILABLE: 'Barang sudah tampil di katalog.',
  MAINTENANCE: 'Semua unit sedang dirawat dan disembunyikan dari katalog.',
}

function BarangSayaPage() {
  const lokasi = useLocation()
  const { data: items, loading, error, muatUlang } = useAmbil('/users/me/items')
  const [pesan, setPesan] = useState(lokasi.state?.pesan ? { jenis: 'berhasil', teks: lokasi.state.pesan } : null)
  const [ditarik, setDitarik] = useState(null) // barang yang akan ditarik

  async function tarik() {
    try {
      await api(`/items/${ditarik.id}/withdraw`, { method: 'PATCH' })
      setPesan({ jenis: 'berhasil', teks: `${ditarik.name} sudah ditarik dari Rentify.` })
      muatUlang()
    } catch (err) {
      setPesan({ jenis: 'gagal', teks: err.message })
    }
    setDitarik(null)
    window.scrollTo(0, 0)
  }

  const totalPendapatan = items?.reduce((jumlah, i) => jumlah + i.income, 0)

  return (
    <div className="wadah halaman">
      <title>Barang Saya | Rentify</title>
      <div className="judul-baris">
        <h1 className="judul-halaman">Barang Saya</h1>
        <Link className="tombol utama" to="/titip">Titip barang baru</Link>
      </div>
      {pesan && <p className={`pesan pesan-${pesan.jenis}`} role="status">{pesan.teks}</p>}

      {loading && !items && <Loading teks="Memuat barang" />}
      {error && <GagalMuat error={error} cobaLagi={muatUlang} />}
      {items?.length === 0 && (
        <Kosong judul="Belum ada barang titipan">
          <p>Titipkan alat hiking yang jarang kamu pakai dan dapatkan hasil sewanya.</p>
        </Kosong>
      )}

      {items?.length > 0 && (
        <>
          <p className="pendapatan">
            <img src="/gambar/ikon-koin.svg" alt="" width="48" height="48" />
            <span>Total pendapatan tercatat <strong>{rupiah(totalPendapatan)}</strong></span>
          </p>
          <div className="kisi-lebar">
            {items.map((item) => (
              <Panel key={item.id} judul={item.category.name}>
                <Status daftar={STATUS_BARANG} nilai={item.status} />
                <div className="baris-barang">
                  <Gambar className="mini" src={item.imageUrl} alt="" />
                  <div className="lebar">
                    <strong>{item.name}</strong>
                    <p>{rupiah(item.pricePerDay)} / hari</p>
                  </div>
                </div>
                {item.adminNotes && <p className="catatan">Catatan Admin: {item.adminNotes}</p>}
                {PETUNJUK[item.status] && <p className="catatan">{PETUNJUK[item.status]}</p>}
                <dl className="rincian">
                  <div><dt>Stok</dt><dd>{tulisanStok(item)}</dd></div>
                  <div><dt>Disewa</dt><dd>{item.timesRented} kali</dd></div>
                  <div><dt>Pendapatan</dt><dd>{rupiah(item.income)}</dd></div>
                </dl>
                <div className="baris-tombol">
                  {['PENDING', 'REJECTED'].includes(item.status) && (
                    <Link className="tombol biru" to={`/titip/${item.id}`}>Perbaiki data</Link>
                  )}
                  {item.status !== 'INACTIVE' && <button className="tombol" onClick={() => setDitarik(item)}>Tarik barang</button>}
                </div>
              </Panel>
            ))}
          </div>
        </>
      )}

      {ditarik && (
        <Dialog judul="Tarik barang" tutup={() => setDitarik(null)}>
          <p>Tarik {ditarik.name} dari Rentify? Barang tidak akan tampil di katalog lagi.</p>
          <div className="baris-tombol">
            <button className="tombol merah" onClick={tarik}>Ya, tarik</button>
            <button className="tombol" onClick={() => setDitarik(null)}>Tidak jadi</button>
          </div>
        </Dialog>
      )}
    </div>
  )
}

export default BarangSayaPage
