// Merangkai middleware dan semua rute. Dipisah dari index.js supaya bisa diuji tanpa menyalakan server.
import './lib/cekEnv.js';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import authRoutes from './routes/auth.routes.js';
import categoryRoutes from './routes/category.routes.js';
import itemRoutes from './routes/item.routes.js';
import bookingRoutes from './routes/booking.routes.js';
import userRoutes from './routes/user.routes.js';
import adminRoutes from './routes/admin.routes.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';
import { FOLDER_FOTO } from './utils/foto.js';

const app = express();
app.set('trust proxy', 1); // di hosting, alamat IP asli dikirim lewat satu proxy

app.use(helmet()); // header keamanan
app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' }));
app.use(express.json()); // mengubah body JSON menjadi req.body

// Membuka folder foto ke publik. Header ini mengizinkan front end di alamat lain menampilkan fotonya.
app.use('/uploads', express.static(FOLDER_FOTO, {
    setHeaders: (res) => res.set('Cross-Origin-Resource-Policy', 'cross-origin'),
}));

app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFound); // alamat yang tidak dikenal
app.use(errorHandler); // harus paling akhir

export default app;
