// Error buatan sendiri yang membawa status HTTP dan kode.
// detail berisi pesan per kolom form, misalnya { email: 'Email wajib diisi' }.
export class AppError extends Error {
    constructor(status, pesan, kode, detail) {
        super(pesan);
        this.status = status;
        this.kode = kode;
        this.detail = detail;
    }
}
