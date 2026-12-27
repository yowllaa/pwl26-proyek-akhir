// Tiga keadaan saat mengambil data: loading, kosong, dan error.

export function Loading({ teks = 'Memuat data' }) {
  return (
    <div className="keadaan" role="status">
      <div className="bar-loading" aria-hidden="true"><span /></div>
      <p>{teks}...</p>
    </div>
  )
}

export function Kosong({ judul, children }) {
  return (
    <div className="keadaan">
      <img src="/gambar/tenda-senang.svg" alt="" width="132" height="121" />
      <h2>{judul}</h2>
      {children}
    </div>
  )
}

export function GagalMuat({ error, cobaLagi }) {
  return (
    <div className="keadaan" role="alert">
      <img src="/gambar/tenda-sedih.svg" alt="" width="132" height="121" />
      <h2>Data gagal dimuat</h2>
      <p>{error.message}</p>
      {cobaLagi && <button className="tombol" onClick={cobaLagi}>Coba lagi</button>}
    </div>
  )
}
