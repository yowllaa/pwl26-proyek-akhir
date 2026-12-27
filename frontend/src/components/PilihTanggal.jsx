import Kolom from './Kolom.jsx'
import { useKeranjang } from '../context/KeranjangContext.jsx'
import { hariIni } from '../utils/format.js'

// Dua isian tanggal yang tersambung ke keranjang. Satu keranjang memakai satu rentang tanggal.
function PilihTanggal({ error = {} }) {
  const { startDate, endDate, aturTanggal } = useKeranjang()

  function ubahMulai(e) {
    const mulai = e.target.value
    // Kalau tanggal selesai jadi lebih awal, samakan dengan tanggal mulai.
    aturTanggal({ startDate: mulai, endDate: endDate && endDate < mulai ? mulai : endDate })
  }

  return (
    <div className="dua-kolom">
      <Kolom label="Tanggal ambil" error={error.startDate}>
        <input type="date" min={hariIni()} value={startDate} onChange={ubahMulai} />
      </Kolom>
      <Kolom label="Tanggal kembali" error={error.endDate}>
        <input type="date" min={startDate || hariIni()} value={endDate} onChange={(e) => aturTanggal({ endDate: e.target.value })} />
      </Kolom>
    </div>
  )
}

export default PilihTanggal
