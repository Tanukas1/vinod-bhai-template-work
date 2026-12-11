import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2/promise';
import { queryOne } from '@/lib/db';
import { requireCustomerUser } from '@/lib/auth';
import { evaluateDownloadPermission, type FileFormat } from '@/lib/downloadAccess';
import { getClientIp } from '@/lib/security';
import { readProtectedStorageFile } from '@/lib/storage';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ templateId: string }> }
) {
  const auth = await requireCustomerUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { templateId } = await context.params;
  const tplId = Number(templateId);
  const format = (req.nextUrl.searchParams.get('format') || 'png') as FileFormat;

  const check = await evaluateDownloadPermission({
    user: auth.user,
    templateId: tplId,
    format,
    ipAddress: getClientIp(req),
    recordLog: true,
  });

  if (!check.allowed) {
    return NextResponse.json({ error: check.message, reasonCode: check.reasonCode }, { status: check.statusCode });
  }

  const fileMeta = await queryOne<
    RowDataPacket & { storage_path: string; original_name: string; mime_type: string }
  >(
    `SELECT storage_path, original_name, mime_type
     FROM template_files
     WHERE template_id = ? AND storage_driver = 'local_private'
     ORDER BY id DESC LIMIT 1`,
    [tplId]
  );

  if (!fileMeta) {
    return NextResponse.json({ error: 'No source file registered for this template.' }, { status: 404 });
  }

  try {
    const buffer = await readProtectedStorageFile(fileMeta.storage_path);
    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        'Content-Type': fileMeta.mime_type || 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${fileMeta.original_name}"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch {
    return NextResponse.json({ error: 'Protected file unavailable on disk.' }, { status: 404 });
  }
}
