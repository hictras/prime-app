import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db/client';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 });
    }

    const result = await db.execute({
      sql: 'SELECT property_id FROM favorites WHERE user_id = ?',
      args: [userId],
    });

    const propertyIds = result.rows.map((row) => String(row.property_id));
    return NextResponse.json({ favorites: propertyIds });
  } catch (error) {
    console.error('Failed to fetch favorites:', error);
    return NextResponse.json({ error: 'Failed to fetch favorites' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { userId, propertyId } = await req.json();

    if (!userId || !propertyId) {
      return NextResponse.json({ error: 'userId and propertyId are required' }, { status: 400 });
    }

    const existing = await db.execute({
      sql: 'SELECT 1 FROM favorites WHERE user_id = ? AND property_id = ?',
      args: [userId, propertyId],
    });

    if (existing.rows.length > 0) {
      await db.execute({
        sql: 'DELETE FROM favorites WHERE user_id = ? AND property_id = ?',
        args: [userId, propertyId],
      });
      return NextResponse.json({ action: 'removed', propertyId });
    } else {
      await db.execute({
        sql: 'INSERT INTO favorites (user_id, property_id) VALUES (?, ?)',
        args: [userId, propertyId],
      });
      return NextResponse.json({ action: 'added', propertyId });
    }
  } catch (error) {
    console.error('Failed to toggle favorite:', error);
    return NextResponse.json({ error: 'Failed to toggle favorite' }, { status: 500 });
  }
}