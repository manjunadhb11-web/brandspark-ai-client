import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import prisma from '../services/prisma';

export const getUsers = async (req: AuthRequest, res: Response) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        lastLogin: true,
        createdAt: true,
        _count: {
          select: { diagnoses: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

export const updateUserRole = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params as { id: string };
    const { role } = req.body;

    const user = await prisma.user.update({
      where: { id },
      data: { role }
    });

    // Audit log
    await prisma.auditLog.create({
      data: {
        action: 'UPDATE_USER_ROLE',
        userId: req.user.id,
        details: `Changed role of user ${user.email} to ${role}`,
        ipAddress: req.ip
      }
    });

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

export const toggleUserStatus = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params as { id: string };
    const { isActive } = req.body;

    const user = await prisma.user.update({
      where: { id },
      data: { isActive }
    });

    await prisma.auditLog.create({
      data: {
        action: isActive ? 'ENABLE_USER' : 'DISABLE_USER',
        userId: req.user.id,
        details: `${isActive ? 'Enabled' : 'Disabled'} user ${user.email}`,
        ipAddress: req.ip
      }
    });

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

export const deleteUser = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params as { id: string };
    
    // Prevent deleting self
    if (id === req.user.id) {
      return res.status(400).json({ message: 'Cannot delete yourself' });
    }

    const user = await prisma.user.delete({ where: { id } });

    await prisma.auditLog.create({
      data: {
        action: 'DELETE_USER',
        userId: req.user.id,
        details: `Deleted user ${user.email}`,
        ipAddress: req.ip
      }
    });

    res.json({ message: 'User deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};
