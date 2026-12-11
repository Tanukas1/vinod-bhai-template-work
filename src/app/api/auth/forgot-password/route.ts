import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import type { RowDataPacket } from 'mysql2/promise';
import { execSql, queryOne } from '@/lib/db';
import {
  checkRateLimit,
  generateToken,
  getClientIp,
  hashPassword,
  sha256,
  verifySameOrigin,
} from '@/lib/security';

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const ip = getClientIp(req);
  const rl = checkRateLimit(`pwd-reset:${ip}`, 8, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many reset requests. Please try again in ${rl.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  let body: { action?: 'request' | 'confirm'; email?: string; token?: string; newPassword?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request.' }, { status: 400 });
  }

  if (body.action === 'confirm') {
    const token = (body.token || '').trim();
    const newPassword = body.newPassword || '';
    if (!token || newPassword.length < 8) {
      return NextResponse.json(
        { error: 'Valid reset token and a new password (min 8 chars) are required.' },
        { status: 422 }
      );
    }

    const resetRow = await queryOne<RowDataPacket & { id: number; user_id: number }>(
      `SELECT id, user_id FROM password_resets
       WHERE token_hash = ? AND used_at IS NULL AND expires_at > NOW()
       LIMIT 1`,
      [sha256(token)]
    );

    if (!resetRow) {
      return NextResponse.json(
        { error: 'Reset link is invalid or has expired.' },
        { status: 400 }
      );
    }

    await execSql('UPDATE users SET password_hash = ? WHERE id = ?', [
      hashPassword(newPassword),
      resetRow.user_id,
    ]);
    await execSql('UPDATE password_resets SET used_at = NOW() WHERE id = ?', [resetRow.id]);
    await execSql('UPDATE sessions SET revoked_at = NOW() WHERE user_id = ?', [resetRow.user_id]);

    return NextResponse.json({
      ok: true,
      message: 'Your password has been updated. You can now sign in.',
    });
  }

  // Request reset token
  const email = (body.email || '').trim().toLowerCase();
  if (!email) {
    return NextResponse.json({ error: 'Email address is required.' }, { status: 422 });
  }

  const user = await queryOne<RowDataPacket & { id: number; full_name: string; email: string }>(
    'SELECT id, full_name, email FROM users WHERE email = ? AND deleted_at IS NULL LIMIT 1',
    [email]
  );

  let devPreviewUrl: string | undefined;

  if (user) {
    const rawToken = generateToken(24);
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000);
    await execSql(
      'INSERT INTO password_resets (user_id, token_hash, expires_at) VALUES (?, ?, ?)',
      [user.id, sha256(rawToken), expiresAt]
    );

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
    const resetUrl = `${siteUrl}/reset-password?token=${rawToken}`;

    const mailHost = process.env.MAIL_HOST;
    const mailUser = process.env.MAIL_USERNAME;
    const mailPass = process.env.MAIL_PASSWORD;

    if (mailHost && mailUser && mailPass) {
      try {
        const transporter = nodemailer.createTransport({
          host: mailHost,
          port: Number(process.env.MAIL_PORT || 587),
          secure: Number(process.env.MAIL_PORT || 587) === 465,
          auth: { user: mailUser, pass: mailPass },
          connectionTimeout: 4000,
        });
        await transporter.sendMail({
          from: `"AUREL Studio" <${process.env.MAIL_FROM_ADDRESS || 'noreply@aurelstudio.design'}>`,
          to: user.email,
          subject: 'AUREL Studio — Password Reset Request',
          text: `Hello ${user.full_name},\n\nUse this link within 30 minutes to reset your password:\n${resetUrl}\n\nIf you did not request this, ignore this email.`,
        });
      } catch (err) {
        console.error('[password-reset] SMTP send failed:', err);
      }
    }

    if (process.env.NODE_ENV !== 'production') {
      devPreviewUrl = resetUrl;
    }
  }

  return NextResponse.json({
    ok: true,
    message: 'If an account matches that email, password reset instructions have been issued.',
    ...(devPreviewUrl ? { devResetUrl: devPreviewUrl } : {}),
  });
}
