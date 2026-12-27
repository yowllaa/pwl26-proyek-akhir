import { useNavigate, useParams } from 'react-router'
import { api } from '../api.js'
import FormBarang from '../components/FormBarang.jsx'
import { GagalMuat, Loading } from '../components/Keadaan.jsx'
import { useAmbil } from '../hooks/useAmbil.js'

// Alamat /titip untuk barang baru, /titip/12 untuk memperbaiki barang nomor 12.
function TitipBarangPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const kategori = useAmbil('/categories')
  const milikSaya = useAmbil('/users/me/items')

  if (kategori.loading || milikSaya.loading) return <div className="wadah halaman"><Loading teks="Menyiapkan form" /></div>
  const error = kategori.error ?? milikSaya.error
  if (error) {
    const cobaLagi = () => { kategori.muatUlang(); milikSaya.muatUlang() }
    return <div className="wadah halaman"><GagalMuat error={error} cobaLagi={cobaLagi} /></div>
  }

  const lama = id ? milikSaya.data.find((i) => i.id === Number(id)) : null
  if (id && !['PENDING', 'REJECTED'].includes(lama?.status)) {
    return <div className="wadah halaman"><GagalMuat error={{ message: 'Barang ini tidak ditemukan atau sudah tidak bisa diubah.' }} /></div>
  }

  async function simpan(data) {
    await api(lama ? `/items/${lama.id}` : '/items', { method: lama ? 'PUT' : 'POST', body: data })
    navigate('/barang-saya', { state: { pesan: 'Pengajuan terkirim. Tunggu Admin memeriksa barangmu.' } })
  }

  return (
    <div className="wadah halaman">
      <title>Titip Barang | Rentify</title>
      <h1 className="judul-halaman">{lama ? 'Perbaiki Pengajuan' : 'Titip Barang'}</h1>
      {lama?.adminNotes && <p className="pesan pesan-gagal">Alasan ditolak: {lama.adminNotes}</p>}
      <FormBarang kategori={kategori.data} lama={lama} teksTombol={lama ? 'Ajukan ulang' : 'Kirim pengajuan'} simpan={simpan} />
    </div>
  )
}

export default TitipBarangPage
