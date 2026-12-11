import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { RowDataPacket } from 'mysql2/promise';
import { queryOne, queryRows } from '@/lib/db';

const STORAGE_ROOT = path.resolve(process.cwd(), 'storage');
const PRIVATE_TEMPLATES_DIR = path.join(STORAGE_ROOT, 'private_templates');
const PUBLIC_THUMBS_DIR = path.resolve(process.cwd(), 'public', 'uploads', 'thumbnails');

export interface UploadPolicy {
  maxUploadMb: number;
  allowedTypes: string[];
}

export async function getUploadPolicy(): Promise<UploadPolicy> {
  const rows = await queryRows<(RowDataPacket & { setting_key: string; setting_value: string })[]>(
    `SELECT setting_key, setting_value FROM website_settings WHERE setting_key IN ('max_upload_mb', 'allowed_file_types')`
  );
  const map = Object.fromEntries(rows.map((r) => [r.setting_key, r.setting_value]));
  const maxUploadMb = Math.max(1, Number(map.max_upload_mb || 25));
  const allowedTypes = (
    map.allowed_file_types || 'image/png,image/jpeg,image/webp,video/mp4,application/pdf'
  )
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return { maxUploadMb, allowedTypes };
}

export async function validateAndSaveUploadedFile(
  file: File,
  visibility: 'private' | 'public_thumb'
): Promise<{
  storagePath: string;
  publicUrl: string | null;
  mimeType: string;
  sizeBytes: number;
  sha256Hash: string;
  duplicateOfTemplateId: number | null;
}> {
  const policy = await getUploadPolicy();
  const maxBytes = policy.maxUploadMb * 1024 * 1024;
  if (file.size > maxBytes) {
    throw new Error(`File exceeds maximum allowed size of ${policy.maxUploadMb} MB.`);
  }
  if (!policy.allowedTypes.includes(file.type)) {
    throw new Error(`Unsupported file type (${file.type || 'unknown'}).`);
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const sha256Hash = crypto.createHash('sha256').update(buffer).digest('hex');

  const existingDup = await queryOne<RowDataPacket & { template_id: number }>(
    'SELECT template_id FROM template_files WHERE sha256_hash = ? LIMIT 1',
    [sha256Hash]
  );

  const ext = path.extname(file.name).replace(/[^a-zA-Z0-9.]/g, '') || '.bin';
  const safeName = `${crypto.randomUUID()}${ext}`;

  if (visibility === 'public_thumb') {
    await fs.mkdir(PUBLIC_THUMBS_DIR, { recursive: true });
    const absPath = path.join(PUBLIC_THUMBS_DIR, safeName);
    await fs.writeFile(absPath, buffer);
    return {
      storagePath: `public/uploads/thumbnails/${safeName}`,
      publicUrl: `/uploads/thumbnails/${safeName}`,
      mimeType: file.type,
      sizeBytes: file.size,
      sha256Hash,
      duplicateOfTemplateId: existingDup?.template_id ?? null,
    };
  }

  await fs.mkdir(PRIVATE_TEMPLATES_DIR, { recursive: true });
  const absPath = path.join(PRIVATE_TEMPLATES_DIR, safeName);
  await fs.writeFile(absPath, buffer);
  return {
    storagePath: `storage/private_templates/${safeName}`,
    publicUrl: null,
    mimeType: file.type,
    sizeBytes: file.size,
    sha256Hash,
    duplicateOfTemplateId: existingDup?.template_id ?? null,
  };
}

export async function readProtectedStorageFile(relativePath: string): Promise<Buffer> {
  const resolved = path.resolve(/*turbopackIgnore: true*/ process.cwd(), relativePath);
  if (!resolved.startsWith(STORAGE_ROOT)) {
    throw new Error('Invalid protected file path.');
  }
  return fs.readFile(/*turbopackIgnore: true*/ resolved);
}

export async function getStorageUsageSummary() {
  let totalBytes = 0;
  let fileCount = 0;
  try {
    await fs.mkdir(PRIVATE_TEMPLATES_DIR, { recursive: true });
    const files = await fs.readdir(PRIVATE_TEMPLATES_DIR);
    for (const f of files) {
      const stat = await fs.stat(path.join(PRIVATE_TEMPLATES_DIR, f));
      if (stat.isFile()) {
        totalBytes += stat.size;
        fileCount += 1;
      }
    }
  } catch {
    // ignore
  }
  return {
    fileCount,
    totalBytes,
    totalMb: Number((totalBytes / (1024 * 1024)).toFixed(2)),
  };
}
