import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import prisma from '../services/prisma';

export const submitFeedback = async (req: AuthRequest, res: Response) => {
  try {
    const { diagnosisId, rating, comment } = req.body;

    const diagnosis = await prisma.diagnosis.findUnique({ where: { id: diagnosisId } });
    if (!diagnosis) {
      return res.status(404).json({ message: 'Diagnosis not found' });
    }

    if (diagnosis.userId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const existingFeedback = await prisma.feedback.findUnique({ where: { diagnosisId } });
    if (existingFeedback) {
      return res.status(400).json({ message: 'Feedback already submitted for this diagnosis' });
    }

    const feedback = await prisma.feedback.create({
      data: {
        diagnosisId,
        rating,
        comment,
      },
    });

    await prisma.diagnosis.update({
      where: { id: diagnosisId },
      data: { rating },
    });

    res.status(201).json(feedback);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};
