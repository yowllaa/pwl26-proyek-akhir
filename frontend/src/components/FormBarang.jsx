import { useState } from 'react'
import Gambar from './Gambar.jsx'
import Panel from './Panel.jsx'
import Kolom from './Kolom.jsx'

const KOSONG = { name: '', categoryId: '', description: '', condition: '', pricePerDay: '', stock: 1 }
const JENIS_FOTO = ['image/jpeg', 'image/png', 'image/webp']
const UKURAN_MAKS = 5 * 1024 * 1024 // 5 MB

// Form data barang. Dipakai User saat menitipkan barang dan Admin saat menambah atau mengubah barang.
// lama   : data barang yang diubah, atau null untuk barang baru
// aturPerawatan : true kalau Admin mengubah barang, supaya jumlah unit yang dirawat bisa diisi
// simpan : fungsi dari halaman pemakai yang mengirim data ke API
function FormBarang({ kategori, lama, aturPerawatan = false, teksTombol, simpan }) {
  const [isi, setIsi] = useState(() => {
    if (!lama) return KOSONG
    const { name, categoryId, description, condition, stock, maintenanceStock } = lama
    const data = { name, categoryId, description, condition, stock, pricePerDay: Number(lama.pricePerDay) }
    return aturPerawatan ? { ...data, maintenanceStock } : data
  })
  const [foto, setFoto] = useState(null) // file yang dipilih
  const [pratinjau, setPratinjau] = useState(lama?.imageUrl ?? '/gambar/kosong.svg')
  const [errorKolom, setErrorKolom] = useState({})
  const [errorUmum, setErrorUmum] = useState('')
  const [mengirim, setMengirim] = useState(false)

  function ubah(e) {
    const { name, value } = e.target
    setIsi({ ...isi, [name]: value })
    setErrorKolom({ ...errorKolom, [name]: '' }) // pesan salah hilang begitu kolomnya diperbaiki
  }

  function pilihFoto(e) {
    const file = e.target.files[0]
    if (!file) return
    let salah = ''
    if (!JENIS_FOTO.includes(file.type)) salah = 'Foto harus berupa JPG, PNG, atau WebP'
    else if (file.size > UKURAN_MAKS) salah = 'Ukuran foto maksimal 5 MB'
    setErrorKolom({ ...errorKolom, foto: salah })
    if (salah) return
    setFoto(file)
    setPratinjau(URL.createObjectURL(file)) // alamat sementara supaya foto bisa dilihat sebelum dikirim
  }

  // Pemeriksaan awal di browser. Back end tetap memeriksa ulang semuanya.
  function periksa() {
    const salah = {}
    if (isi.name.trim().length < 3) salah.name = 'Nama barang minimal 3 karakter'
    if (!isi.categoryId) salah.categoryId = 'Pilih kategori barang'
    if (isi.description.trim().length < 10) salah.description = 'Ceritakan barangnya minimal 10 karakter'
    if (isi.condition.trim().length < 3) salah.condition = 'Tulis kondisinya, misalnya Baik'
    if (!(Number(isi.pricePerDay) >= 1000)) salah.pricePerDay = 'Harga minimal Rp1.000'
    if (!(Number(isi.stock) >= 1)) salah.stock = 'Stok minimal 1 unit'
    if (aturPerawatan && Number(isi.maintenanceStock) > Number(isi.stock)) salah.maintenanceStock = 'Tidak boleh melebihi jumlah stok'
    if (!foto && !lama) salah.foto = 'Upload foto barang terlebih dahulu'
    return salah
  }

  async function kirim(e) {
    e.preventDefault()
    const salah = periksa()
    setErrorKolom(salah)
    setErrorUmum('')
    if (Object.keys(salah).length > 0) return

    // FormData dipakai karena JSON tidak bisa membawa file.
    const data = new FormData()
    for (const [kolom, nilai] of Object.entries(isi)) data.append(kolom, nilai)
    if (foto) data.append('foto', foto)

    setMengirim(true)
    try {
      await simpan(data)
    } catch (err) {
      setErrorKolom(err.detail ?? {})
      setErrorUmum(err.message)
      setMengirim(false)
    }
  }

  return (
    <>
      {errorUmum && <p className="pesan pesan-gagal" role="alert">{errorUmum}</p>}
      <form className="dua-sisi" onSubmit={kirim} noValidate>
        <Panel judul="Data barang">
          <Kolom label="Nama barang" error={errorKolom.name}>
            <input name="name" value={isi.name} onChange={ubah} placeholder="Misalnya Tenda Dome 4 Orang" />
          </Kolom>
          <Kolom label="Kategori" error={errorKolom.categoryId}>
            <select name="categoryId" value={isi.categoryId} onChange={ubah}>
              <option value="">Pilih kategori</option>
              {kategori.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}
            </select>
          </Kolom>
          <div className="dua-kolom">
            <Kolom label="Harga per hari (Rp)" error={errorKolom.pricePerDay} bantuan="Harga untuk satu unit">
              <input name="pricePerDay" type="number" min="1000" step="1000" value={isi.pricePerDay} onChange={ubah} />
            </Kolom>
            <Kolom label="Jumlah stok" error={errorKolom.stock} bantuan="Semua unit barang ini">
              <input name="stock" type="number" min="1" max="100" value={isi.stock} onChange={ubah} />
            </Kolom>
          </div>
          {aturPerawatan && (
            <Kolom label="Unit yang sedang dirawat" error={errorKolom.maintenanceStock} bantuan="Unit ini tidak bisa disewa sampai angkanya dikurangi">
              <input name="maintenanceStock" type="number" min="0" max={isi.stock} value={isi.maintenanceStock} onChange={ubah} />
            </Kolom>
          )}
          <Kolom label="Kondisi" error={errorKolom.condition}>
            <input name="condition" value={isi.condition} onChange={ubah} placeholder="Misalnya Baik, ada goresan kecil" />
          </Kolom>
          <Kolom label="Deskripsi" error={errorKolom.description}>
            <textarea name="description" rows="5" value={isi.description} onChange={ubah} placeholder="Ukuran, bahan, dan kelengkapannya" />
          </Kolom>
        </Panel>

        <Panel judul="Foto barang" warna="biru">
          <div className="bingkai"><Gambar key={pratinjau} src={pratinjau} alt="Pratinjau foto barang" /></div>
          <label className="tombol biru tombol-upload">
            {foto || lama ? 'Ganti foto' : 'Upload foto'}
            <input type="file" accept={JENIS_FOTO.join(',')} onChange={pilihFoto}
              aria-invalid={Boolean(errorKolom.foto)} aria-describedby="info-foto" />
          </label>
          <p id="info-foto" className={errorKolom.foto ? 'kolom-error' : 'kolom-bantuan'}>
            {errorKolom.foto || (foto ? `Dipilih: ${foto.name}` : 'JPG, PNG, atau WebP. Maksimal 5 MB.')}
          </p>
          <button className="tombol utama penuh" disabled={mengirim}>{mengirim ? 'Menyimpan...' : teksTombol}</button>
        </Panel>
      </form>
    </>
  )
}

export default FormBarang
