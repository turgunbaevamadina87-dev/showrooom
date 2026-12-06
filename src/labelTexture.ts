import { CanvasTexture, SRGBColorSpace } from 'three';

export interface LabelInfo {
  /** отношение ширины этикетки к высоте */
  aspect: number;
  title: string;
  sub: string;
  scent: string;
  size: string;
  accent: string;
}

/** Подбирает размер шрифта так, чтобы текст влез в ширину maxW */
function fit(ctx: CanvasRenderingContext2D, text: string, font: (px: number) => string, start: number, maxW: number): void {
  let px = start;
  ctx.font = font(px);
  while (ctx.measureText(text).width > maxW && px > 12) {
    px -= 2;
    ctx.font = font(px);
  }
}

/** Рисует этикетку (canvas -> текстура материала Label) */
export function drawLabel(canvas: HTMLCanvasElement, o: LabelInfo): void {
  const w = (canvas.width = 1024);
  const h = (canvas.height = Math.round(1024 / o.aspect));
  const ctx = canvas.getContext('2d')!;
  const cx = w / 2;
  const u = h / 100; // 1% высоты

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#fff7fb');
  grad.addColorStop(1, '#ffe0ef');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = o.accent;
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 18, w - 36, h - 36);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = o.accent;
  fit(ctx, 'PINKISSIMA ♥', (px) => `700 ${px}px Arial, sans-serif`, 8 * u, w * 0.8);
  ctx.fillText('PINKISSIMA ♥', cx, 17 * u);

  ctx.fillStyle = '#3b1230';
  fit(ctx, o.title, (px) => `800 ${px}px 'Trebuchet MS', Arial, sans-serif`, 17 * u, w * 0.86);
  ctx.fillText(o.title, cx, 42 * u);

  ctx.fillStyle = '#8a5a78';
  fit(ctx, o.sub, (px) => `italic ${px}px Georgia, serif`, 8 * u, w * 0.8);
  ctx.fillText(o.sub, cx, 60 * u);

  ctx.fillStyle = o.accent;
  ctx.fillRect(cx - w * 0.12, 69 * u, w * 0.24, Math.max(3, u * 0.7));

  ctx.fillStyle = '#3b1230';
  fit(ctx, o.scent, (px) => `600 ${px}px Arial, sans-serif`, 7.5 * u, w * 0.82);
  ctx.fillText(o.scent, cx, 79 * u);

  ctx.fillStyle = o.accent;
  fit(ctx, o.size, (px) => `700 ${px}px Arial, sans-serif`, 7.5 * u, w * 0.6);
  ctx.fillText(o.size, cx, 90 * u);
}

export function createLabelTexture(canvas: HTMLCanvasElement): CanvasTexture {
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
