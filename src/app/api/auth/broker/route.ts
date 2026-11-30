import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { db } from '@/db/client';

export async function POST(req: NextRequest) {
  try {
    const { adminId, name, email, password, phone } = await req.json();

    if (!adminId || !name || !email || !password) {
      return NextResponse.json(
        { error: 'Admin ID, broker name, email, and password are required' },
        { status: 400 }
      );
    }

    // Verify caller is an existing admin in Turso
    const adminCheck = await db.execute({
      sql: "SELECT id FROM users WHERE id = ? AND role = 'admin'",
      args: [String(adminId)],
    });

    if (adminCheck.rows.length === 0) {
      return NextResponse.json({ error: 'Only admins can create broker accounts' }, { status: 403 });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await db.execute({
      sql: 'SELECT id FROM users WHERE LOWER(email) = ?',
      args: [normalizedEmail],
    });

    if (existing.rows.length > 0) {
      return NextResponse.json({ error: 'An account with this email already exists' }, { status: 409 });
    }

    const id = `brk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const passwordHash = await bcrypt.hash(String(password), 10);

    await db.execute({
      sql: `INSERT INTO users (id, name, email, role, phone, password_hash)
            VALUES (?, ?, ?, 'broker', ?, ?)`,
      args: [id, String(name).trim(), normalizedEmail, String(phone || '').trim(), passwordHash],
    });

    return NextResponse.json(
      {
        broker: {
          id,
          name: String(name).trim(),
          email: normalizedEmail,
          role: 'broker',
          phone: String(phone || '').trim(),
          favorites: [],
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create broker error:', error);
    return NextResponse.json({ error: 'Failed to create broker account' }, { status: 500 });
  }
}