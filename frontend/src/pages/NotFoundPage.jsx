import { Link } from 'react-router'
import { Kosong } from '../components/Keadaan.jsx'

function NotFoundPage() {
  return (
    <div className="wadah halaman">
      <title>Tersesat | Rentify</title>
      <Kosong judul="Halaman ini tidak ada">
        <p>Sepertinya kamu keluar dari jalur pendakian.</p>
        <Link className="tombol" to="/">Kembali ke katalog</Link>
      </Kosong>
    </div>
  )
}

export default NotFoundPage
