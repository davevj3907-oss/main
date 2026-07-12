import express from 'express';
import { exportReport } from '../controllers/reportController.js';
import { protect, requireRole } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.get('/export', requireRole('Admin', 'ESG Manager'), exportReport);

export default router;
