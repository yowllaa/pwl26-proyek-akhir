import { prisma } from '../lib/prisma.js';
import { AppError } from '../utils/AppError.js';
import { hapusFoto, simpanFoto } from '../utils/foto.js';
import { hariIni, puncakTerpakai } from '../utils/tanggal.js';
import { cariJadwal, hitungSisa, STATUS_MENGUNCI, stokSiap } from './jadwal.service.js';

const PER_HALAMAN = 8;

const URUTAN = {
    terbaru: { id: 'desc' },
    termurah: { pricePerDay: 'asc' },
    termahal: { pricePerDay: 'desc' },
};

// Data yang ikut tampil di katalog. Email dan telepon pemilik tidak dibuka ke publik.
const relasiPublik = {
    category: { select: { id: true, name: true } },
    owner: { select: { id: true, name: true, role: true } },
};

// ---------- KATALOG (publik) ----------

export async function katalog({ search, categoryId, sort, page }) {
    const where = { status: 'AVAILABLE' };
    if (search) where.name = { contains: String(search) };
    if (Number(categoryId)) where.categoryId = Number(categoryId);

    const halaman = Math.max(1, Math.trunc(Number(page)) || 1);
    const total = await prisma.item.count({ where });
    const data = await prisma.item.findMany({
        where,
        include: relasiPublik,
        orderBy: URUTAN[sort] ?? URUTAN.terbaru,
        skip: (halaman - 1) * PER_HALAMAN,
        take: PER_HALAMAN,
    });
    return { data, meta: { total, halaman, totalHalaman: Math.max(1, Math.ceil(total / PER_HALAMAN)) } };
}

export async function detail(id) {
    const item = await prisma.item.findUnique({ where: { id }, include: relasiPublik });
    if (!item || !['AVAILABLE', 'MAINTENANCE'].includes(item.status)) {
        throw new AppError(404, 'Barang tidak ditemukan', 'NOT_FOUND');
    }
    const { adminNotes, ...publik } = item; // catatan Admin hanya untuk pemilik
    return publik;
}

export async function ketersediaan(id, { startDate, endDate }) {
    const item = await detail(id);
    const hasil = { stock: stokSiap(item), bookedDates: await cariJadwal(prisma, id) };
    if (startDate && endDate) {
        if (isNaN(new Date(startDate)) || isNaN(new Date(endDate))) {
            throw new AppError(422, 'Tanggal tidak valid', 'VALIDATION_ERROR');
        }
        hasil.remaining = await hitungSisa(prisma, item, startDate, endDate); // sisa unit di tanggal itu
    }
    return hasil;
}

// ---------- PEMILIK BARANG ----------

export async function barangSaya(ownerId) {
    const items = await prisma.item.findMany({
        where: { ownerId },
        orderBy: { id: 'desc' },
        include: {
            category: { select: { id: true, name: true } },
            bookingItems: {
                where: { booking: { status: { in: ['CONFIRMED', 'ONGOING', 'COMPLETED'] } } }, // yang sudah dibayar
                select: { pricePerDay: true, quantity: true, booking: { select: { durationDays: true } } },
            },
        },
    });
    // Pendapatan = harga saat dipesan x jumlah unit x lama sewa, dijumlahkan dari semua booking.
    return items.map(({ bookingItems, ...item }) => ({
        ...item,
        timesRented: bookingItems.length,
        income: bookingItems.reduce((jumlah, b) => jumlah + Number(b.pricePerDay) * b.quantity * b.booking.durationDays, 0),
    }));
}

export function ajukan(ownerId, input, file) {
    return buatBarang({ ...input, ownerId }, file); // status awal otomatis PENDING
}

export async function perbaiki(id, ownerId, input, file) {
    const item = await cariMilikSendiri(id, ownerId);
    if (!['PENDING', 'REJECTED'].includes(item.status)) {
        throw new AppError(409, 'Barang yang sudah disetujui tidak bisa diubah', 'STATUS_TIDAK_SESUAI');
    }
    return simpanPerubahan(item, { ...input, status: 'PENDING', adminNotes: null }, file); // kembali menunggu Admin
}

export async function tarik(id, ownerId) {
    const item = await cariMilikSendiri(id, ownerId);
    if (item.status === 'INACTIVE') {
        throw new AppError(409, 'Barang ini sudah ditarik', 'STATUS_TIDAK_SESUAI');
    }
    await pastikanTidakDisewa(id);
    return prisma.item.update({ where: { id }, data: { status: 'INACTIVE' } });
}

// ---------- ADMIN ----------

export function semua({ status }) {
    const daftarStatus = ['PENDING', 'APPROVED', 'REJECTED', 'AVAILABLE', 'MAINTENANCE', 'INACTIVE'];
    return prisma.item.findMany({
        where: daftarStatus.includes(status) ? { status } : {},
        orderBy: { id: 'desc' },
        include: {
            category: { select: { id: true, name: true } },
            owner: { select: { id: true, name: true, role: true, email: true, phone: true } },
        },
    });
}

// Barang milik Rentify sendiri. Barangnya sudah ada di tangan Admin, jadi langsung tersedia.
export function tambah(adminId, input, file) {
    return buatBarang({ ...input, ownerId: adminId, status: 'AVAILABLE', receivedAt: new Date() }, file);
}

// Harga di booking lama tidak ikut berubah, karena booking_items menyimpan harga saat dipesan.
export async function ubah(id, input, file) {
    const item = await cariDenganStatus(id, ['AVAILABLE', 'MAINTENANCE'], 'Hanya barang yang sudah diterima yang bisa diubah');
    await pastikanStokCukup(item, input);
    return simpanPerubahan(item, { ...input, status: statusDariStok(input) }, file);
}

