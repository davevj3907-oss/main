import express from 'express';
import { getChallenges, joinChallenge, submitProgress, getLeaderboard } from '../controllers/challengeController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getChallenges);
router.post('/:id/join', joinChallenge);
router.post('/:id/progress', submitProgress);
router.get('/leaderboard', getLeaderboard);

export default router;
