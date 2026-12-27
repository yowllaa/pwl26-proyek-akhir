// Deretan tombol untuk menyaring daftar berdasarkan status, lengkap dengan jumlahnya.
function FilterStatus({ daftar, data, dipilih, pilih }) {
  const jumlah = (status) => data.filter((d) => d.status === status).length
  return (
    <div className="pilihan-bulat" role="group" aria-label="Saring berdasarkan status">
      <button aria-pressed={dipilih === ''} onClick={() => pilih('')}>Semua ({data.length})</button>
      {Object.entries(daftar).map(([status, [teks]]) => (
        <button key={status} aria-pressed={dipilih === status} onClick={() => pilih(status)}>
          {teks} ({jumlah(status)})
        </button>
      ))}
    </div>
  )
}

export default FilterStatus
