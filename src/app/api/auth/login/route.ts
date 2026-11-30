import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { db } from '@/db/client';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const result = await db.execute({
      sql: 'SELECT id, name, email, role, phone, password_hash FROM users WHERE LOWER(email) = ?',
      args: [normalizedEmail],
    });

    const user = result.rows[0] as unknown as
      | {
          id: string;
          name: string;
          email: string;
          role: 'broker' | 'admin' | 'user';
          phone?: string;
          password_hash?: string;
        }
      | undefined;

    if (!user || !user.password_hash) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
    }

    const isValid = await bcrypt.compare(String(password), String(user.password_hash));
    if (!isValid) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
    }

    const favResult = await db.execute({
      sql: 'SELECT property_id FROM favorites WHERE user_id = ?',
      args: [user.id],
    });

    const favorites = favResult.rows
      .map((r) => String((r as unknown as { property_id?: unknown }).property_id ?? ''))
      .filter(Boolean);

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone ?? '',
        favorites,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json({ error: 'Authentication failed' }, { status: 500 });
  }
}