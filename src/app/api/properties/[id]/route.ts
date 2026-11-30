import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db/client';
import { deletePropertyImageFromR2 } from '@/lib/r2';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();

    // Quick status-only or availability-only updates
    if (Object.keys(body).length === 1 && body.status !== undefined) {
      await db.execute({
        sql: 'UPDATE properties SET status = ? WHERE id = ?',
        args: [String(body.status), id],
      });
      return NextResponse.json({ updated: id });
    }

    if (Object.keys(body).length === 1 && body.availability !== undefined) {
      await db.execute({
        sql: 'UPDATE properties SET availability = ? WHERE id = ?',
        args: [String(body.availability), id],
      });
      return NextResponse.json({ updated: id });
    }

    // Full property edit
    const imagesList: Array<{ url: string; key: string }> = Array.isArray(body.images)
      ? body.images
      : [];

    // Delete any R2 images that the broker removed during editing
    if (Array.isArray(body.removedImageKeys)) {
      for (const key of body.removedImageKeys) {
        if (key) {
          try {
            await deletePropertyImageFromR2(String(key));
          } catch (err) {
            console.error('Failed to delete removed image from R2:', key, err);
          }
        }
      }
    }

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

    await db.execute({
      sql: `UPDATE properties SET
              title = ?,
              description = ?,
              price = ?,
              listing_type = ?,
              rent_period = ?,
              broker_commission = ?,
              availability = ?,
              muhafaza = ?,
              district = ?,
              city = ?,
              street = ?,
              plot_number = ?,
              floor = ?,
              latitude = ?,
              longitude = ?,
              amenities_json = ?,
              category = ?,
              bedrooms = ?,
              bathrooms = ?,
              area = ?,
              image_url = ?,
              image_key = ?,
              images_json = ?
            WHERE id = ?`,
      args: [
        body.title,
        body.description,
        Number(body.price),
        listingType,
        rentPeriod,
        Number(body.broker_commission ?? 2.5),
        String(body.availability || 'Available').trim(),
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
        id,
      ],
    });

    return NextResponse.json({ updated: id });
  } catch (error: any) {
    console.error('Failed to update property:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to update property' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    const existing = await db.execute({
      sql: 'SELECT image_key, images_json FROM properties WHERE id = ?',
      args: [id],
    });

    const row = existing.rows[0] as { image_key?: string; images_json?: string } | undefined;
    const keysToDelete = new Set<string>();

    if (row?.image_key) keysToDelete.add(row.image_key);

    if (row?.images_json) {
      try {
        const parsed = JSON.parse(row.images_json);
        if (Array.isArray(parsed)) {
          for (const item of parsed) {
            if (item?.key) keysToDelete.add(String(item.key));
          }
        }
      } catch {
        // Ignore malformed legacy JSON
      }
    }

    for (const key of keysToDelete) {
      try {
        await deletePropertyImageFromR2(key);
      } catch (r2Error) {
        console.error('Failed to delete image from R2:', key, r2Error);
      }
    }

    await db.execute({
      sql: 'DELETE FROM properties WHERE id = ?',
      args: [id],
    });

    return NextResponse.json({ deleted: id });
  } catch (error: any) {
    console.error('Failed to delete property:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to delete property' },
      { status: 500 }
    );
  }
}