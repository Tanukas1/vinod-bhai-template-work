import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import type { RowDataPacket } from 'mysql2/promise';
import { execSql, queryOne } from '@/lib/db';

const execFileAsync = promisify(execFile);

export const RENDER_OUTPUT_DIR = path.resolve(process.cwd(), 'storage', 'rendered_outputs');

export function resolveDimensionsForAspect(aspectRatio: string): { width: number; height: number; label: string } {
  if (aspectRatio === '16:9') return { width: 1920, height: 1080, label: '1920×1080 Full HD' };
  if (aspectRatio === '1:1') return { width: 1080, height: 1080, label: '1080×1080 Square' };
  return { width: 1080, height: 1920, label: '1080×1920 Vertical' };
}

export async function checkFfmpegBinary(): Promise<{ available: boolean; bin: string; version?: string }> {
  const bin = process.env.FFMPEG_PATH?.trim() || 'ffmpeg';
  try {
    const { stdout } = await execFileAsync(bin, ['-version'], { timeout: 4000 });
    return {
      available: true,
      bin,
      version: stdout.split('\n')[0]?.trim(),
    };
  } catch {
    return { available: false, bin };
  }
}

function escapeDrawtext(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/:/g, '\\:')
    .replace(/'/g, "\\'")
    .replace(/\n/g, ' ');
}

function interpolateText(templateStr: string, values: Record<string, string>): string {
  return templateStr.replace(/\{\{(\w+)\}\}/g, (_, k) => values[k] || '');
}

interface RenderJobRow extends RowDataPacket {
  id: number;
  user_id: number;
  project_id: number | null;
  template_id: number;
  aspect_ratio: string;
  custom_data_json: string | Record<string, string> | null;
  thumbnail_url: string;
  duration_sec: number;
  scenes_json: string | Array<{ headline?: string; subline?: string; mediaSrc?: string; durationSec?: number }> | null;
}

/**
 * Runs a real background FFmpeg render job asynchronously and updates MySQL `render_jobs`.
 * Never simulates success when FFmpeg is absent.
 */
export async function processRenderJobAsync(jobId: number): Promise<void> {
  try {
    await execSql(
      `UPDATE render_jobs SET status = 'preparing', progress_pct = 15, started_at = NOW() WHERE id = ?`,
      [jobId]
    );

    const ffmpegStatus = await checkFfmpegBinary();
    if (!ffmpegStatus.available) {
      await execSql(
        `UPDATE render_jobs
         SET status = 'failed', progress_pct = 0,
             error_message = 'FFmpeg binary not installed on host server. Install FFmpeg and set FFMPEG_PATH in .env (or configure a dedicated external FFmpeg render worker) to produce personalized MP4 downloads.',
             completed_at = NOW()
         WHERE id = ?`,
        [jobId]
      );
      return;
    }

    const job = await queryOne<RenderJobRow>(
      `SELECT r.*, t.thumbnail_url, t.duration_sec, t.scenes_json
       FROM render_jobs r
       INNER JOIN templates t ON t.id = r.template_id
       WHERE r.id = ? LIMIT 1`,
      [jobId]
    );
    if (!job) return;

    const customValues: Record<string, string> =
      typeof job.custom_data_json === 'string'
        ? JSON.parse(job.custom_data_json)
        : job.custom_data_json || {};

    const scenes =
      typeof job.scenes_json === 'string'
        ? JSON.parse(job.scenes_json)
        : Array.isArray(job.scenes_json)
        ? job.scenes_json
        : [];

    const firstHeadline = scenes[1]?.headline
      ? interpolateText(scenes[1].headline, customValues)
      : `${customValues.bride_name || 'Aanya'} & ${customValues.groom_name || 'Vikram'}`;
    const subline = scenes[1]?.subline
      ? interpolateText(scenes[1].subline, customValues)
      : `${customValues.wedding_date || '2026-12-19'} · ${customValues.venue_name || 'Udaipur'}`;

    const relBg = (customValues.couple_photo || job.thumbnail_url || '/images/generated/wedding-royal-palace.jpg').replace(/^\//, '');
    const bgPath = path.resolve(process.cwd(), 'public', relBg);
    await fs.mkdir(RENDER_OUTPUT_DIR, { recursive: true });
    const outFileName = `aurel-invite-job-${jobId}.mp4`;
    const outPath = path.join(RENDER_OUTPUT_DIR, outFileName);

    const dims = resolveDimensionsForAspect(job.aspect_ratio);
    const duration = Math.min(Math.max(Number(job.duration_sec || 15), 8), 60);

    await execSql(`UPDATE render_jobs SET status = 'rendering', progress_pct = 50 WHERE id = ?`, [jobId]);

    const filterComplex = [
      `scale=${dims.width}:${dims.height}:force_original_aspect_ratio=increase`,
      `crop=${dims.width}:${dims.height}`,
      `drawbox=x=0:y=${Math.round(dims.height * 0.58)}:w=${dims.width}:h=${Math.round(dims.height * 0.42)}:color=black@0.48:t=fill`,
      `drawtext=text='${escapeDrawtext(firstHeadline)}':fontcolor=white:fontsize=64:x=(w-text_w)/2:y=h*0.70`,
      `drawtext=text='${escapeDrawtext(subline)}':fontcolor=#DEC08A:fontsize=30:x=(w-text_w)/2:y=h*0.78`,
    ].join(',');

    await execFileAsync(
      ffmpegStatus.bin,
      [
        '-y',
        '-loop',
        '1',
        '-i',
        bgPath,
        '-t',
        String(duration),
        '-vf',
        filterComplex,
        '-c:v',
        'libx264',
        '-pix_fmt',
        'yuv420p',
        '-r',
        '30',
        '-movflags',
        '+faststart',
        outPath,
      ],
      { timeout: 180_000 }
    );

    await execSql(`UPDATE render_jobs SET status = 'processing', progress_pct = 90 WHERE id = ?`, [jobId]);

    const stat = await fs.stat(outPath);
    await execSql(
      `UPDATE render_jobs
       SET status = 'ready', progress_pct = 100,
           output_path = ?, file_size_bytes = ?, completed_at = NOW()
       WHERE id = ?`,
      [`storage/rendered_outputs/${outFileName}`, stat.size, jobId]
    );

    if (job.project_id) {
      await execSql(`UPDATE user_projects SET render_status = 'saved' WHERE id = ?`, [job.project_id]);
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unexpected FFmpeg worker failure.';
    await execSql(
      `UPDATE render_jobs SET status = 'failed', error_message = ?, completed_at = NOW() WHERE id = ?`,
      [msg.slice(0, 900), jobId]
    ).catch(() => {});
  }
}
