import express from 'express';
import { getPolicies, acknowledgePolicy, getComplianceIssues, reportComplianceIssue } from '../controllers/governanceController.js';
import { protect, requireRole } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/policies', getPolicies);
router.post('/policies/:id/acknowledge', acknowledgePolicy);
router.get('/compliance', getComplianceIssues);
router.post('/compliance', requireRole('Admin', 'ESG Manager'), reportComplianceIssue);

export default router;
