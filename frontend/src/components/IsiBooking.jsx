import Gambar from './Gambar.jsx'
import Status from './Status.jsx'
import { rupiah, STATUS_BOOKING, tanggal } from '../utils/format.js'

// Isi satu booking. Dipakai di halaman User dan Admin.
function IsiBooking({ booking, children }) {
  return (
    <>
      <div className="baris-status">
        <Status daftar={STATUS_BOOKING} nilai={booking.status} />
        {booking.late && <span className="status status-merah">Terlambat</span>}
      </div>
      <dl className="ringkas">
        <div><dt>Ambil</dt><dd>{tanggal(booking.startDate)}</dd></div>
        <div><dt>Kembali</dt><dd>{tanggal(booking.endDate)}</dd></div>
        <div><dt>Lama</dt><dd>{booking.durationDays} hari</dd></div>
      </dl>
      <ul className="daftar">
        {booking.bookingItems.map((b) => (
          <li key={b.id} className="baris-barang">
            <Gambar className="mini" src={b.item.imageUrl} alt="" />
            <div className="lebar">
              <strong>{b.item.name}</strong>
              <p>{b.quantity} unit × {rupiah(b.pricePerDay)} / hari</p>
              {b.returnCondition && <p>Kondisi kembali: {b.returnCondition}</p>}
            </div>
          </li>
        ))}
      </ul>
      <dl className="rincian">
        <div className="total"><dt>Total</dt><dd>{rupiah(booking.totalAmount)}</dd></div>
        {booking.payment && <div><dt>Dibayar lewat</dt><dd>{booking.payment.method}</dd></div>}
      </dl>
      {children}
    </>
  )
}

export default IsiBooking
