// Menyimpan dan menghapus file foto di folder uploads.
import { mkdir, unlink, writeFile } from 'node:fs/promises';

export const FOLDER_FOTO = 'uploads';

// Jenis file yang diterima beserta akhiran namanya.
export const JENIS_FOTO = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

// Mengembalikan alamat foto, misalnya "/uploads/1766640000000-123.jpg". Alamat ini yang masuk ke database.
export async function simpanFoto(file) {
    await mkdir(FOLDER_FOTO, { recursive: true }); // buat foldernya kalau belum ada
    const angkaAcak = Math.round(Math.random() * 1e9);
    const nama = `${Date.now()}-${angkaAcak}${JENIS_FOTO[file.mimetype]}`; // nama asli dari pengguna tidak dipakai
    await writeFile(`${FOLDER_FOTO}/${nama}`, file.buffer);
    return `/${FOLDER_FOTO}/${nama}`;
}

export async function hapusFoto(alamat) {
    if (!alamat.startsWith(`/${FOLDER_FOTO}/`)) return; // foto contoh di folder asset jangan dihapus
    await unlink(alamat.slice(1)).catch(() => {}); // abaikan kalau filenya memang sudah tidak ada
}
