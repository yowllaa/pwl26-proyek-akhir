import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'
import { useKeranjang } from '../context/KeranjangContext.jsx'

const MENU_USER = [
  ['/titip', 'Titip Barang', 'titip'],
  ['/barang-saya', 'Barang Saya', 'barang'],
  ['/booking', 'Booking Saya', 'booking'],
]
const MENU_ADMIN = [
  ['/admin/barang', 'Kelola Barang', 'barang'],
  ['/admin/booking', 'Kelola Booking', 'booking'],
  ['/admin/kategori-pengguna', 'Kategori & Pengguna', 'pengguna'],
]

function IkonMenu({ nama }) {
  return <img src={`/gambar/menu-${nama}.svg`} alt="" width="14" height="14" />
}

function Navbar() {
  const { user, logout } = useAuth()
  const { totalUnit, kosongkan } = useKeranjang()
  const [terbuka, setTerbuka] = useState(false)
  const lokasi = useLocation()
  const navigate = useNavigate()

  // Tutup menu HP dan kembali ke atas setiap pindah halaman.
  useEffect(() => {
    setTerbuka(false)
    window.scrollTo(0, 0)
  }, [lokasi.pathname])

  function keluar() {
    logout()
    kosongkan()
    navigate('/')
  }

  const menu = user?.role === 'ADMIN' ? MENU_ADMIN : user ? MENU_USER : []

  return (
    <header className="navbar">
      <div className="navbar-isi">
        <Link to="/" className="merek">
          <img src="/gambar/logo.svg" alt="" width="32" height="32" />
          Rentify
        </Link>

        <button className="tombol-menu" aria-expanded={terbuka} onClick={() => setTerbuka(!terbuka)}>
          {terbuka ? 'Tutup' : 'Menu'}
        </button>

        <nav className={terbuka ? 'menu terbuka' : 'menu'} aria-label="Menu utama">
          {user && (
            <span className="profil" title={`Masuk sebagai ${user.name}`}>
              <span className="avatar" aria-hidden="true">{user.name[0]}</span>
              <span className="profil-nama">{user.name}<small>{user.role === 'ADMIN' ? 'Admin' : 'Pengguna'}</small></span>
            </span>
          )}
          <NavLink to="/"><IkonMenu nama="katalog" />Katalog</NavLink>
          {menu.map(([ke, teks, ikon]) => <NavLink key={ke} to={ke}><IkonMenu nama={ikon} />{teks}</NavLink>)}
          {user?.role !== 'ADMIN' && <NavLink to="/keranjang"><IkonMenu nama="keranjang" />Keranjang <span className="lencana">{totalUnit}</span></NavLink>}
          {user ? (
            <button className="tombol" onClick={keluar}>Keluar</button>
          ) : (
            <Link className="tombol" to="/masuk">Masuk</Link>
          )}
        </nav>
      </div>
    </header>
  )
}

export default Navbar
