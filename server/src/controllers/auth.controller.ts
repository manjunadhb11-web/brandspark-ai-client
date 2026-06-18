import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import prisma from '../services/prisma';

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// ─── Helper: sign JWT ─────────────────────────────────────────────────────────
const signToken = (user: { id: string; role: string }) =>
  jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET || 'secret', {
    expiresIn: '7d',
  });

// ─── Register ────────────────────────────────────────────────────────────────
export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, password, role } = req.body;

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Auto-promote admin emails (configurable via env)
    const adminEmails = (process.env.ADMIN_EMAILS || 'admin@brandsparkx.com')
      .split(',')
      .map(e => e.trim().toLowerCase());
    const assignedRole = adminEmails.includes(email.toLowerCase()) ? 'ADMIN' : (role || 'USER');

    const user = await prisma.user.create({
      data: { name, email, password: hashedPassword, role: assignedRole, provider: 'email' },
    });

    const token = signToken(user);
    res.status(201).json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role, avatarUrl: user.avatarUrl },
      token,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

// ─── Login ───────────────────────────────────────────────────────────────────
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.password) {
      return res.status(400).json({ message: 'Invalid credentials. Did you sign in with Google?' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Update last login
    await prisma.user.update({ where: { id: user.id }, data: { lastLogin: new Date() } });

    const token = signToken(user);
    res.json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role, avatarUrl: user.avatarUrl },
      token,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

// ─── Google OAuth ─────────────────────────────────────────────────────────────
export const googleAuth = async (req: Request, res: Response) => {
  try {
    const { credential } = req.body;

    if (!credential) {
      return res.status(400).json({ message: 'Google credential is required' });
    }

    if (!process.env.GOOGLE_CLIENT_ID) {
      return res.status(500).json({ message: 'Google OAuth is not configured on the server. Add GOOGLE_CLIENT_ID to .env' });
    }

    // Verify the Google ID token
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    if (!payload || !payload.email) {
      return res.status(400).json({ message: 'Invalid Google token' });
    }

    const { email, name, picture, sub: googleId } = payload;

    // Auto-promote admin emails
    const adminEmails = (process.env.ADMIN_EMAILS || 'admin@brandsparkx.com')
      .split(',')
      .map(e => e.trim().toLowerCase());
    const assignedRole = adminEmails.includes(email.toLowerCase()) ? 'ADMIN' : 'USER';

    // Find or create user
    let user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      // New user via Google — create account (no password)
      user = await prisma.user.create({
        data: {
          name: name || email.split('@')[0],
          email,
          password: null,
          provider: 'google',
          avatarUrl: picture || null,
          role: assignedRole,
        },
      });
    } else {
      // Existing user — update avatar & last login
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          avatarUrl: picture || user.avatarUrl,
          lastLogin: new Date(),
          // If they previously registered with email, link their Google account
          provider: user.provider === 'email' ? 'email' : 'google',
        },
      });
    }

    const token = signToken(user);
    res.json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role, avatarUrl: user.avatarUrl },
      token,
    });
  } catch (error: any) {
    console.error('Google auth error:', error);
    if (error.message?.includes('Token used too late') || error.message?.includes('Invalid token')) {
      return res.status(401).json({ message: 'Google token expired or invalid. Please try again.' });
    }
    res.status(500).json({ message: 'Google authentication failed', error: error.message });
  }
};
