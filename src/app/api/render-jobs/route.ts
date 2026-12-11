import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2/promise';
import { execSql, queryOne, queryRows } from '@/lib/db';
import { requireCustomerUser } from '@/lib/auth';
import { evaluateDownloadPermission } from '@/lib/downloadAccess';
import { getClientIp, verifySameOrigin } from '@/lib/security';
import { checkFfmpegBinary, processRenderJobAsync, resolveDimensionsForAspect } from '@/lib/videoRenderer';

export async function GET() {
  const auth = await requireCustomerUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const jobs = await queryRows<RowDataPacket[]>(
    `SELECT r.*, t.title AS template_title
     FROM render_jobs r
     LEFT JOIN templates t ON t.id = r.template_id
     WHERE r.user_id = ?
     ORDER BY r.created_at DESC
     LIMIT 25`,
    [auth.user.id]
  );

  const ffmpeg = await checkFfmpegBinary();
  return NextResponse.json({ jobs, ffmpegAvailable: ffmpeg.available });
}

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  }
  const auth = await requireCustomerUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: {
    templateId?: number;
    projectId?: number | null;
    aspectRatio?: '9:16' | '16:9' | '1:1';
    customData?: Record<string, string>;
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request.' }, { status: 400 });
  }

  if (!body.templateId) {
    return NextResponse.json({ error: 'templateId is required.' }, { status: 422 });
  }

  const templateId = Number(body.templateId);
  const tpl = await queryOne<RowDataPacket & { id: number; status: string; aspect_ratio: string }>(
    `SELECT id, status, aspect_ratio FROM templates WHERE id = ? AND deleted_at IS NULL LIMIT 1`,
    [templateId]
  );
  if (!tpl || tpl.status !== 'published') {
    return NextResponse.json({ error: 'Template not found.' }, { status: 404 });
  }

  // Enforce permission policy before queueing render export
  const perm = await evaluateDownloadPermission({
    user: auth.user,
    templateId,
    format: 'mp4',
    projectId: body.projectId ?? null,
    ipAddress: getClientIp(req),
    recordLog: false,
  });

  if (!perm.allowed) {
    return NextResponse.json(
      {
        error: perm.message,
        reasonCode: perm.reasonCode,
        requiresApprovalOrPayment: true,
      },
      { status: perm.statusCode }
    );
  }

  const ratio = body.aspectRatio || tpl.aspect_ratio || '9:16';
  const dims = resolveDimensionsForAspect(ratio);

  const res = await execSql(
    `INSERT INTO render_jobs (user_id, project_id, template_id, status, progress_pct, aspect_ratio, resolution_label, output_format, custom_data_json)
     VALUES (?, ?, ?, 'queued', 5, ?, ?, 'mp4', ?)`,
    [
      auth.user.id,
      body.projectId ?? null,
      templateId,
      ratio,
      dims.label,
      JSON.stringify(body.customData || {}),
    ]
  );

  // Trigger non-blocking background worker
  setImmediate(() => {
    void processRenderJobAsync(res.insertId);
  });

  return NextResponse.json({
    ok: true,
    jobId: res.insertId,
    status: 'queued',
  });
}
