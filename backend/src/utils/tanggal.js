// Semua tanggal di sini berupa teks "YYYY-MM-DD", misalnya "2026-01-10".
// Bentuk ini bisa langsung dibandingkan: "2026-01-10" < "2026-01-12".

const SATU_HARI = 24 * 60 * 60 * 1000; // dalam milidetik

// Tanggal hari ini di zona waktu WITA, walaupun server berada di negara lain.
export function hariIni() {
    return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Makassar' });
}

// Tanggal kembali ikut dihitung: 10 sampai 12 Januari = 3 hari.
export function hitungDurasi(mulai, selesai) {
    return (new Date(selesai) - new Date(mulai)) / SATU_HARI + 1;
}

// Dua rentang bentrok kalau A mulai sebelum B selesai DAN A selesai setelah B mulai.
export function tanggalBentrok(mulaiA, selesaiA, mulaiB, selesaiB) {
    return mulaiA <= selesaiB && selesaiA >= mulaiB;
}

// Jumlah unit terbanyak yang terpakai pada satu hari di dalam rentang mulai sampai selesai.
// Jumlahnya hanya bisa naik pada hari sebuah booking dimulai. Karena itu yang dicek cukup
// hari pertama rentang dan hari mulai setiap booking, tidak perlu semua hari.
export function puncakTerpakai(jadwal, mulai, selesai) {
    const hariMulai = jadwal.map((j) => j.startDate).filter((hari) => hari > mulai && hari <= selesai);
    let puncak = 0;
    for (const hari of [mulai, ...hariMulai]) {
        const terpakai = jadwal
            .filter((j) => tanggalBentrok(hari, hari, j.startDate, j.endDate))
            .reduce((jumlah, j) => jumlah + j.quantity, 0);
        puncak = Math.max(puncak, terpakai);
    }
    return puncak;
}

// Mengubah Date dari database menjadi teks "YYYY-MM-DD".
export function keTeks(tanggal) {
    return tanggal.toISOString().slice(0, 10);
}
