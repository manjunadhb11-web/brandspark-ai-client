import { Router } from 'express';
import { getAnalytics } from '../controllers/admin.controller';
import { getUsers, updateUserRole, toggleUserStatus, deleteUser } from '../controllers/admin.users.controller';
import { getDiagnoses, deleteDiagnosis, updateDiagnosisStatus } from '../controllers/admin.diagnoses.controller';
import { getFeedback, deleteFeedback, getAuditLogs, getPrompts, createPrompt, getSettings, updateSettings, getTemplates, createTemplate, deleteTemplate } from '../controllers/admin.system.controller';
import { authenticate, authorizeAdmin } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate as any, authorizeAdmin as any);

router.get('/analytics', getAnalytics as any);

router.get('/users', getUsers as any);
router.put('/users/:id/role', updateUserRole as any);
router.put('/users/:id/status', toggleUserStatus as any);
router.delete('/users/:id', deleteUser as any);

router.get('/diagnoses', getDiagnoses as any);
router.put('/diagnoses/:id/status', updateDiagnosisStatus as any);
router.delete('/diagnoses/:id', deleteDiagnosis as any);

router.get('/feedback', getFeedback as any);
router.delete('/feedback/:id', deleteFeedback as any);

router.get('/logs', getAuditLogs as any);

router.get('/prompts', getPrompts as any);
router.post('/prompts', createPrompt as any);

router.get('/templates', getTemplates as any);
router.post('/templates', createTemplate as any);
router.delete('/templates/:id', deleteTemplate as any);

router.get('/settings', getSettings as any);
router.post('/settings', updateSettings as any);

export default router;
