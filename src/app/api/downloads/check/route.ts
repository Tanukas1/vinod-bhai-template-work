import { NextRequest, NextResponse } from 'next/server';
import { requireCustomerUser } from '@/lib/auth';
import { evaluateDownloadPermission, type FileFormat } from '@/lib/downloadAccess';
import { getClientIp, verifySameOrigin } from '@/lib/security';

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  }
  const auth = await requireCustomerUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await req.json()) as {
    templateId?: number;
    format?: FileFormat;
    projectId?: number | null;
    record?: boolean;
  };

  if (!body.templateId || !body.format) {
    return NextResponse.json({ error: 'templateId and format are required.' }, { status: 422 });
  }

  const result = await evaluateDownloadPermission({
    user: auth.user,
    templateId: Number(body.templateId),
    format: body.format,
    projectId: body.projectId ?? null,
    ipAddress: getClientIp(req),
    recordLog: Boolean(body.record),
  });

  return NextResponse.json(result, { status: result.statusCode });
}
