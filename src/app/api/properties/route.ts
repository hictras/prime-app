import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db/client';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const includeAll = searchParams.get('all') === 'true';

    const result = includeAll
      ? await db.execute('SELECT * FROM properties ORDER BY created_at DESC')
      : await db.execute("SELECT * FROM properties WHERE status = 'Approved' ORDER BY created_at DESC");

    return NextResponse.json(result.rows);
  } catch (error: any) {
    console.error('Failed to fetch properties:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to fetch properties' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const id = `PROP-${Math.floor(104 + Math.random() * 900)}`;
    const status = body.role === 'admin' ? 'Approved' : 'Pending';

    const imagesList: Array<{ url: string; key: string }> =
      Array.isArray(body.images) && body.images.length > 0
        ? body.images
        : body.image_url
        ? [{ url: body.image_url, key: body.image_key || '' }]
        : [];

    const coverUrl = imagesList[0]?.url || body.image_url || '';
    const coverKey = imagesList[0]?.key || body.image_key || '';

    const amenitiesList: string[] = Array.isArray(body.amenities)
      ? body.amenities.map((a: unknown) => String(a))
      : [];

    const lat =
      body.latitude !== null && body.latitude !== undefined && body.latitude !== ''
        ? Number(body.latitude)
        : null;
    const lng =
      body.longitude !== null && body.longitude !== undefined && body.longitude !== ''
        ? Number(body.longitude)
        : null;

    const listingType = String(body.listing_type || 'For Sale').trim();
    const rentPeriod =
      listingType === 'For Rent' ? String(body.rent_period || 'Per Month').trim() : '';
    const brokerCommission =
      body.broker_commission !== undefined && body.broker_commission !== ''
        ? Number(body.broker_commission)
        : 2.5;
    const availability = String(body.availability || 'Available').trim();

    await db.execute({
      sql: `INSERT INTO properties
            (id, title, description, price, listing_type, rent_period, broker_commission, availability, muhafaza, district, city, street, plot_number, floor, latitude, longitude, amenities_json, category, bedrooms, bathrooms, area, image_url, image_key, images_json, broker_id, broker_name, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        id,
        body.title,
        body.description,
        Number(body.price),
        listingType,
        rentPeriod,
        brokerCommission,
        availability,
        String(body.muhafaza || '').trim(),
        String(body.district || '').trim(),
        String(body.city || '').trim(),
        String(body.street || '').trim(),
        String(body.plot_number || '').trim(),
        String(body.floor || '').trim(),
        lat,
        lng,
        JSON.stringify(amenitiesList),
        body.category,
        Number(body.bedrooms ?? 0),
        Number(body.bathrooms ?? 0),
        Number(body.area ?? 0),
        coverUrl,
        coverKey,
        JSON.stringify(imagesList),
        body.brokerId,
        body.brokerName,
        status,
      ],
    });

    return NextResponse.json({ id, status }, { status: 201 });
  } catch (error: any) {
    console.error('Failed to create property:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to create property' },
      { status: 500 }
    );
  }
}