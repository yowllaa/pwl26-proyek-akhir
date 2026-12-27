// Tombol kurang dan tambah untuk memilih jumlah unit. Nilainya selalu di antara 1 dan maks.
function JumlahUnit({ nama, nilai, maks, ubah }) {
  return (
    <div className="jumlah-unit" role="group" aria-label={`Jumlah ${nama}`}>
      <button type="button" aria-label="Kurangi" disabled={nilai <= 1} onClick={() => ubah(nilai - 1)}>−</button>
      <span aria-live="polite">{nilai} unit</span>
      <button type="button" aria-label="Tambah" disabled={nilai >= maks} onClick={() => ubah(nilai + 1)}>+</button>
    </div>
  )
}

export default JumlahUnit
