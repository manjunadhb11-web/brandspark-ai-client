import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import prisma from '../services/prisma';

// ----------------------------------------------------------------------
// FEEDBACK
// ----------------------------------------------------------------------
export const getFeedback = async (req: AuthRequest, res: Response) => {
  try {
    const feedback = await prisma.feedback.findMany({
      include: {
        diagnosis: {
          select: { companyName: true, industry: true, user: { select: { email: true } } }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(feedback);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

export const deleteFeedback = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params as { id: string };
    await prisma.feedback.delete({ where: { id } });
    
    await prisma.auditLog.create({
      data: {
        action: 'DELETE_FEEDBACK',
        userId: req.user.id,
        details: `Deleted feedback ${id}`,
        ipAddress: req.ip
      }
    });
    res.json({ message: 'Deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

// ----------------------------------------------------------------------
// AUDIT LOGS
// ----------------------------------------------------------------------
export const getAuditLogs = async (req: AuthRequest, res: Response) => {
  try {
    const logs = await prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 200 // Limit to last 200 for now
    });
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

// ----------------------------------------------------------------------
// PROMPTS
// ----------------------------------------------------------------------
export const getPrompts = async (req: AuthRequest, res: Response) => {
  try {
    const prompts = await prisma.promptVersion.findMany({
      orderBy: { id: 'desc' }
    });
    res.json(prompts);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

export const createPrompt = async (req: AuthRequest, res: Response) => {
  try {
    const { content, isLive } = req.body;
    
    if (isLive) {
      // Set all other prompts to not live
      await prisma.promptVersion.updateMany({
        where: { isLive: true },
        data: { isLive: false }
      });
    }

    const prompt = await prisma.promptVersion.create({
      data: { content, isLive }
    });

    await prisma.auditLog.create({
      data: {
        action: 'CREATE_PROMPT',
        userId: req.user.id,
        details: `Created prompt version ${prompt.id}`,
        ipAddress: req.ip
      }
    });

    res.json(prompt);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

// ----------------------------------------------------------------------
// SETTINGS
// ----------------------------------------------------------------------
export const getSettings = async (req: AuthRequest, res: Response) => {
  try {
    const settings = await prisma.systemSetting.findMany();
    // Convert to simple key-value object
    const kv: Record<string, string> = {};
    settings.forEach(s => kv[s.key] = s.value);
    res.json(kv);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

export const updateSettings = async (req: AuthRequest, res: Response) => {
  try {
    const settingsObj = req.body;
    
    for (const key of Object.keys(settingsObj)) {
      await prisma.systemSetting.upsert({
        where: { key },
        update: { value: settingsObj[key] },
        create: { key, value: settingsObj[key] }
      });
    }

    await prisma.auditLog.create({
      data: {
        action: 'UPDATE_SETTINGS',
        userId: req.user.id,
        details: `Updated system settings`,
        ipAddress: req.ip
      }
    });

    res.json({ message: 'Settings updated' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

// ----------------------------------------------------------------------
// TEMPLATES
// ----------------------------------------------------------------------
export const getTemplates = async (req: AuthRequest, res: Response) => {
  try {
    const templates = await prisma.template.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json(templates);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

export const createTemplate = async (req: AuthRequest, res: Response) => {
  try {
    const { name, industry, description } = req.body;
    const template = await prisma.template.create({
      data: { name, industry, description }
    });

    await prisma.auditLog.create({
      data: {
        action: 'CREATE_TEMPLATE',
        userId: req.user.id,
        details: `Created template: ${name}`,
        ipAddress: req.ip
      }
    });

    res.json(template);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

export const deleteTemplate = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params as { id: string };
    await prisma.template.delete({ where: { id } });

    await prisma.auditLog.create({
      data: {
        action: 'DELETE_TEMPLATE',
        userId: req.user.id,
        details: `Deleted template ${id}`,
        ipAddress: req.ip
      }
    });

    res.json({ message: 'Template deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};
