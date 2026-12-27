// 45000 menjadi "Rp45.000"
export function rupiah(nilai) {
  return 'Rp' + Number(nilai).toLocaleString('id-ID', { maximumFractionDigits: 0 })
}

// "2026-01-10" menjadi "10 Jan 2026"
export function tanggal(teks) {
  return new Date(teks).toLocaleDateString('id-ID', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
  })
}

// Tanggal hari ini di WITA, bentuknya "2026-01-10"
export function hariIni() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Makassar' })
}

// Sama dengan aturan di back end: tanggal kembali ikut dihitung.
export function hitungDurasi(mulai, selesai) {
  if (!mulai || !selesai || selesai < mulai) return 0
  return (new Date(selesai) - new Date(mulai)) / (24 * 60 * 60 * 1000) + 1
}

// Barang milik Admin ditampilkan sebagai milik Rentify.
export function namaPemilik(owner) {
  return owner.role === 'ADMIN' ? 'Rentify' : owner.name
}

// Unit yang bisa disewakan = semua unit dikurangi unit yang sedang dirawat.
export function stokSiap(item) {
  return item.stock - item.maintenanceStock
}

// Misalnya "5 unit, 1 dirawat".
export function tulisanStok(item) {
  return item.maintenanceStock > 0 ? `${item.stock} unit, ${item.maintenanceStock} dirawat` : `${item.stock} unit`
}

// Tulisan dan warna untuk setiap status.
export const STATUS_BARANG = {
  PENDING: ['Menunggu diperiksa', 'kuning'],
  APPROVED: ['Silakan diantar', 'ungu'],
  REJECTED: ['Ditolak', 'merah'],
  AVAILABLE: ['Tersedia', 'hijau'],
  MAINTENANCE: ['Dalam perawatan', 'oranye'],
  INACTIVE: ['Ditarik', 'abu'],
}

export const STATUS_BOOKING = {
  PENDING_PAYMENT: ['Belum dibayar', 'kuning'],
  CONFIRMED: ['Siap diambil', 'ungu'],
  ONGOING: ['Sedang disewa', 'oranye'],
  COMPLETED: ['Selesai', 'hijau'],
  CANCELLED: ['Dibatalkan', 'abu'],
}
