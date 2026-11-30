import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { formatHtmlLines, sendMail } from '@/lib/mailer';

const ALLOWED_STATUSES = ['New', 'Contacted', 'Closed'] as const;
type InquiryStatus = (typeof ALLOWED_STATUSES)[number];

function normalizeStatus(value: unknown): InquiryStatus {
  const str = String(value ?? '').trim();
  if (str === 'Contacted') return 'Contacted';
  if (str === 'Closed') return 'Closed';
  return 'New';
}

function isValidStatus(value: unknown): value is InquiryStatus {
  return (
    typeof value === 'string' &&
    (ALLOWED_STATUSES as readonly string[]).includes(value)
  );
}

async function ensureInquiriesTable() {
  await db.execute(`
    CREATE TABLE IF NOT EXISTS inquiries (
      id TEXT PRIMARY KEY,
      property_id TEXT NOT NULL,
      property_title TEXT NOT NULL,
      broker_name TEXT NOT NULL,
      sender_name TEXT NOT NULL,
      sender_email TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'New',
      reply_message TEXT,
      replied_by TEXT,
      replied_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);

  const pragma = await db.execute('PRAGMA table_info(inquiries)');
  const existingCols = new Set(
    pragma.rows.map((row) => String((row as Record<string, unknown>).name))
  );

  if (!existingCols.has('status')) {
    await db.execute(
      `ALTER TABLE inquiries ADD COLUMN status TEXT NOT NULL DEFAULT 'New'`
    );
  }
  if (!existingCols.has('reply_message')) {
    await db.execute(`ALTER TABLE inquiries ADD COLUMN reply_message TEXT`);
  }
  if (!existingCols.has('replied_by')) {
    await db.execute(`ALTER TABLE inquiries ADD COLUMN replied_by TEXT`);
  }
  if (!existingCols.has('replied_at')) {
    await db.execute(`ALTER TABLE inquiries ADD COLUMN replied_at TEXT`);
  }

  await db.execute(
    'CREATE INDEX IF NOT EXISTS idx_inquiries_property_id ON inquiries(property_id)'
  );
  await db.execute(
    'CREATE INDEX IF NOT EXISTS idx_inquiries_status ON inquiries(status)'
  );
  await db.execute(
    'CREATE INDEX IF NOT EXISTS idx_inquiries_created_at ON inquiries(created_at DESC)'
  );
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const propertyId = String(body.propertyId ?? '').trim();
    const propertyTitle = String(body.propertyTitle ?? '').trim();
    const brokerName = String(body.brokerName ?? '').trim();
    const senderName = String(body.senderName ?? '').trim();
    const senderEmail = String(body.senderEmail ?? '').trim();
    const message = String(body.message ?? '').trim();
    const status = normalizeStatus(body.status);

    if (!propertyId || !senderName || !senderEmail || !message) {
      return NextResponse.json(
        { error: 'Property ID, sender name, email, and message are required.' },
        { status: 400 }
      );
    }

    await ensureInquiriesTable();

    const id = `inq_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const createdAt = new Date().toISOString();
    const resolvedTitle = propertyTitle || 'Untitled Listing';
    const resolvedBroker = brokerName || 'Assigned Broker';

    await db.execute({
      sql: `
        INSERT INTO inquiries (
          id,
          property_id,
          property_title,
          broker_name,
          sender_name,
          sender_email,
          message,
          status,
          created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      args: [
        id,
        propertyId,
        resolvedTitle,
        resolvedBroker,
        senderName,
        senderEmail,
        message,
        status,
        createdAt,
      ],
    });

    const notifyRecipient =
      process.env.INQUIRY_NOTIFY_EMAIL?.trim() ||
      process.env.SMTP_USER?.trim() ||
      '';

    let emailResult: { sent: boolean; messageId?: string; reason?: string } = {
      sent: false,
      reason: 'No notification recipient configured',
    };

    if (notifyRecipient) {
      try {
        emailResult = await sendMail({
          to: notifyRecipient,
          replyTo: senderEmail,
          subject: `New Inquiry: ${resolvedTitle} (${propertyId})`,
          text: [
            `New property inquiry received (${id})`,
            `Property: ${resolvedTitle} (ID: ${propertyId})`,
            `Assigned Broker: ${resolvedBroker}`,
            `From: ${senderName} <${senderEmail}>`,
            `Submitted: ${createdAt}`,
            '',
            'Message:',
            message,
          ].join('\n'),
          html: `
            <div style="font-family:sans-serif;line-height:1.5;color:#0f172a">
              <h2 style="margin:0 0 12px">New Property Inquiry</h2>
              <p><strong>Inquiry ID:</strong> ${formatHtmlLines(id)}</p>
              <p><strong>Property:</strong> ${formatHtmlLines(resolvedTitle)} (ID: ${formatHtmlLines(propertyId)})</p>
              <p><strong>Assigned Broker:</strong> ${formatHtmlLines(resolvedBroker)}</p>
              <p><strong>From:</strong> ${formatHtmlLines(senderName)} &lt;${formatHtmlLines(senderEmail)}&gt;</p>
              <p><strong>Submitted:</strong> ${formatHtmlLines(createdAt)}</p>
              <hr style="border:none;border-top:1px solid #e2e8f0;margin:16px 0" />
              <p style="white-space:normal">${formatHtmlLines(message)}</p>
            </div>
          `,
        });
      } catch (mailErr) {
        console.error('POST /api/inquiries email send error:', mailErr);
        emailResult = {
          sent: false,
          reason: 'SMTP delivery failed after saving inquiry',
        };
      }
    }

    return NextResponse.json(
      {
        ok: true,
        email: emailResult,
        inquiry: {
          id,
          property_id: propertyId,
          property_title: resolvedTitle,
          broker_name: resolvedBroker,
          sender_name: senderName,
          sender_email: senderEmail,
          message,
          status,
          reply_message: null,
          replied_by: null,
          replied_at: null,
          created_at: createdAt,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('POST /api/inquiries error:', err);
    return NextResponse.json(
      { error: 'Failed to save inquiry.' },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    await ensureInquiriesTable();

    const propertyId = req.nextUrl.searchParams.get('propertyId')?.trim();
    const statusParam = req.nextUrl.searchParams.get('status')?.trim();

    const conditions: string[] = [];
    const args: string[] = [];

    if (propertyId) {
      conditions.push('property_id = ?');
      args.push(propertyId);
    }

    if (statusParam && statusParam !== 'ALL') {
      if (!isValidStatus(statusParam)) {
        return NextResponse.json(
          { error: 'Invalid status filter. Use New, Contacted, or Closed.' },
          { status: 400 }
        );
      }
      conditions.push('status = ?');
      args.push(statusParam);
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const result = await db.execute({
      sql: `SELECT * FROM inquiries ${whereClause} ORDER BY created_at DESC`,
      args,
    });

    return NextResponse.json({ inquiries: result.rows });
  } catch (err) {
    console.error('GET /api/inquiries error:', err);
    return NextResponse.json(
      { error: 'Failed to load inquiries.' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const id = String(body.id ?? '').trim();

    if (!id) {
      return NextResponse.json(
        { error: 'Inquiry ID is required.' },
        { status: 400 }
      );
    }

    await ensureInquiriesTable();

    const existingResult = await db.execute({
      sql: 'SELECT * FROM inquiries WHERE id = ? LIMIT 1',
      args: [id],
    });

    const existing = existingResult.rows[0] as
      | Record<string, unknown>
      | undefined;

    if (!existing) {
      return NextResponse.json(
        { error: 'Inquiry not found.' },
        { status: 404 }
      );
    }

    const hasReply = typeof body.replyMessage === 'string';
    const replyMessage = hasReply ? body.replyMessage.trim() : '';
    const repliedBy = String(body.repliedBy ?? '').trim() || 'Broker';
    const sendEmailFlag = body.sendEmail !== false;

    let emailResult: { sent: boolean; messageId?: string; reason?: string } = {
      sent: false,
      reason: 'No reply email requested',
    };

    if (hasReply) {
      if (!replyMessage) {
        return NextResponse.json(
          { error: 'Reply message cannot be empty.' },
          { status: 400 }
        );
      }

      const nextStatus: InquiryStatus = isValidStatus(body.status)
        ? body.status
        : 'Contacted';
      const repliedAt = new Date().toISOString();

      await db.execute({
        sql: `
          UPDATE inquiries
          SET reply_message = ?,
              replied_by = ?,
              replied_at = ?,
              status = ?
          WHERE id = ?
        `,
        args: [replyMessage, repliedBy, repliedAt, nextStatus, id],
      });

      const senderEmail = String(existing.sender_email ?? '').trim();
      const senderName = String(existing.sender_name ?? 'Client').trim();
      const propertyTitle = String(
        existing.property_title ?? 'Property Listing'
      ).trim();
      const propertyId = String(existing.property_id ?? '').trim();
      const brokerReplyTo =
        process.env.INQUIRY_NOTIFY_EMAIL?.trim() ||
        process.env.SMTP_USER?.trim() ||
        undefined;

      if (sendEmailFlag && senderEmail) {
        try {
          emailResult = await sendMail({
            to: senderEmail,
            replyTo: brokerReplyTo,
            subject: `Re: ${propertyTitle}${propertyId ? ` (${propertyId})` : ''}`,
            text: [
              `Hello ${senderName},`,
              '',
              replyMessage,
              '',
              `— ${repliedBy}`,
              `Property: ${propertyTitle}${propertyId ? ` (ID: ${propertyId})` : ''}`,
            ].join('\n'),
            html: `
              <div style="font-family:sans-serif;line-height:1.5;color:#0f172a">
                <p>Hello ${formatHtmlLines(senderName)},</p>
                <p style="white-space:normal">${formatHtmlLines(replyMessage)}</p>
                <hr style="border:none;border-top:1px solid #e2e8f0;margin:16px 0" />
                <p style="font-size:13px;color:#475569">
                  <strong>Replied by:</strong> ${formatHtmlLines(repliedBy)}<br />
                  <strong>Property:</strong> ${formatHtmlLines(propertyTitle)}${propertyId ? ` (ID: ${formatHtmlLines(propertyId)})` : ''}
                </p>
              </div>
            `,
          });
        } catch (mailErr) {
          console.error('PATCH /api/inquiries email send error:', mailErr);
          emailResult = {
            sent: false,
            reason: 'SMTP delivery failed after saving reply',
          };
        }
      }
    } else {
      if (!isValidStatus(body.status)) {
        return NextResponse.json(
          { error: 'Status must be one of: New, Contacted, Closed.' },
          { status: 400 }
        );
      }

      await db.execute({
        sql: 'UPDATE inquiries SET status = ? WHERE id = ?',
        args: [body.status, id],
      });
    }

    const updated = await db.execute({
      sql: 'SELECT * FROM inquiries WHERE id = ? LIMIT 1',
      args: [id],
    });

    return NextResponse.json({
      ok: true,
      email: emailResult,
      inquiry: updated.rows[0] ?? { id },
    });
  } catch (err) {
    console.error('PATCH /api/inquiries error:', err);
    return NextResponse.json(
      { error: 'Failed to update inquiry.' },
      { status: 500 }
    );
  }
}