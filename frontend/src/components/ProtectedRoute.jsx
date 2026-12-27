import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'
import { Loading } from './Keadaan.jsx'

// Penjaga halaman. Ini hanya untuk kenyamanan, penjaga sebenarnya tetap di back end.
function ProtectedRoute({ role }) {
  const { user, memeriksa } = useAuth()
  const lokasi = useLocation()

  if (memeriksa) return <Loading teks="Memeriksa sesi login" />
  if (!user) return <Navigate to="/masuk" state={{ dari: lokasi.pathname }} replace />
  if (user.role !== role) return <Navigate to="/" replace />
  return <Outlet />
}

export default ProtectedRoute
