import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import prisma from '../services/prisma';

export const getAnalytics = async (req: AuthRequest, res: Response) => {
  try {
    const totalDiagnoses = await prisma.diagnosis.count();
    const totalUsers = await prisma.user.count();
    
    const feedbackStats = await prisma.feedback.aggregate({
      _avg: { rating: true },
    });
    
    const industries = await prisma.diagnosis.groupBy({
      by: ['industry'],
      _count: { industry: true },
      orderBy: { _count: { industry: 'desc' } },
      take: 5,
    });

    const allUsers = await prisma.user.findMany({ select: { createdAt: true } });
    
    // Group users by month for YTD growth
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const growthMap: Record<string, number> = {};
    const currentYear = new Date().getFullYear();
    
    // Initialize current year months up to current month to 0
    const currentMonth = new Date().getMonth();
    for (let i = 0; i <= currentMonth; i++) {
      growthMap[monthNames[i]] = 0;
    }

    allUsers.forEach(u => {
      const d = new Date(u.createdAt);
      if (d.getFullYear() === currentYear) {
        const m = monthNames[d.getMonth()];
        if (growthMap[m] !== undefined) {
          growthMap[m]++;
        }
      }
    });

    // Convert to cumulative growth
    let cumulative = 0;
    const userGrowth = Object.keys(growthMap).map(name => {
      cumulative += growthMap[name];
      return { name, users: cumulative };
    });

    res.json({
      totalDiagnoses,
      totalUsers,
      averageRating: feedbackStats._avg.rating || 0,
      topIndustries: industries,
      userGrowth
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};
