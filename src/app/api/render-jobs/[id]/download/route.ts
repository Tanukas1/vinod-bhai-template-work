import fs from 'node:fs/promises';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2/promise';
import { queryOne } from '@/lib/db';
import { requireCustomerUser } from '@/lib/auth';
import { evaluateDownloadPermission } from '@/lib/downloadAccess';
import { getClientIp } from '@/lib/security';
import { RENDER_OUTPUT_DIR } from '@/lib/videoRenderer';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireCustomerUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const job = await queryOne<RowDataPacket>(
    `SELECT * FROM render_jobs WHERE id = ? AND user_id = ? LIMIT 1`,
    [Number(id), auth.user.id]
  );

  if (!job || job.status !== 'ready' || !job.output_path) {
    return NextResponse.json(
      { error: 'Rendered video file is not available.' },
      { status: 404 }
    );
  }

  const perm = await evaluateDownloadPermission({
    user: auth.user,
    templateId: job.template_id,
    format: 'mp4',
    projectId: job.project_id ?? null,
    ipAddress: getClientIp(req),
    recordLog: true,
  });

  if (!perm.allowed) {
    return NextResponse.json({ error: perm.message }, { status: perm.statusCode });
  }

  const resolved = path.resolve(/*turbopackIgnore: true*/ process.cwd(), job.output_path);
  if (!resolved.startsWith(RENDER_OUTPUT_DIR)) {
    return NextResponse.json({ error: 'Invalid render file path.' }, { status: 403 });
  }

  try {
    const buffer = await fs.readFile(/*turbopackIgnore: true*/ resolved);
    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        'Content-Type': 'video/mp4',
        'Content-Disposition': `attachment; filename="aurel-invitation-${job.id}.mp4"`,
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return NextResponse.json({ error: 'Rendered output file missing on storage.' }, { status: 404 });
  }
}
