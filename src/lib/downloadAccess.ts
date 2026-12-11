import type { RowDataPacket } from 'mysql2/promise';
import { execSql, queryOne } from '@/lib/db';
import type { AuthUser } from '@/lib/auth';

export type FileFormat = 'png' | 'jpg' | 'pdf' | 'mp4';

interface TemplateAccessRow extends RowDataPacket {
  id: number;
  title: string;
  kind: 'graphic' | 'video' | 'wedding_invitation';
  status: string;
  access_tier: 'free' | 'premium' | 'approval_required' | 'unavailable';
  price_inr: string;
  allow_download: number;
  allow_png: number;
  allow_jpg: number;
  allow_pdf: number;
  allow_video: number;
}

export interface DownloadCheckResult {
  allowed: boolean;
  statusCode: number;
  reasonCode: 'allowed' | 'denied_policy' | 'denied_suspended' | 'denied_unpaid' | 'denied_revoked' | 'approval_needed';
  message: string;
  requestStatus?: string | null;
}

export async function evaluateDownloadPermission({
  user,
  templateId,
  format,
  projectId = null,
  ipAddress = null,
  recordLog = false,
}: {
  user: AuthUser;
  templateId: number;
  format: FileFormat;
  projectId?: number | null;
  ipAddress?: string | null;
  recordLog?: boolean;
}): Promise<DownloadCheckResult> {
  const tpl = await queryOne<TemplateAccessRow>(
    `SELECT id, title, kind, status, access_tier, price_inr,
            allow_download, allow_png, allow_jpg, allow_pdf, allow_video
     FROM templates WHERE id = ? AND deleted_at IS NULL LIMIT 1`,
    [templateId]
  );

  if (!tpl || tpl.status !== 'published') {
    return {
      allowed: false,
      statusCode: 404,
      reasonCode: 'denied_policy',
      message: 'Template is not available.',
    };
  }

  const logAttempt = async (
    result: 'allowed' | 'denied_policy' | 'denied_suspended' | 'denied_unpaid' | 'denied_revoked',
    method: string
  ) => {
    if (!recordLog) return;
    await execSql(
      `INSERT INTO downloads (user_id, template_id, project_id, file_type, access_method, permission_result, ip_address)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [user.id, templateId, projectId, format, method, result, ipAddress]
    );
    if (result === 'allowed') {
      await execSql('UPDATE templates SET downloads_count = downloads_count + 1 WHERE id = ?', [
        templateId,
      ]);
    }
  };

  if (user.status !== 'active') {
    await logAttempt('denied_suspended', 'user_status_check');
    return {
      allowed: false,
      statusCode: 403,
      reasonCode: 'denied_suspended',
      message: 'Account is suspended or deactivated. Downloads are blocked.',
    };
  }

  if (tpl.access_tier === 'unavailable' || !tpl.allow_download) {
    await logAttempt('denied_policy', 'template_disabled');
    return {
      allowed: false,
      statusCode: 403,
      reasonCode: 'denied_policy',
      message: 'Downloads are currently disabled for this template by the administrator.',
    };
  }

  const formatAllowed =
    (format === 'png' && Boolean(tpl.allow_png)) ||
    (format === 'jpg' && Boolean(tpl.allow_jpg)) ||
    (format === 'pdf' && Boolean(tpl.allow_pdf)) ||
    (format === 'mp4' && Boolean(tpl.allow_video));

  if (!formatAllowed) {
    await logAttempt('denied_policy', 'format_policy');
    return {
      allowed: false,
      statusCode: 403,
      reasonCode: 'denied_policy',
      message: `${format.toUpperCase()} download is disabled for this template.`,
    };
  }

  const activeGrant = await queryOne<
    RowDataPacket & { id: number; max_downloads: number | null; downloads_used: number; expires_at: string | null }
  >(
    `SELECT id, max_downloads, downloads_used, expires_at
     FROM access_grants
     WHERE user_id = ? AND template_id = ? AND is_active = 1
       AND (expires_at IS NULL OR expires_at > NOW())
       AND (max_downloads IS NULL OR downloads_used < max_downloads)
     ORDER BY created_at DESC LIMIT 1`,
    [user.id, templateId]
  );

  const latestReq = await queryOne<RowDataPacket & { status: string }>(
    `SELECT status FROM download_requests
     WHERE user_id = ? AND template_id = ?
     ORDER BY created_at DESC LIMIT 1`,
    [user.id, templateId]
  );

  if (latestReq?.status === 'revoked') {
    await logAttempt('denied_revoked', 'revocation_check');
    return {
      allowed: false,
      statusCode: 403,
      reasonCode: 'denied_revoked',
      message:
        'Your future download access for this template has been revoked by an administrator.',
      requestStatus: 'revoked',
    };
  }

  if (tpl.access_tier === 'premium' && !activeGrant) {
    const verifiedPay = await queryOne<RowDataPacket & { id: number }>(
      `SELECT p.id
       FROM payments p
       INNER JOIN orders o ON o.id = p.order_id
       INNER JOIN order_items oi ON oi.order_id = o.id
       WHERE o.user_id = ? AND oi.template_id = ? AND p.verified_server_side = 1 AND p.status = 'verified'
       LIMIT 1`,
      [user.id, templateId]
    );
    if (!verifiedPay) {
      await logAttempt('denied_unpaid', 'premium_gate');
      return {
        allowed: false,
        statusCode: 402,
        reasonCode: 'denied_unpaid',
        message:
          'This is a Premium template. Paid downloads require server-verified payment via Razorpay or an explicit admin grant.',
      };
    }
  }

  if (tpl.access_tier === 'approval_required' && !activeGrant) {
    if (latestReq?.status !== 'approved') {
      await logAttempt('denied_policy', 'approval_gate');
      return {
        allowed: false,
        statusCode: 403,
        reasonCode: 'approval_needed',
        message:
          latestReq?.status === 'pending'
            ? 'Your download request is pending administrator approval.'
            : latestReq?.status === 'rejected'
            ? 'Your previous download request was declined. You may submit a new request.'
            : 'Administrator approval is required before downloading this template.',
        requestStatus: latestReq?.status ?? null,
      };
    }
  }

  if (recordLog && activeGrant) {
    await execSql('UPDATE access_grants SET downloads_used = downloads_used + 1 WHERE id = ?', [
      activeGrant.id,
    ]);
  }

  await logAttempt(
    'allowed',
    activeGrant
      ? 'access_grant'
      : tpl.access_tier === 'approval_required'
      ? 'approved_request'
      : tpl.access_tier === 'premium'
      ? 'verified_payment'
      : 'direct_free'
  );
  return {
    allowed: true,
    statusCode: 200,
    reasonCode: 'allowed',
    message: 'Download authorized.',
    requestStatus: latestReq?.status ?? null,
  };
}
