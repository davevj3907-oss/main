import express from 'express';
import { getSummary, getDepartmentRanking } from '../controllers/dashboardController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/summary', getSummary);
router.get('/department-ranking', getDepartmentRanking);

export default router;
