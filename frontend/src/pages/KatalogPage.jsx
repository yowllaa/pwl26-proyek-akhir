import { useState } from 'react'
import { Link } from 'react-router'
import Gambar from '../components/Gambar.jsx'
import { GagalMuat, Kosong, Loading } from '../components/Keadaan.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useAmbil } from '../hooks/useAmbil.js'
import { rupiah, stokSiap } from '../utils/format.js'

const KEUNGGULAN = ['Setiap barang diperiksa', 'Tanggal tidak bentrok', 'Titip dan dapat hasil', 'Ambil di satu lokasi']

const FILTER_AWAL = { search: '', categoryId: '', sort: 'terbaru', page: 1 }

function KatalogPage() {
  const { user } = useAuth()
  const [ketikan, setKetikan] = useState('')
  const [filter, setFilter] = useState(FILTER_AWAL)

  const { data: kategori } = useAmbil('/categories')
  // URLSearchParams mengubah objek filter menjadi "search=tenda&page=1".
  const { data: items, meta, loading, error, muatUlang } = useAmbil(`/items?${new URLSearchParams(filter)}`)

  // Setiap filter berubah, kembali ke halaman 1.
  function ubahFilter(perubahan) {
    setFilter({ ...filter, page: 1, ...perubahan })
  }

  function cari(e) {
    e.preventDefault()
    ubahFilter({ search: ketikan.trim() })
  }

  function hapusFilter() {
    setKetikan('')
    setFilter(FILTER_AWAL)
  }

  return (
    <>
      <title>Katalog | Rentify</title>

      <section className="wadah hero">
        <Polaroid foto="tenda-dome-hijau.jpg" alt="Tenda hijau di padang rumput" catatan="siap berangkat" />
        <div className="hero-tengah">
          <p className="tulisan">mau naik gunung?</p>
          <div className="hero-nama">
            <h1>Rentify</h1>
            <ul className="hero-label">
              {KEUNGGULAN.map((teks) => <li key={teks}>{teks}</li>)}
            </ul>
          </div>
          <p className="hero-teks">
            Sewa alat hiking <img src="/gambar/ikon-tenda.svg" alt="" width="40" height="40" /> tanpa harus beli semuanya. <img src="/gambar/ikon-bunga.svg" alt="" width="36" height="36" />
          </p>
          <div className="baris-tombol">
            <a className="tombol utama" href="#katalog">Lihat katalog</a>
            {user?.role !== 'ADMIN' && <Link className="tombol" to="/titip">Titip barang</Link>}
          </div>
        </div>
        <Polaroid foto="carrier-summit-60l.jpg" alt="Carrier merah" catatan="muat 60 liter" />
      </section>

      <section className="wadah halaman" id="katalog">
        <div className="judul-tengah">
          <p className="tulisan">pilih perlengkapanmu</p>
          <h2 className="judul-halaman">Katalog</h2>
        </div>

        <div className="filter">
          <form className="pencarian" onSubmit={cari} role="search">
            <img src="/gambar/ikon-cari.svg" alt="" width="22" height="22" />
            <input type="search" aria-label="Cari barang" value={ketikan} onChange={(e) => setKetikan(e.target.value)} placeholder="Cari tenda, carrier, atau kompor" />
            <button className="tombol biru kecil" type="submit">Cari</button>
          </form>
          <select aria-label="Urutkan" value={filter.sort} onChange={(e) => ubahFilter({ sort: e.target.value })}>
            <option value="terbaru">Terbaru</option>
            <option value="termurah">Harga termurah</option>
            <option value="termahal">Harga termahal</option>
          </select>
        </div>

        <div className="pilihan-bulat" role="group" aria-label="Kategori">
          <button aria-pressed={filter.categoryId === ''} onClick={() => ubahFilter({ categoryId: '' })}>Semua</button>
          {kategori?.map((k) => (
            <button key={k.id} aria-pressed={filter.categoryId === k.id} onClick={() => ubahFilter({ categoryId: k.id })}>{k.name}</button>
          ))}
        </div>

        {loading && !items && <Loading teks="Membuka katalog" />}
        {error && <GagalMuat error={error} cobaLagi={muatUlang} />}
        {items?.length === 0 && (
          <Kosong judul="Barang tidak ditemukan">
            <p>Coba kata kunci atau kategori lain.</p>
            <button className="tombol" onClick={hapusFilter}>Tampilkan semua barang</button>
          </Kosong>
        )}

        {items?.length > 0 && (
          <>
            <ul className="kisi-barang" aria-busy={loading}>
              {items.map((item) => <KartuBarang key={item.id} item={item} />)}
            </ul>
            {meta.totalHalaman > 1 && (
              <nav className="paginasi" aria-label="Halaman katalog">
                <button className="tombol" disabled={meta.halaman === 1}
                  onClick={() => ubahFilter({ page: meta.halaman - 1 })}>Sebelumnya</button>
                <span>Halaman {meta.halaman} dari {meta.totalHalaman}</span>
                <button className="tombol" disabled={meta.halaman === meta.totalHalaman}
                  onClick={() => ubahFilter({ page: meta.halaman + 1 })}>Berikutnya</button>
              </nav>
            )}
          </>
        )}
      </section>
    </>
  )
}

function Polaroid({ foto, alt, catatan }) {
  return (
    <figure className="polaroid">
      <img src={`/asset/${foto}`} alt={alt} />
      <figcaption>{catatan}</figcaption>
    </figure>
  )
}

function KartuBarang({ item }) {
  return (
    <li>
      <Link to={`/barang/${item.id}`} className="kartu">
        <span className="bingkai"><Gambar src={item.imageUrl} alt="" loading="lazy" /></span>
        <span className="kartu-isi">
          <strong>{item.name}</strong>
          <span className="tulisan">stok {stokSiap(item)} unit</span>
          <span className="kartu-bawah">
            <span className="harga">{rupiah(item.pricePerDay)}<small> / hari</small></span>
            <span className="lihat" aria-hidden="true">Detail</span>
          </span>
        </span>
      </Link>
    </li>
  )
}

export default KatalogPage
