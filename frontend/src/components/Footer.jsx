import { Link } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'

function Footer() {
  const { user } = useAuth()
  return (
    <footer className="footer">
      <div className="wadah footer-isi">
        <div className="ajakan">
          <p className="tulisan">alat hiking menganggur?</p>
          <h2>Titip di Rentify</h2>
          <p>Kami simpan dan periksa, kamu terima hasil sewanya.</p>
          {user?.role !== 'ADMIN' && <Link className="tombol utama" to="/titip">Titipkan sekarang</Link>}
        </div>
        <div className="tempelan">
          <h2>Cara menyewa</h2>
          <ol>
            <li>Pilih tanggal dan barang</li>
            <li>Bayar, lalu ambil di lokasi</li>
            <li>Kembalikan sesuai jadwal</li>
          </ol>
        </div>
      </div>
      <p className="hak-cipta">2026 Rentify. Proyek Akhir Pemrograman Web Lanjut, Universitas Mataram.</p>
    </footer>
  )
}

export default Footer
