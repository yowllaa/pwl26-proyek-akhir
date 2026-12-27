import { Route, Routes } from 'react-router'
import Footer from './components/Footer.jsx'
import Navbar from './components/Navbar.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import KatalogPage from './pages/KatalogPage.jsx'
import DetailBarangPage from './pages/DetailBarangPage.jsx'
import MasukPage from './pages/MasukPage.jsx'
import KeranjangPage from './pages/KeranjangPage.jsx'
import BookingSayaPage from './pages/BookingSayaPage.jsx'
import TitipBarangPage from './pages/TitipBarangPage.jsx'
import BarangSayaPage from './pages/BarangSayaPage.jsx'
import KelolaBarangPage from './pages/admin/KelolaBarangPage.jsx'
import DataBarangPage from './pages/admin/DataBarangPage.jsx'
import KelolaBookingPage from './pages/admin/KelolaBookingPage.jsx'
import KategoriPenggunaPage from './pages/admin/KategoriPenggunaPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

function App() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          {/* Bisa dibuka siapa saja */}
          <Route path="/" element={<KatalogPage />} />
          <Route path="/barang/:id" element={<DetailBarangPage />} />
          <Route path="/masuk" element={<MasukPage key="masuk" mode="masuk" />} />
          <Route path="/daftar" element={<MasukPage key="daftar" mode="daftar" />} />
          <Route path="/keranjang" element={<KeranjangPage />} />

          {/* Harus login sebagai User */}
          <Route element={<ProtectedRoute role="USER" />}>
            <Route path="/booking" element={<BookingSayaPage />} />
            <Route path="/barang-saya" element={<BarangSayaPage />} />
            <Route path="/titip" element={<TitipBarangPage key="baru" />} />
            <Route path="/titip/:id" element={<TitipBarangPage key="ubah" />} />
          </Route>

          {/* Harus login sebagai Admin */}
          <Route element={<ProtectedRoute role="ADMIN" />}>
            <Route path="/admin/barang" element={<KelolaBarangPage />} />
            <Route path="/admin/barang/baru" element={<DataBarangPage key="baru" />} />
            <Route path="/admin/barang/:id" element={<DataBarangPage key="ubah" />} />
            <Route path="/admin/booking" element={<KelolaBookingPage />} />
            <Route path="/admin/kategori-pengguna" element={<KategoriPenggunaPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
    </>
  )
}

export default App
