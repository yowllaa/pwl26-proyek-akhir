import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { api } from '../api.js'
import Panel from '../components/Panel.jsx'
import Kolom from '../components/Kolom.jsx'
import { useAuth } from '../context/AuthContext.jsx'

// Satu halaman untuk dua keperluan: mode="masuk" dan mode="daftar".
function MasukPage({ mode }) {
  const daftar = mode === 'daftar'
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const lokasi = useLocation()
  const [isi, setIsi] = useState({ name: '', email: '', phone: '', password: '' })
  const [errorKolom, setErrorKolom] = useState({})
  const [errorUmum, setErrorUmum] = useState('')
  const [mengirim, setMengirim] = useState(false)

  const ubah = (e) => setIsi({ ...isi, [e.target.name]: e.target.value })

  function periksa() {
    const salah = {}
    if (daftar && isi.name.trim().length < 3) salah.name = 'Nama minimal 3 karakter'
    if (!/^\S+@\S+\.\S+$/.test(isi.email.trim())) salah.email = 'Tulis email yang benar, misalnya nama@email.com'
    if (!isi.password) salah.password = 'Password wajib diisi'
    else if (daftar && isi.password.length < 8) salah.password = 'Password minimal 8 karakter'
    return salah
  }

  async function kirim(e) {
    e.preventDefault()
    const salah = periksa()
    setErrorKolom(salah)
    setErrorUmum('')
    if (Object.keys(salah).length > 0) return

    setMengirim(true)
    try {
      if (daftar) await api('/auth/register', { method: 'POST', body: isi })
      const akun = await login(isi.email, isi.password)
      navigate(lokasi.state?.dari ?? (akun.role === 'ADMIN' ? '/admin/barang' : '/'), { replace: true })
    } catch (err) {
      setErrorKolom(err.detail ?? {})
      setErrorUmum(err.message)
      setMengirim(false)
    }
  }

  if (user && !mengirim) return <Navigate to="/" replace />

  return (
    <div className="wadah halaman sempit">
      <title>{`${daftar ? 'Daftar' : 'Masuk'} | Rentify`}</title>
      <Panel judul={daftar ? 'Buat akun baru' : 'Masuk ke Rentify'} warna="biru">
        {lokasi.state?.dari && !errorUmum && <p className="pesan pesan-info">Masuk dulu untuk membuka halaman itu.</p>}
        {errorUmum && <p className="pesan pesan-gagal" role="alert">{errorUmum}</p>}
        <form onSubmit={kirim} noValidate>
          {daftar && (
            <Kolom label="Nama lengkap" error={errorKolom.name}>
              <input name="name" value={isi.name} onChange={ubah} autoComplete="name" />
            </Kolom>
          )}
          <Kolom label="Email" error={errorKolom.email}>
            <input name="email" type="email" value={isi.email} onChange={ubah} autoComplete="email" />
          </Kolom>
          {daftar && (
            <Kolom label="Nomor telepon (boleh kosong)" error={errorKolom.phone}>
              <input name="phone" type="tel" value={isi.phone} onChange={ubah} autoComplete="tel" />
            </Kolom>
          )}
          <Kolom label="Password" error={errorKolom.password} bantuan={daftar ? 'Minimal 8 karakter' : ''}>
            <input name="password" type="password" value={isi.password} onChange={ubah}
              autoComplete={daftar ? 'new-password' : 'current-password'} />
          </Kolom>
          <button className="tombol utama penuh" disabled={mengirim}>
            {mengirim ? 'Memproses...' : daftar ? 'Daftar' : 'Masuk'}
          </button>
        </form>
        <p className="tengah">
          {daftar ? 'Sudah punya akun? ' : 'Belum punya akun? '}
          <Link to={daftar ? '/masuk' : '/daftar'} state={lokasi.state}>{daftar ? 'Masuk' : 'Daftar'}</Link>
        </p>
      </Panel>
    </div>
  )
}

export default MasukPage
