import { useState } from 'react'
import { api } from '../../api.js'
import Dialog from '../../components/Dialog.jsx'
import Panel from '../../components/Panel.jsx'
import { GagalMuat, Kosong, Loading } from '../../components/Keadaan.jsx'
import Kolom from '../../components/Kolom.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { useAmbil } from '../../hooks/useAmbil.js'

function KategoriPenggunaPage() {
  const [pesan, setPesan] = useState(null)
  return (
    <div className="wadah halaman">
      <title>Kategori dan Pengguna | Rentify</title>
      <h1 className="judul-halaman">Kategori dan Pengguna</h1>
      {pesan && <p className={`pesan pesan-${pesan.jenis}`} role="status">{pesan.teks}</p>}
      <div className="dua-sisi seimbang">
        <Kategori setPesan={setPesan} />
        <Pengguna setPesan={setPesan} />
      </div>
    </div>
  )
}

function Kategori({ setPesan }) {
  const { data: kategori, loading, error, muatUlang } = useAmbil('/categories')
  const [diubah, setDiubah] = useState(null) // {} untuk kategori baru, atau kategori yang diubah
  const [dihapus, setDihapus] = useState(null)

  async function hapus() {
    try {
      await api(`/categories/${dihapus.id}`, { method: 'DELETE' })
      setPesan({ jenis: 'berhasil', teks: `Kategori ${dihapus.name} dihapus.` })
      muatUlang()
    } catch (err) {
      setPesan({ jenis: 'gagal', teks: err.message })
    }
    setDihapus(null)
  }

  return (
    <Panel judul="Kategori">
      <button className="tombol utama" onClick={() => setDiubah({})}>Tambah kategori</button>
      {loading && !kategori && <Loading />}
      {error && <GagalMuat error={error} cobaLagi={muatUlang} />}
      {kategori?.length === 0 && <Kosong judul="Belum ada kategori" />}
      <ul className="daftar">
        {kategori?.map((k) => (
          <li key={k.id} className="baris-barang">
            <div className="lebar">
              <strong>{k.name}</strong> ({k._count.items} barang)
              <p>{k.description}</p>
            </div>
            <button className="tombol kecil" onClick={() => setDiubah(k)} aria-label={`Ubah ${k.name}`}>Ubah</button>
            <button className="tombol kecil" onClick={() => setDihapus(k)} aria-label={`Hapus ${k.name}`}>Hapus</button>
          </li>
        ))}
      </ul>

      {diubah && (
        <DialogKategori lama={diubah} tutup={() => setDiubah(null)}
          selesai={(teks) => { setDiubah(null); setPesan({ jenis: 'berhasil', teks }); muatUlang() }} />
      )}
      {dihapus && (
        <Dialog judul="Hapus kategori" tutup={() => setDihapus(null)}>
          <p>Hapus kategori {dihapus.name}? Kategori yang masih dipakai barang tidak bisa dihapus.</p>
          <div className="baris-tombol">
            <button className="tombol merah" onClick={hapus}>Ya, hapus</button>
            <button className="tombol" onClick={() => setDihapus(null)}>Tidak jadi</button>
          </div>
        </Dialog>
      )}
    </Panel>
  )
}

function DialogKategori({ lama, tutup, selesai }) {
  const [name, setName] = useState(lama.name ?? '')
  const [description, setDescription] = useState(lama.description ?? '')
  const [error, setError] = useState(null)

  async function kirim(e) {
    e.preventDefault()
    try {
      await api(lama.id ? `/categories/${lama.id}` : '/categories', { method: lama.id ? 'PUT' : 'POST', body: { name, description } })
      selesai(`Kategori ${name} tersimpan.`)
    } catch (err) {
      setError(err)
    }
  }

  return (
    <Dialog judul={lama.id ? 'Ubah kategori' : 'Tambah kategori'} tutup={tutup}>
      <form onSubmit={kirim} noValidate>
        {error && <p className="pesan pesan-gagal" role="alert">{error.message}</p>}
        <Kolom label="Nama kategori" error={error?.detail.name}>
          <input value={name} onChange={(e) => setName(e.target.value)} />
        </Kolom>
        <Kolom label="Deskripsi (boleh kosong)" error={error?.detail.description}>
          <input value={description} onChange={(e) => setDescription(e.target.value)} />
        </Kolom>
        <button className="tombol utama penuh">Simpan</button>
      </form>
    </Dialog>
  )
}

function Pengguna({ setPesan }) {
  const { user: saya } = useAuth()
  const { data: pengguna, loading, error, muatUlang } = useAmbil('/admin/users')

  async function ubahRole(p, role) {
    try {
      await api(`/admin/users/${p.id}/role`, { method: 'PATCH', body: { role } })
      setPesan({ jenis: 'berhasil', teks: `${p.name} sekarang berperan sebagai ${role === 'ADMIN' ? 'Admin' : 'User'}. Berlaku setelah ia login ulang.` })
      muatUlang()
    } catch (err) {
      setPesan({ jenis: 'gagal', teks: err.message })
    }
  }

  return (
    <Panel judul="Pengguna" warna="hitam">
      {loading && !pengguna && <Loading />}
      {error && <GagalMuat error={error} cobaLagi={muatUlang} />}
      <ul className="daftar">
        {pengguna?.map((p) => (
          <li key={p.id} className="baris-barang">
            <div className="lebar">
              <strong>{p.name}</strong>
              <p>{p.email}</p>
              {p.phone && <p>{p.phone}</p>}
            </div>
            <select value={p.role} disabled={p.id === saya.id} aria-label={`Role ${p.name}`}
              onChange={(e) => ubahRole(p, e.target.value)}>
              <option value="USER">User</option>
              <option value="ADMIN">Admin</option>
            </select>
          </li>
        ))}
      </ul>
    </Panel>
  )
}

export default KategoriPenggunaPage
