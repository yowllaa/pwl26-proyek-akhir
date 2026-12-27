// PENGUJIAN UNIT: fungsi tanggal, tanpa database.
import { describe, expect, it } from 'vitest';
import { hitungDurasi, puncakTerpakai, tanggalBentrok } from '../src/utils/tanggal.js';

describe('hitungDurasi', () => {
    it('ikut menghitung tanggal kembali', () => {
        expect(hitungDurasi('2026-01-10', '2026-01-12')).toBe(3);
    });
    it('menghitung 1 hari kalau diambil dan dikembalikan di hari yang sama', () => {
        expect(hitungDurasi('2026-01-10', '2026-01-10')).toBe(1);
    });
    it('benar saat melewati pergantian bulan', () => {
        expect(hitungDurasi('2026-01-30', '2026-02-02')).toBe(4);
    });
});

describe('tanggalBentrok', () => {
    const [mulai, selesai] = ['2026-01-10', '2026-01-12']; // jadwal yang sudah ada

    it('bentrok kalau rentangnya bertumpuk', () => {
        expect(tanggalBentrok('2026-01-11', '2026-01-15', mulai, selesai)).toBe(true);
    });
    it('bentrok kalau mulai tepat di hari pengembalian', () => {
        expect(tanggalBentrok('2026-01-12', '2026-01-14', mulai, selesai)).toBe(true);
    });
    it('tidak bentrok kalau mulai sehari setelahnya', () => {
        expect(tanggalBentrok('2026-01-13', '2026-01-14', mulai, selesai)).toBe(false);
    });
    it('tidak bentrok kalau selesai sehari sebelumnya', () => {
        expect(tanggalBentrok('2026-01-08', '2026-01-09', mulai, selesai)).toBe(false);
    });
});

describe('puncakTerpakai', () => {
    const jadwal = [
        { startDate: '2026-01-10', endDate: '2026-01-12', quantity: 2 },
        { startDate: '2026-01-12', endDate: '2026-01-14', quantity: 1 },
        { startDate: '2026-01-15', endDate: '2026-01-16', quantity: 2 },
    ];

    it('menjumlahkan unit yang dipakai pada hari yang sama', () => {
        expect(puncakTerpakai(jadwal, '2026-01-11', '2026-01-13')).toBe(3); // tanggal 12: 2 + 1
    });
    it('tidak menjumlahkan booking yang harinya berbeda', () => {
        expect(puncakTerpakai(jadwal, '2026-01-13', '2026-01-16')).toBe(2); // bukan 1 + 2
    });
    it('nol kalau tidak ada booking', () => {
        expect(puncakTerpakai(jadwal, '2026-01-20', '2026-01-22')).toBe(0);
    });
});
