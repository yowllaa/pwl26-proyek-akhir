import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import { api } from '../../api.js'
import Dialog from '../../components/Dialog.jsx'
import FilterStatus from '../../components/FilterStatus.jsx'
import Gambar from '../../components/Gambar.jsx'
import Panel from '../../components/Panel.jsx'
import { GagalMuat, Kosong, Loading } from '../../components/Keadaan.jsx'
import Kolom from '../../components/Kolom.jsx'
import Status from '../../components/Status.jsx'
import { useAmbil } from '../../hooks/useAmbil.js'
import { namaPemilik, rupiah, STATUS_BARANG, tulisanStok } from '../../utils/format.js'

function KelolaBarangPage() {
  const lokasi = useLocation()
  const { data: items, loading, error, muatUlang } = useAmbil('/admin/items')
  const [status, setStatus] = useState('')
  const [pesan, setPesan] = useState(lokasi.state?.pesan ? { jenis: 'berhasil', teks: lokasi.state.pesan } : null)
  const [dialog, setDialog] = useState(null) // { jenis: 'tinjau' atau 'terima', item }

  function selesai(teks) {
    setDialog(null)
    setPesan({ jenis: 'berhasil', teks })
    muatUlang()
  }

  async function ubahStatus(item, baru) {
    try {
      await api(`/admin/items/${item.id}/status`, { method: 'PATCH', body: { status: baru } })
      selesai(`Status ${item.name} sudah diubah.`)
    } catch (err) {
      setPesan({ jenis: 'gagal', teks: err.message })
    }
    window.scrollTo(0, 0)
  }

  const tampil = items?.filter((i) => !status || i.status === status)

  return (
    <div className="wadah halaman">
      <title>Kelola Barang | Rentify</title>
      <div className="judul-baris">
        <h1 className="judul-halaman">Kelola Barang</h1>
        <Link className="tombol utama" to="/admin/barang/baru">Tambah barang</Link>
      </div>
      {pesan && <p className={`pesan pesan-${pesan.jenis}`} role="status">{pesan.teks}</p>}

      {loading && !items && <Loading teks="Memuat barang" />}
      {error && <GagalMuat error={error} cobaLagi={muatUlang} />}
      {items && <FilterStatus daftar={STATUS_BARANG} data={items} dipilih={status} pilih={setStatus} />}
      {tampil?.length === 0 && <Kosong judul="Tidak ada barang di sini"><p>Pilih status lain di atas.</p></Kosong>}

      <div className="kisi-lebar">
        {tampil?.map((item) => (
          <Panel key={item.id} judul={`${item.category.name} #${item.id}`}>
            <div className="baris-status">
              <Status daftar={STATUS_BARANG} nilai={item.status} />
              <span className="status">{item.owner.role === 'ADMIN' ? 'Milik Rentify' : 'Titipan'}</span>
            </div>
            <div className="baris-barang">
              <Gambar className="mini" src={item.imageUrl} alt="" />
              <div className="lebar">
                <strong>{item.name}</strong>
                <p>{rupiah(item.pricePerDay)} / hari</p>
              </div>
            </div>
            <p className="paragraf">{item.description}</p>
            <dl className="rincian">
              <div><dt>Stok</dt><dd>{tulisanStok(item)}</dd></div>
              <div><dt>Kondisi</dt><dd>{item.condition}</dd></div>
              <div><dt>Pemilik</dt><dd>{namaPemilik(item.owner)}</dd></div>
              {item.owner.role === 'USER' && <div><dt>Kontak</dt><dd>{item.owner.phone || item.owner.email}</dd></div>}
            </dl>
            {item.adminNotes && <p className="catatan">Catatan: {item.adminNotes}</p>}
            <div className="baris-tombol">
              {item.status === 'PENDING' && (
                <button className="tombol utama" onClick={() => setDialog({ jenis: 'tinjau', item })}>Tinjau pengajuan</button>
              )}
              {item.status === 'APPROVED' && (
                <button className="tombol utama" onClick={() => setDialog({ jenis: 'terima', item })}>Catat penerimaan</button>
              )}
              {['AVAILABLE', 'MAINTENANCE'].includes(item.status) && (
                <Link className="tombol utama" to={`/admin/barang/${item.id}`}>Ubah data</Link>
              )}
              {item.status === 'AVAILABLE' && (
                <button className="tombol" onClick={() => ubahStatus(item, 'MAINTENANCE')}>Rawat semua unit</button>
              )}
              {['AVAILABLE', 'MAINTENANCE'].includes(item.status) && item.maintenanceStock > 0 && (
                <button className="tombol biru" onClick={() => ubahStatus(item, 'AVAILABLE')}>Selesai dirawat</button>
              )}
              {item.owner.role === 'ADMIN' && (item.status === 'INACTIVE' ? (
                <button className="tombol biru" onClick={() => ubahStatus(item, 'AVAILABLE')}>Sewakan lagi</button>
              ) : (
                <button className="tombol" onClick={() => ubahStatus(item, 'INACTIVE')}>Berhenti sewakan</button>
              ))}
            </div>
          </Panel>
        ))}
      </div>

      {dialog && <DialogKeputusan {...dialog} tutup={() => setDialog(null)} selesai={selesai} />}
    </div>
  )
}

