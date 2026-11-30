import nodemailer from 'nodemailer';

export interface SendEmailInput {
  to: string;
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
}

export interface SendEmailResult {
  sent: boolean;
  messageId?: string;
  reason?: string;
}

function getSmtpConfig() {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  const portRaw = process.env.SMTP_PORT?.trim();
  const port = portRaw ? Number(portRaw) : 465;
  const secure =
    process.env.SMTP_SECURE !== undefined
      ? process.env.SMTP_SECURE.trim().toLowerCase() === 'true'
      : port === 465;
  const from =
    process.env.SMTP_FROM?.trim() || (user ? `"Prime App" <${user}>` : '');

  if (!host || !user || !pass || !from || Number.isNaN(port)) {
    return null;
  }

  return { host, port, secure, user, pass, from };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatHtmlLines(value: string): string {
  return escapeHtml(value).replace(/\r?\n/g, '<br />');
}

export async function sendMail({
  to,
  subject,
  text,
  html,
  replyTo,
}: SendEmailInput): Promise<SendEmailResult> {
  const recipient = to.trim();
  if (!recipient) {
    return { sent: false, reason: 'Missing recipient email' };
  }

  const config = getSmtpConfig();
  if (!config) {
    return { sent: false, reason: 'SMTP environment variables not configured' };
  }

  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: {
      user: config.user,
      pass: config.pass,
    },
  });

  const info = await transporter.sendMail({
    from: config.from,
    to: recipient,
    ...(replyTo ? { replyTo: replyTo.trim() } : {}),
    subject,
    text,
    ...(html ? { html } : {}),
  });

  return {
    sent: true,
    messageId: info.messageId,
  };
}