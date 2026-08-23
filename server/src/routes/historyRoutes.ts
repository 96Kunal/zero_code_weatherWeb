import { Router } from 'express';
import { getHistory, addHistory, clearHistory } from '../controllers/historyController';
import { optionalAuth } from '../middleware/authMiddleware';

const router = Router();

router.use(optionalAuth);

router.get('/', getHistory);
router.post('/', addHistory);
router.delete('/', clearHistory);

export default router;
