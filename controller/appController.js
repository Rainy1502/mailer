import { createTestAccount, createTransport, getTestMessageUrl } from 'nodemailer';
import Mailgen from 'mailgen';

import { EMAIL, PASSWORD } from '../env.js';

/**
 * Kirim email menggunakan akun testing (Ethereal)
 * - Membuat akun testing
 * - Membuat transporter SMTP
 * - Mengirim email dan mengembalikan preview untuk development
 */
const signup = async (req, res) => {
    try {
        // buat akun testing Ethereal
        const testAccount = await createTestAccount();

        // buat transporter SMTP untuk Ethereal
        const transporter = createTransport({
            host: 'smtp.ethereal.email',
            port: 587,
            secure: false, // false untuk port selain 465
            auth: {
                user: testAccount.user, // user yang di-generate oleh Ethereal
                pass: testAccount.pass, // password yang di-generate
            },
        });

        const mailOptions = {
            from: '"Fattan" <fattan@example.com>', // alamat pengirim
            to: 'bar@example.com, baz@example.com', // penerima
            subject: 'Halo',
            text: 'Berhasil daftar akun.',
            html: '<b>Berhasil daftar akun.</b>',
        };

        // kirim email dan tunggu hasilnya
        const info = await transporter.sendMail(mailOptions);

        return res.status(201).json({
            msg: 'Anda akan menerima email (testing)',
            info: info.messageId,
            preview: getTestMessageUrl(info),
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Failed to send test email' });
    }
};

/**
 * Kirim email menggunakan akun Gmail (produksi/development nyata)
 * - Gunakan Mailgen untuk membuat isi email HTML
 * - Gunakan async/await untuk konsistensi
 */
const getbill = async (req, res) => {
    const { userEmail, userName } = req.body;

    try {
        // konfigurasi transporter Gmail
        const config = {
            service: 'gmail',
            auth: {
                user: EMAIL,
                pass: PASSWORD,
            },
        };

        const transporter = createTransport(config);

        // inisialisasi Mailgen untuk membangun isi email
        const mailGenerator = new Mailgen({
            theme: 'default',
            product: {
                name: 'Mailgen',
                link: 'https://mailgen.js/',
            },
        });

        // tentukan nama penerima:
        // - gunakan `userName` dari request body jika tersedia
        // - jika tidak, coba ekstrak dari bagian lokal alamat email (sebelum @)
        // Catatan: mengambil nama asli langsung dari akun Gmail penerima memerlukan
        // otorisasi OAuth dari pemilik akun (People API). Tidak mungkin dilakukan
        // hanya dari alamat email tanpa akses pemilik.
        const recipientName = userName || extractNameFromEmail(userEmail) || 'Pelanggan';

        // Siapkan data produk (dummy) dengan format mata uang Rupiah
        const currencyFormatter = new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        });

        const products = [
            { name: 'Power Supply 600W', description: 'Unit PSU berkualitas', priceValue: 350000 },
            { name: 'SSD 512GB', description: 'Solid State Drive NVMe', priceValue: 750000 },
            { name: 'RAM 8GB DDR4', description: 'Memory module 8GB', priceValue: 275000 },
        ];

        const tableData = products.map((p) => ({
            item: p.name,
            description: p.description,
            price: currencyFormatter.format(p.priceValue),
        }));

        const totalValue = products.reduce((sum, p) => sum + p.priceValue, 0);
        const formattedTotal = currencyFormatter.format(totalValue);

        // tambahkan baris total di bawah daftar item
        tableData.push({ item: 'Total', description: '', price: formattedTotal });

        const emailPayload = {
            body: {
                name: recipientName,
                intro: 'Tagihan komponen elektronik PC Anda telah siap.',
                table: {
                    data: tableData,
                },
                outro: 'Terima kasih, sampai bertemu kembali',
            },
        };

        const emailHtml = mailGenerator.generate(emailPayload);

        const mailOptions = {
            from: EMAIL,
            to: userEmail,
            subject: 'Test Tagihan Pembelian Komponen Elektronik PC Anda',
            html: emailHtml,
        };

        // kirim email dan tunggu hasilnya
        await transporter.sendMail(mailOptions);

        return res.status(201).json({ msg: 'Email tagihan berhasil dikirim' });
    } catch (error) {
        return res.status(500).json({ error });
    }
};

export default {
    signup,
    getbill,
};

/**
 * Ekstrak nama yang layak tampil dari bagian lokal alamat email.
 * Contoh: "john.doe123@example.com" -> "John Doe"
 */
function extractNameFromEmail(email) {
    if (!email || typeof email !== 'string') return '';
    const local = email.split('@')[0];
    // ganti pemisah umum dengan spasi dan hapus angka
    const cleaned = local.replace(/[._-]+/g, ' ').replace(/[0-9]/g, ' ').trim();
    if (!cleaned) return '';
    return cleaned
        .split(/\s+/)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
}