import { Router } from 'express';
import { getHistory, getDiagnosisById, deleteDiagnosis, generateDiagnosis } from '../controllers/diagnosis.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate as any);

router.post('/generate', generateDiagnosis as any);
router.get('/history', getHistory as any);
router.get('/:id', getDiagnosisById as any);
router.delete('/:id', deleteDiagnosis as any);

export default router;
