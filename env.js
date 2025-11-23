// Muat variabel lingkungan dari file .env (jika ada)
import dotenv from 'dotenv';

dotenv.config();

// Ekspor konfigurasi email. Jika tidak tersedia, gunakan string kosong sebagai fallback
// dan tampilkan peringatan agar developer menyadari konfigurasi yang hilang.
export const EMAIL = process.env.EMAIL;
export const PASSWORD = process.env.PASSWORD;

if (!EMAIL || !PASSWORD) {
	if (process.env.NODE_ENV === 'production') {
		console.error('ERROR: EMAIL atau PASSWORD belum diset di environment. Aplikasi tidak dapat berjalan tanpa kredensial email di production.');
		process.exit(1);
	} else {
		console.warn('Peringatan: EMAIL atau PASSWORD belum diset di environment.\n' +
			'Jika Anda menggunakan Gmail untuk pengiriman nyata, set variabel lingkungan EMAIL dan PASSWORD.');
	}
}