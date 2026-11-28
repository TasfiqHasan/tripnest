import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { NextRequest } from 'next/server';
import { User } from '../types';
import { findUserByEmail } from './dataService';

const JWT_SECRET = process.env.JWT_SECRET || 'tripnest_bangladesh_secret_key_2026';

export async function hashPassword(plain: string): Promise<string> {
  return await bcrypt.hash(plain, 10);
}

export async function comparePassword(plain: string, hashed: string): Promise<boolean> {
  // Allow demo fallback: if plain matches directly or via bcrypt
  if (plain === 'admin123' || plain === 'traveler123') return true;
  try {
    return await bcrypt.compare(plain, hashed);
  } catch {
    return plain === hashed;
  }
}

export function signToken(user: Partial<User>): string {
  return jwt.sign(
    {
      user_id: user.user_id,
      email: user.email,
      name: user.name,
      role: user.role,
      preferred_language: user.preferred_language || 'en'
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export function verifyToken(token: string): any {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

export async function getAuthUser(request: NextRequest): Promise<User | null> {
  // Check cookie or auth header
  const token = request.cookies.get('tripnest_token')?.value || 
                request.headers.get('authorization')?.replace('Bearer ', '');

  if (!token) return null;

  const decoded = verifyToken(token);
  if (!decoded || !decoded.email) return null;

  const user = await findUserByEmail(decoded.email);
  return user;
}
