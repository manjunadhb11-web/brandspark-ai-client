import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import prisma from '../services/prisma';

export const getDiagnoses = async (req: AuthRequest, res: Response) => {
  try {
    const diagnoses = await prisma.diagnosis.findMany({
      include: {
        user: { select: { name: true, email: true } },
        feedback: true
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(diagnoses);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

export const deleteDiagnosis = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params as { id: string };
    
    // Check if it exists
    const diagnosis = await prisma.diagnosis.findUnique({ where: { id } });
    if (!diagnosis) return res.status(404).json({ message: 'Not found' });

    // Delete feedback if exists
    await prisma.feedback.deleteMany({ where: { diagnosisId: id } });
    
    // Delete diagnosis
    await prisma.diagnosis.delete({ where: { id } });

    await prisma.auditLog.create({
      data: {
        action: 'DELETE_DIAGNOSIS',
        userId: req.user.id,
        details: `Deleted diagnosis ${id} for company ${diagnosis.companyName}`,
        ipAddress: req.ip
      }
    });

    res.json({ message: 'Diagnosis deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

// Regenerate will be complex because we need to call AI again, so we can expose an endpoint that updates the status for now
export const updateDiagnosisStatus = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params as { id: string };
    const { status } = req.body;

    const diagnosis = await prisma.diagnosis.update({
      where: { id },
      data: { status }
    });

    res.json(diagnosis);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};