export async function tinjau(id, { approved, adminNotes }) {
    await cariDenganStatus(id, ['PENDING'], 'Pengajuan ini sudah pernah ditinjau');
    return prisma.item.update({
        where: { id },
        data: { status: approved ? 'APPROVED' : 'REJECTED', adminNotes: adminNotes || null },
    });
}

// Barang fisik diantar pemilik. Admin boleh menolaknya kalau tidak sesuai foto atau rusak.
export async function terima(id, { accepted, condition, stock, adminNotes }) {
    const item = await cariDenganStatus(id, ['APPROVED'], 'Barang ini tidak sedang menunggu diantar');
    if (!accepted) {
        return prisma.item.update({ where: { id }, data: { status: 'REJECTED', adminNotes } });
    }
    return prisma.item.update({
        where: { id },
        data: {
            status: 'AVAILABLE',
            condition: condition || item.condition,
            stock: stock || item.stock, // jumlah yang benar-benar diantar
            adminNotes: adminNotes || null,
            receivedAt: new Date(),
        },
    });
}

export async function ubahStatus(id, status) {
    const item = await cariDenganStatus(id, ['AVAILABLE', 'MAINTENANCE', 'INACTIVE'], 'Hanya barang yang sudah diterima yang bisa diubah');
    // INACTIVE berarti berhenti disewakan. Untuk barang titipan, itu hak pemiliknya.
    const pemilik = await prisma.user.findUnique({ where: { id: item.ownerId } });
    if ([status, item.status].includes('INACTIVE') && pemilik.role !== 'ADMIN') {
        throw new AppError(409, 'Barang titipan hanya bisa ditarik oleh pemiliknya', 'BUKAN_MILIK_RENTIFY');
    }
    if (status === 'INACTIVE') {
        await pastikanTidakDisewa(id);
        return prisma.item.update({ where: { id }, data: { status } });
    }

    const { stock } = item;
    let { maintenanceStock } = item;
    if (status === 'MAINTENANCE') maintenanceStock = stock; // semua unit masuk perawatan
    else if (item.status !== 'INACTIVE') maintenanceStock = 0; // semua unit selesai dirawat
    return prisma.item.update({
        where: { id },
        data: { maintenanceStock, status: statusDariStok({ stock, maintenanceStock }) },
    });
}

// ---------- FUNGSI BANTU ----------

async function buatBarang(data, file) {
    if (!file) {
        throw new AppError(422, 'Foto barang wajib di-upload', 'VALIDATION_ERROR', { foto: 'Foto barang wajib di-upload' });
    }
    await pastikanKategoriAda(data.categoryId);
    const imageUrl = await simpanFoto(file);
    return prisma.item.create({ data: { ...data, imageUrl } });
}

// Foto boleh tidak dikirim. Kalau dikirim, foto lama dihapus dari folder.
async function simpanPerubahan(item, data, file) {
    await pastikanKategoriAda(data.categoryId);
    if (file) data.imageUrl = await simpanFoto(file);
    const hasil = await prisma.item.update({ where: { id: item.id }, data });
    if (file) await hapusFoto(item.imageUrl);
    return hasil;
}

// Barang baru disembunyikan dari katalog kalau semua unitnya sedang dirawat.
function statusDariStok(item) {
    return stokSiap(item) > 0 ? 'AVAILABLE' : 'MAINTENANCE';
}

// Stok tidak boleh dikurangi sampai lebih kecil dari unit yang sudah dibayar penyewa.
async function pastikanStokCukup(lama, baru) {
    if (stokSiap(baru) >= stokSiap(lama)) return;
    const jadwal = await cariJadwal(prisma, lama.id);
    const terpakai = puncakTerpakai(jadwal, hariIni(), '9999-12-31');
    if (stokSiap(baru) < terpakai) {
        throw new AppError(409, `Sisakan minimal ${terpakai} unit, karena sudah dibayar penyewa`, 'STOK_TERPAKAI', {
            stock: `Unit yang siap disewa minimal ${terpakai}`,
        });
    }
}

async function pastikanTidakDisewa(itemId) {
    const masihDisewa = await prisma.bookingItem.count({
        where: { itemId, booking: { status: { in: STATUS_MENGUNCI } } },
    });
    if (masihDisewa > 0) {
        throw new AppError(409, 'Barang masih punya jadwal sewa, belum bisa ditarik', 'MASIH_DISEWA');
    }
}

async function cariMilikSendiri(id, ownerId) {
    const item = await prisma.item.findUnique({ where: { id } });
    if (!item) throw new AppError(404, 'Barang tidak ditemukan', 'NOT_FOUND');
    if (item.ownerId !== ownerId) throw new AppError(403, 'Ini bukan barang milikmu', 'DILARANG');
    return item;
}

async function cariDenganStatus(id, statusBoleh, pesan) {
    const item = await prisma.item.findUnique({ where: { id } });
    if (!item) throw new AppError(404, 'Barang tidak ditemukan', 'NOT_FOUND');
    if (!statusBoleh.includes(item.status)) throw new AppError(409, pesan, 'STATUS_TIDAK_SESUAI');
    return item;
}

async function pastikanKategoriAda(categoryId) {
    const kategori = await prisma.category.findUnique({ where: { id: categoryId } });
    if (!kategori) {
        throw new AppError(422, 'Kategori tidak ditemukan', 'VALIDATION_ERROR', { categoryId: 'Kategori tidak ditemukan' });
    }
}
