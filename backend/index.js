// Titik awal back end: menyalakan server.
import app from './src/app.js';

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Server Rentify jalan di http://localhost:${port}`));
