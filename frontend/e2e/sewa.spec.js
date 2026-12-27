// Alur utama: daftar akun, pilih barang, booking, lalu bayar.
import { expect, test } from '@playwright/test'

test('pengguna baru bisa menyewa barang sampai lunas', async ({ page }) => {
  // Tanggal dibuat acak supaya test bisa dijalankan berkali-kali tanpa bentrok.
  const selisih = 30 + Math.floor(Math.random() * 600)
  const tanggal = new Date(Date.now() + selisih * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)

  await page.goto('/daftar')
  await page.getByLabel('Nama lengkap').fill('Penyewa Uji')
  await page.getByLabel('Email').fill(`penyewa-${Date.now()}@uji.test`)
  await page.getByLabel('Password').fill('rahasia123')
  await page.getByRole('button', { name: 'Daftar' }).click()

  await page.getByRole('link', { name: /Trekking Pole Biru/ }).click()
  await page.getByLabel('Tanggal ambil').fill(tanggal)
  await page.getByLabel('Tanggal kembali').fill(tanggal)
  await expect(page.getByText('1 unit × 1 hari')).toBeVisible()
  await page.getByRole('button', { name: 'Tambah', exact: true }).click()
  await expect(page.getByText('2 unit × 1 hari')).toBeVisible()
  await page.getByRole('button', { name: 'Masukkan ke keranjang' }).click()
  await page.getByRole('link', { name: 'Sudah masuk, buka keranjang' }).click()

  await page.getByRole('button', { name: 'Buat booking' }).click()
  await expect(page.getByText('Belum dibayar')).toBeVisible()

  await page.getByRole('button', { name: 'Bayar', exact: true }).click()
  await page.getByRole('button', { name: 'Bayar sekarang' }).click()
  await expect(page.getByText('Siap diambil')).toBeVisible()
})
