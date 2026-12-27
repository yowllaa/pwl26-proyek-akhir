import { Link, useNavigate, useParams } from 'react-router'
import { api } from '../../api.js'
import FormBarang from '../../components/FormBarang.jsx'
import { GagalMuat, Loading } from '../../components/Keadaan.jsx'
import { useAmbil } from '../../hooks/useAmbil.js'

// Alamat /admin/barang/baru untuk menambah barang milik Rentify, /admin/barang/12 untuk mengubah barang nomor 12.
function DataBarangPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const kategori = useAmbil('/categories')
  const semua = useAmbil('/admin/items')

  if (kategori.loading || semua.loading) return <div className="wadah halaman"><Loading teks="Menyiapkan form" /></div>
  const error = kategori.error ?? semua.error
  if (error) {
    const cobaLagi = () => { kategori.muatUlang(); semua.muatUlang() }
    return <div className="wadah halaman"><GagalMuat error={error} cobaLagi={cobaLagi} /></div>
  }

  const lama = id ? semua.data.find((i) => i.id === Number(id)) : null
  if (id && !['AVAILABLE', 'MAINTENANCE'].includes(lama?.status)) {
    return <div className="wadah halaman"><GagalMuat error={{ message: 'Barang ini tidak ditemukan atau belum bisa diubah.' }} /></div>
  }

  async function simpan(data) {
    await api(lama ? `/admin/items/${lama.id}` : '/admin/items', { method: lama ? 'PUT' : 'POST', body: data })
    const nama = data.get('name')
    navigate('/admin/barang', { state: { pesan: lama ? `Data ${nama} sudah diperbarui.` : `${nama} sudah tampil di katalog.` } })
  }

  return (
    <div className="wadah halaman">
      <title>{`${lama ? 'Ubah' : 'Tambah'} Barang | Rentify`}</title>
      <Link to="/admin/barang" className="tautan-kembali">Kembali ke Kelola Barang</Link>
      <h1 className="judul-halaman">{lama ? 'Ubah Barang' : 'Tambah Barang'}</h1>
      {lama?.owner.role === 'USER' && (
        <p className="pesan pesan-info">Ini barang titipan {lama.owner.name}. Beri tahu pemiliknya kalau kamu mengubah harga.</p>
      )}
      <FormBarang kategori={kategori.data} lama={lama} aturPerawatan={Boolean(lama)} teksTombol={lama ? 'Simpan perubahan' : 'Tambah barang'} simpan={simpan} />
    </div>
  )
}

export default DataBarangPage
