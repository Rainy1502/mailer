import express from 'express';
import appRoute from './routes/route.js';

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 5000;

// parsing body JSON
app.use(express.json());

// rute aplikasi
app.use('/api', appRoute);

// mulai server dan tangani potensi error startup
const server = app.listen(PORT, () => {
    console.log(`Server berjalan di http://localhost:${PORT}`);
});

server.on('error', (err) => {
    console.error('Gagal memulai server:', err);
    process.exit(1);
});

export default app;