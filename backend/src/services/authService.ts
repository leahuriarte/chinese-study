import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { Prisma } from '@prisma/client';
import prisma from '../db.js';
import { seedVocabForUser } from './vocabSeedService.js';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'your-refresh-secret-change-in-production';

export interface RegisterData {
  username: string;
  password: string;
}

export interface LoginData {
  username: string;
  password: string;
}

const defaultSettings = {
  dailyNewCards: 20,
  dailyReviewLimit: 100,
  preferredQuizModes: ['hanzi_to_pinyin'],
  showPinyinTones: 'marks',
  characterSet: 'simplified',
  theme: {
    presetId: 'china-blue',
    primaryColor: '#1d4ed8',
    secondaryColor: '#f8fbff',
  },
  writing: {
    penStyle: 'smooth',
    brushSensitivity: 75,
  },
};

export const authService = {
  async register(data: RegisterData) {
    const { username, password } = data;

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { username },
    });

    if (existingUser) {
      throw new Error('User already exists');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create user with default settings
    const user = await prisma.user.create({
      data: {
        username,
        passwordHash,
        settings: defaultSettings,
      },
      select: {
        id: true,
        username: true,
        createdAt: true,
        settings: true,
      },
    });

    // Seed Integrated Chinese vocabulary for the new user
    try {
      await seedVocabForUser(user.id);
    } catch (error) {
      console.error('Failed to seed vocabulary for new user:', error);
      // Don't fail registration if vocab seeding fails
    }

    // Generate tokens
    const accessToken = jwt.sign({ userId: user.id }, JWT_SECRET, {
      expiresIn: '1d',
    });

    const refreshToken = jwt.sign({ userId: user.id }, JWT_REFRESH_SECRET, {
      expiresIn: '7d',
    });

    return {
      user,
      accessToken,
      refreshToken,
    };
  },

  async login(data: LoginData) {
    const { username, password } = data;

    // Find user
    const user = await prisma.user.findUnique({
      where: { username },
    });

    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.passwordHash);

    if (!isValidPassword) {
      throw new Error('Invalid credentials');
    }

    // Reconcile textbook vocabulary for existing accounts as well as new ones.
    // This repairs cards missed by older Hanzi-only deduplication without making
    // a seed failure prevent the user from signing in.
    let currentSettings = user.settings;
    try {
      await seedVocabForUser(user.id);
      const refreshedUser = await prisma.user.findUnique({
        where: { id: user.id },
        select: { settings: true },
      });
      if (refreshedUser) currentSettings = refreshedUser.settings;
    } catch (error) {
      console.error('Failed to reconcile vocabulary during login:', error);
    }

    // Generate tokens
    const accessToken = jwt.sign({ userId: user.id }, JWT_SECRET, {
      expiresIn: '1d',
    });

    const refreshToken = jwt.sign({ userId: user.id }, JWT_REFRESH_SECRET, {
      expiresIn: '7d',
    });

    return {
      user: {
        id: user.id,
        username: user.username,
        createdAt: user.createdAt,
        settings: currentSettings,
      },
      accessToken,
      refreshToken,
    };
  },

  async getMe(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        createdAt: true,
        settings: true,
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    return user;
  },

  async updateSettings(userId: string, settingsPatch: Prisma.JsonObject) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { settings: true },
    });

    if (!user) {
      throw new Error('User not found');
    }

    const currentSettings =
      typeof user.settings === 'object' && user.settings !== null && !Array.isArray(user.settings)
        ? (user.settings as Prisma.JsonObject)
        : {};

    return prisma.user.update({
      where: { id: userId },
      data: {
        settings: {
          ...currentSettings,
          ...settingsPatch,
        },
      },
      select: {
        id: true,
        username: true,
        createdAt: true,
        settings: true,
      },
    });
  },

  async refreshToken(refreshToken: string) {
    try {
      const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET) as { userId: string };

      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        select: {
          id: true,
          username: true,
          createdAt: true,
          settings: true,
        },
      });

      if (!user) {
        throw new Error('User not found');
      }

      const accessToken = jwt.sign({ userId: user.id }, JWT_SECRET, {
        expiresIn: '1d',
      });

      return {
        user,
        accessToken,
      };
    } catch (error) {
      throw new Error('Invalid refresh token');
    }
  },
};
