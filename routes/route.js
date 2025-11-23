import { Router } from 'express';
import appController from '../controller/appController.js';

const router = Router();
const { signup, getbill } = appController;

// Rute HTTP
// POST  /api/user/signup   -> kirim email testing (Ethereal)
// POST  /api/product/getbill -> kirim email tagihan ke alamat `userEmail` pada body
router.post('/user/signup', signup);
router.post('/product/getbill', getbill);

export default router;