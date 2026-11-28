import { NextRequest, NextResponse } from 'next/server';
import { findUserByEmail, createUser } from '@/lib/dataService';
import { hashPassword, signToken } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const { name, email, password } = await request.json();

    if (!name || !email || !password) {
      return NextResponse.json({ error: 'Name, email and password are required' }, { status: 400 });
    }

    const existing = await findUserByEmail(email);
    if (existing) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 409 });
    }

    const hashedPassword = await hashPassword(password);
    const newUser = await createUser({
      name,
      email,
      password: hashedPassword,
      role: 'traveler',
      preferred_language: 'en'
    });

    const token = signToken(newUser);
    const { password: _, ...userWithoutPassword } = newUser;

    const response = NextResponse.json({
      message: 'Registration successful',
      user: userWithoutPassword
    });

    response.cookies.set({
      name: 'tripnest_token',
      value: token,
      httpOnly: true,
      path: '/',
      maxAge: 7 * 24 * 60 * 60,
      sameSite: 'lax'
    });

    return response;
  } catch (error) {
    console.error('Register error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
