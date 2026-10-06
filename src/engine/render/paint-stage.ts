export type StagePaint = {
  stageId: string;
  localProgress: number;
  sceneTone: 'dark' | 'light';
};

const INK = '#14140f';
const PAPER = '#f4f3ef';
const ACCENT = '#f2c31a';

function size(canvas: HTMLCanvasElement): { width: number; height: number } | null {
  const ratio = window.devicePixelRatio || 1;
  const width = window.innerWidth;
  const height = window.innerHeight;
  const nextWidth = Math.floor(width * ratio);
  const nextHeight = Math.floor(height * ratio);
  if (canvas.width !== nextWidth || canvas.height !== nextHeight) {
    canvas.width = nextWidth;
    canvas.height = nextHeight;
  }
  return { width, height };
}

function subject(ctx: CanvasRenderingContext2D, paint: StagePaint, width: number, height: number) {
  const t = paint.localProgress;
  const cx = width * 0.5;
  const cy = height * 0.42;
  ctx.fillStyle = ACCENT;
  ctx.strokeStyle = paint.sceneTone === 'dark' ? PAPER : INK;
  ctx.lineWidth = 2;
  if (paint.stageId === '2') {
    for (let i = 0; i < 5; i += 1) {
      ctx.save();
      ctx.translate(cx + (i - 2) * 36, cy);
      ctx.rotate((t - 0.5) * 0.6 + i * 0.08);
      ctx.strokeRect(-28, -48, 56, 96);
      ctx.restore();
    }
    return;
  }
  if (paint.stageId === '3') {
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, 40 + i * 28 * (0.4 + t), 18 + i * 10, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    return;
  }
  if (paint.stageId === '4') {
    ctx.beginPath();
    ctx.moveTo(width * 0.2, height * 0.62);
    ctx.quadraticCurveTo(cx, cy, width * (0.2 + 0.6 * t), height * (0.62 - 0.2 * t));
    ctx.stroke();
    return;
  }
  if (paint.stageId === '5') {
    for (let i = 0; i < 12; i += 1) {
      ctx.fillRect(width * 0.28 + (i % 4) * 48, height * 0.32 + Math.floor(i / 4) * 40, 28, 22);
    }
    return;
  }
  ctx.beginPath();
  ctx.arc(cx - 70 - t * 20, cy, 28, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx + 70 + t * 20, cy, 28, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillRect(cx - 10, cy - 36, 20, 72);
}

/** shortcut: flat stand-in per stage, replace when the Port subjects are ported */
export function paintStage(canvas: HTMLCanvasElement, paint: StagePaint): void {
  const box = size(canvas);
  const ctx = canvas.getContext('2d');
  if (!box || !ctx) return;
  const ratio = window.devicePixelRatio || 1;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, box.width, box.height);
  ctx.fillStyle = paint.sceneTone === 'dark' ? INK : PAPER;
  ctx.fillRect(0, 0, box.width, box.height);
  subject(ctx, paint, box.width, box.height);
}
