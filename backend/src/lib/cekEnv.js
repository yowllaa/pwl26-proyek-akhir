// Membaca .env dan memastikan isinya lengkap sebelum bagian lain berjalan.
import 'dotenv/config';

for (const nama of ['DATABASE_URL', 'JWT_SECRET']) {
    if (!process.env[nama]) {
        console.error(`${nama} belum diisi. Salin .env.example menjadi .env, lalu sesuaikan isinya.`);
        process.exit(1);
    }
}
