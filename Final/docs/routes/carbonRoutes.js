import express from 'express';
import { getTransactions, createTransaction, getFactors } from '../controllers/carbonController.js';
import { protect, requireRole } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/transactions', getTransactions);
router.post('/transactions', requireRole('Admin', 'ESG Manager', 'Employee'), createTransaction);
router.get('/factors', getFactors);

export default router;
