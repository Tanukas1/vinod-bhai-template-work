import fs from 'node:fs/promises';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2/promise';
import { queryOne } from '@/lib/db';
import { requireCustomerUser } from '@/lib/auth';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireCustomerUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const job = await queryOne<RowDataPacket>(
    `SELECT id, user_id, project_id, template_id, status, progress_pct,
            aspect_ratio, resolution_label, output_format, output_path,
            file_size_bytes, error_message, started_at, completed_at, created_at
     FROM render_jobs
     WHERE id = ? AND user_id = ? LIMIT 1`,
    [Number(id), auth.user.id]
  );

  if (!job) {
    return NextResponse.json({ error: 'Render job not found.' }, { status: 404 });
  }

  let fileExists = false;
  if (job.status === 'ready' && job.output_path) {
    try {
      await fs.access(path.resolve(/*turbopackIgnore: true*/ process.cwd(), job.output_path));
      fileExists = true;
    } catch {
      fileExists = false;
    }
  }

  return NextResponse.json({
    job: {
      ...job,
      downloadReady: job.status === 'ready' && fileExists,
    },
  });
}