// Satu dialog untuk dua keputusan Admin: meninjau pengajuan dan menerima barang fisik.
function DialogKeputusan({ jenis, item, tutup, selesai }) {
  const terima = jenis === 'terima'
  const [condition, setCondition] = useState(item.condition)
  const [stock, setStock] = useState(item.stock)
  const [adminNotes, setAdminNotes] = useState('')
  const [error, setError] = useState(null)
  const [mengirim, setMengirim] = useState(false)

  async function putuskan(setuju) {
    if (!setuju && !adminNotes.trim()) {
      setError({ message: 'Tulis alasan penolakan supaya pemilik tahu apa yang perlu diperbaiki.', detail: { adminNotes: 'Alasan wajib diisi' } })
      return
    }
    setMengirim(true)
    try {
      if (terima) {
        await api(`/admin/items/${item.id}/receive`, { method: 'PATCH', body: { accepted: setuju, condition, stock, adminNotes } })
        selesai(setuju ? `${item.name} sudah diterima dan tampil di katalog.` : `${item.name} ditolak saat penerimaan.`)
      } else {
        await api(`/admin/items/${item.id}/review`, { method: 'PATCH', body: { approved: setuju, adminNotes } })
        selesai(setuju ? `${item.name} disetujui. Tunggu pemilik mengantar barangnya.` : `Pengajuan ${item.name} ditolak.`)
      }
    } catch (err) {
      setError(err)
      setMengirim(false)
    }
  }

  return (
    <Dialog judul={terima ? 'Catat penerimaan barang' : 'Tinjau pengajuan'} tutup={tutup}>
      <div className="bingkai"><Gambar src={item.imageUrl} alt={`Foto ${item.name}`} /></div>
      <p><strong>{item.name}</strong>, {item.stock} unit, milik {item.owner.name}</p>
      {terima && (
        <div className="dua-kolom">
          <Kolom label="Unit yang diterima" error={error?.detail?.stock}>
            <input type="number" min="1" max="100" value={stock} onChange={(e) => setStock(e.target.value)} />
          </Kolom>
          <Kolom label="Kondisi saat diterima" error={error?.detail?.condition}>
            <input value={condition} onChange={(e) => setCondition(e.target.value)} />
          </Kolom>
        </div>
      )}
      <Kolom label="Catatan untuk pemilik" error={error?.detail?.adminNotes} bantuan="Wajib diisi kalau menolak">
        <textarea rows="3" value={adminNotes} onChange={(e) => setAdminNotes(e.target.value)} />
      </Kolom>
      {error && <p className="pesan pesan-gagal" role="alert">{error.message}</p>}
      <div className="baris-tombol">
        <button className="tombol biru" disabled={mengirim} onClick={() => putuskan(true)}>{terima ? 'Terima barang' : 'Setujui'}</button>
        <button className="tombol merah" disabled={mengirim} onClick={() => putuskan(false)}>Tolak</button>
      </div>
    </Dialog>
  )
}

export default KelolaBarangPage
