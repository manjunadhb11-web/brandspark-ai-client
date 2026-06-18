import { Router } from 'express';
import { submitFeedback } from '../controllers/feedback.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.post('/', authenticate as any, submitFeedback as any);

export default router;
