// Label kecil berwarna. "daftar" adalah STATUS_BARANG atau STATUS_BOOKING.
function Status({ daftar, nilai }) {
  const [teks, warna] = daftar[nilai]
  return <span className={`status status-${warna}`}>{teks}</span>
}

export default Status
