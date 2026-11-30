import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { db } from '@/db/client';

export async function POST(req: NextRequest) {
  try {
    const { name, email, password, phone } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json({ error: 'Name, email, and password are required' }, { status: 400 });
    }

    if (String(password).length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters' }, { status: 400 });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const existing = await db.execute({
      sql: 'SELECT id FROM users WHERE LOWER(email) = ?',
      args: [normalizedEmail],
    });

    if (existing.rows.length > 0) {
      return NextResponse.json({ error: 'An account with this email already exists' }, { status: 409 });
    }

    const id = `usr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const passwordHash = await bcrypt.hash(String(password), 10);

    await db.execute({
      sql: `INSERT INTO users (id, name, email, role, phone, password_hash)
            VALUES (?, ?, ?, 'user', ?, ?)`,
      args: [id, String(name).trim(), normalizedEmail, String(phone || '').trim(), passwordHash],
    });

    return NextResponse.json(
      {
        user: {
          id,
          name: String(name).trim(),
          email: normalizedEmail,
          role: 'user',
          phone: String(phone || '').trim(),
          favorites: [],
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Register error:', error);
    return NextResponse.json({ error: 'Failed to register user' }, { status: 500 });
  }
}