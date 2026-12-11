'use client';

import type { GraphicTemplate, ImageLayer, ShapeLayer, TextLayer } from '@/data/platformData';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number
) {
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const targetRatio = dw / dh;
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;

  if (imgRatio > targetRatio) {
    sw = img.naturalHeight * targetRatio;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / targetRatio;
    sy = (img.naturalHeight - sh) / 2;
  }

  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

function drawTextLayer(
  ctx: CanvasRenderingContext2D,
  layer: TextLayer,
  canvasWidth: number,
  canvasHeight: number
) {
  const x = (layer.x / 100) * canvasWidth;
  const y = (layer.y / 100) * canvasHeight;
  const w = (layer.width / 100) * canvasWidth;
  const scaleFactor = canvasWidth / 1000;
  const fontSizePx = layer.fontSize * scaleFactor;

  ctx.save();
  ctx.globalAlpha = layer.opacity;
  ctx.fillStyle = layer.color;
  ctx.font = `${layer.italic ? 'italic ' : ''}${layer.fontWeight} ${fontSizePx}px "${layer.fontFamily}", Georgia, sans-serif`;
  ctx.textBaseline = 'top';
  ctx.textAlign = layer.textAlign;

  const content = layer.uppercase ? layer.text.toUpperCase() : layer.text;
  const paragraphs = content.split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.split(' ');
    let currentLine = '';
    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      if (ctx.measureText(testLine).width > w && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    lines.push(currentLine);
  }

  const lineAdvance = fontSizePx * layer.lineHeight;
  const anchorX =
    layer.textAlign === 'center' ? x + w / 2 : layer.textAlign === 'right' ? x + w : x;

  lines.forEach((line, idx) => {
    const ly = y + idx * lineAdvance;
    if (layer.letterSpacing > 0 && 'letterSpacing' in ctx) {
      (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${
        (layer.letterSpacing / 100) * fontSizePx
      }px`;
    }
    ctx.fillText(line, anchorX, ly);
  });

  ctx.restore();
}

export async function renderGraphicTemplateToCanvas(
  template: GraphicTemplate,
  maxDimension = 1600
): Promise<HTMLCanvasElement> {
  const scale = Math.min(1, maxDimension / Math.max(template.width, template.height));
  const cw = Math.round(template.width * scale);
  const ch = Math.round(template.height * scale);

  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  // Background
  ctx.fillStyle = template.backgroundColor || '#FAF9F6';
  ctx.fillRect(0, 0, cw, ch);

  // Render layers in order
  for (const layer of template.layers) {
    if (!layer.visible) continue;
    const lx = (layer.x / 100) * cw;
    const ly = (layer.y / 100) * ch;
    const lw = (layer.width / 100) * cw;
    const lh = (layer.height / 100) * ch;

    if (layer.type === 'image') {
      const imgLayer = layer as ImageLayer;
      try {
        const img = await loadImage(imgLayer.src);
        ctx.save();
        ctx.globalAlpha = imgLayer.opacity;
        if (imgLayer.borderRadius > 0) {
          drawRoundedRect(ctx, lx, ly, lw, lh, imgLayer.borderRadius * scale);
          ctx.clip();
        }
        drawImageCover(ctx, img, lx, ly, lw, lh);
        if (imgLayer.overlayColor && imgLayer.overlayOpacity) {
          ctx.globalAlpha = imgLayer.overlayOpacity;
          ctx.fillStyle = imgLayer.overlayColor;
          ctx.fillRect(lx, ly, lw, lh);
        }
        ctx.restore();
      } catch {
        ctx.save();
        ctx.fillStyle = '#E6E0D4';
        ctx.fillRect(lx, ly, lw, lh);
        ctx.restore();
      }
    } else if (layer.type === 'shape') {
      const shapeLayer = layer as ShapeLayer;
      ctx.save();
      ctx.globalAlpha = shapeLayer.opacity;
      if (shapeLayer.shape === 'circle') {
        ctx.beginPath();
        ctx.ellipse(lx + lw / 2, ly + lh / 2, lw / 2, lh / 2, 0, 0, Math.PI * 2);
      } else {
        drawRoundedRect(ctx, lx, ly, lw, lh, (shapeLayer.borderRadius || 0) * scale);
      }
      if (shapeLayer.fill && shapeLayer.fill !== 'transparent') {
        ctx.fillStyle = shapeLayer.fill;
        ctx.fill();
      }
      if (shapeLayer.stroke && (shapeLayer.strokeWidth || 1) > 0) {
        ctx.strokeStyle = shapeLayer.stroke;
        ctx.lineWidth = (shapeLayer.strokeWidth || 1) * scale;
        ctx.stroke();
      }
      ctx.restore();
    } else if (layer.type === 'text') {
      drawTextLayer(ctx, layer as TextLayer, cw, ch);
    }
  }

  return canvas;
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function exportGraphicAsImage(
  template: GraphicTemplate,
  format: 'png' | 'jpeg'
) {
  const canvas = await renderGraphicTemplateToCanvas(template, 1600);
  const mime = format === 'png' ? 'image/png' : 'image/jpeg';
  const ext = format === 'png' ? 'png' : 'jpg';
  const safeName = template.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  await new Promise<void>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Failed to generate image file'));
          return;
        }
        triggerDownload(blob, `${safeName}-aurel.${ext}`);
        resolve();
      },
      mime,
      0.94
    );
  });
}

// Pure TypeScript single-page PDF 1.4 generator embedding a JPEG stream
export async function exportGraphicAsPdf(template: GraphicTemplate) {
  const canvas = await renderGraphicTemplateToCanvas(template, 1600);
  const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.92);
  const base64 = jpegDataUrl.split(',')[1];
  const binary = atob(base64);
  const imgBytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    imgBytes[i] = binary.charCodeAt(i);
  }

  const pageW = Math.round((canvas.width / 96) * 72);
  const pageH = Math.round((canvas.height / 96) * 72);

  const enc = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0];
  let byteLength = 0;

  const pushStr = (str: string) => {
    const bytes = enc.encode(str);
    chunks.push(bytes);
    byteLength += bytes.length;
  };

  const pushBytes = (bytes: Uint8Array) => {
    chunks.push(bytes);
    byteLength += bytes.length;
  };

  pushStr('%PDF-1.4\n');

  offsets.push(byteLength);
  pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  offsets.push(byteLength);
  pushStr('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

  offsets.push(byteLength);
  pushStr(
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
  );

  offsets.push(byteLength);
  pushStr(
    `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imgBytes.length} >>\nstream\n`
  );
  pushBytes(imgBytes);
  pushStr('\nendstream\nendobj\n');

  const contentStream = `q\n${pageW} 0 0 ${pageH} 0 0 cm\n/Im0 Do\nQ\n`;
  offsets.push(byteLength);
  pushStr(`5 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`);

  const xrefStart = byteLength;
  pushStr(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);
  for (let i = 1; i < offsets.length; i++) {
    pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }
  pushStr(
    `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`
  );

  const combined = new Uint8Array(byteLength);
  let ptr = 0;
  for (const chunk of chunks) {
    combined.set(chunk, ptr);
    ptr += chunk.length;
  }

  const safeName = template.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  triggerDownload(new Blob([combined], { type: 'application/pdf' }), `${safeName}-aurel.pdf`);
}
