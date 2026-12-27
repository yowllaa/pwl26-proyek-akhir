import multer from 'multer';
import { AppError } from '../utils/AppError.js';
import { JENIS_FOTO } from '../utils/foto.js';

const tolak = (pesan) => new AppError(422, pesan, 'VALIDATION_ERROR', { foto: pesan });

// Foto ditahan dulu di memori. Baru disimpan ke folder setelah data lainnya terbukti benar.
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
    fileFilter: (req, file, lanjut) => {
        if (JENIS_FOTO[file.mimetype]) return lanjut(null, true);
        lanjut(tolak('Foto harus berupa JPG, PNG, atau WebP'));
    },
}).single('foto'); // "foto" adalah nama kolom di form

// Membaca form yang berisi file. Teksnya masuk ke req.body, fotonya ke req.file.
export function uploadFoto(req, res, next) {
    upload(req, res, (err) => {
        if (!err || err instanceof AppError) return next(err);
        if (err.code === 'LIMIT_FILE_SIZE') return next(tolak('Ukuran foto maksimal 5 MB'));
        next(new AppError(400, 'Foto gagal dibaca', 'UPLOAD_GAGAL'));
    });
}
