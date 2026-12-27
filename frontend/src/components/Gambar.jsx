// Foto hasil upload disimpan di back end, jadi "/uploads/..." perlu diawali alamat back end.
const ALAMAT_BACKEND = new URL(import.meta.env.VITE_API_URL).origin

function alamatFoto(src) {
  return src.startsWith('/uploads/') ? ALAMAT_BACKEND + src : src
}

// Foto barang. Kalau fotonya gagal dibuka, diganti gambar cadangan.
function Gambar({ src, alt, ...lain }) {
  return (
    <img
      src={alamatFoto(src)}
      alt={alt}
      onError={(e) => {
        e.currentTarget.onerror = null
        e.currentTarget.src = '/gambar/kosong.svg'
      }}
      {...lain}
    />
  )
}

export default Gambar
