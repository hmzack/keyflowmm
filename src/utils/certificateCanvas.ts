import { SessionResult } from '../types/typing';

/**
 * Renders a crisp, high-DPI shareable Result Card / Certificate as a downloadable PNG.
 */
export function downloadResultCardPng(result: SessionResult): void {
  const width = 1200;
  const height = 630;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Deep slate background gradient
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#0f172a');
  bg.addColorStop(0.55, '#111c36');
  bg.addColorStop(1, '#091124');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Decorative subtle glow accents
  const glow1 = ctx.createRadialGradient(180, 120, 10, 180, 120, 340);
  glow1.addColorStop(0, 'rgba(245, 158, 11, 0.16)');
  glow1.addColorStop(1, 'rgba(245, 158, 11, 0)');
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, width, height);

  const glow2 = ctx.createRadialGradient(1020, 520, 10, 1020, 520, 360);
  glow2.addColorStop(0, 'rgba(16, 185, 129, 0.14)');
  glow2.addColorStop(1, 'rgba(16, 185, 129, 0)');
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, width, height);

  // Outer crisp border
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
  ctx.lineWidth = 2;
  roundRect(ctx, 28, 28, width - 56, height - 56, 24);
  ctx.stroke();

  // Header brand
  ctx.fillStyle = '#f59e0b';
  ctx.font = '700 28px Inter, system-ui, sans-serif';
  ctx.fillText('KeyFlowMM', 68, 92);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 18px Inter, system-ui, sans-serif';
  ctx.fillText('TYPING PERFORMANCE CERTIFICATE', 246, 91);

  // Date & Language pill top-right
  const dateStr = new Date(result.timestamp).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
  ctx.textAlign = 'right';
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '500 18px Inter, system-ui, sans-serif';
  ctx.fillText(`${result.modeDetail}  •  ${result.language === 'my' ? 'Myanmar Unicode' : 'English QWERTY'}  •  ${dateStr}`, width - 68, 91);
  ctx.textAlign = 'left';

  // Divider line
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(68, 120);
  ctx.lineTo(width - 68, 120);
  ctx.stroke();

  // Primary KPIs on the left
  // Net WPM
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 20px Inter, system-ui, sans-serif';
  ctx.fillText('NET WPM', 68, 184);

  ctx.fillStyle = '#fbbf24';
  ctx.font = '800 116px JetBrains Mono, monospace';
  ctx.fillText(String(Math.round(result.netWpm)), 64, 294);

  // Accuracy
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 20px Inter, system-ui, sans-serif';
  ctx.fillText('ACCURACY', 310, 184);

  ctx.fillStyle = '#34d399';
  ctx.font = '800 84px JetBrains Mono, monospace';
  ctx.fillText(`${Math.round(result.accuracy)}%`, 306, 282);

  // Stars if lesson
  if (typeof result.starsEarned === 'number') {
    const starsText = '★'.repeat(result.starsEarned) + '☆'.repeat(3 - result.starsEarned);
    ctx.fillStyle = '#fbbf24';
    ctx.font = '700 34px Inter, system-ui, sans-serif';
    ctx.fillText(starsText, 68, 354);
  }

  // Secondary stat boxes
  const statCards = [
    { label: 'RAW WPM', value: String(Math.round(result.grossWpm)) },
    { label: 'CONSISTENCY', value: `${Math.round(result.consistency)}%` },
    { label: 'TIME', value: `${Math.round(result.elapsedSeconds)}s` },
    { label: 'CHARS', value: `${result.correctKeystrokes}/${result.totalKeystrokes}` },
  ];

  statCards.forEach((card, idx) => {
    const x = 68 + idx * 272;
    const y = 415;
    const w = 250;
    const h = 104;

    ctx.fillStyle = 'rgba(30, 41, 59, 0.72)';
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
    ctx.lineWidth = 1.5;
    roundRect(ctx, x, y, w, h, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 14px Inter, system-ui, sans-serif';
    ctx.fillText(card.label, x + 22, y + 36);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 32px JetBrains Mono, monospace';
    ctx.fillText(card.value, x + 22, y + 80);
  });

  // Mini WPM Chart on the top-right panel
  const chartX = 590;
  const chartY = 160;
  const chartW = 540;
  const chartH = 215;

  ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, chartX, chartY, chartW, chartH, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 14px Inter, system-ui, sans-serif';
  ctx.fillText('WPM TIMELINE', chartX + 20, chartY + 30);

  const pts = result.timeline;
  if (pts.length >= 2) {
    const padL = 24;
    const padR = 24;
    const padT = 48;
    const padB = 26;
    const innerW = chartW - padL - padR;
    const innerH = chartH - padT - padB;
    const maxWpm = Math.max(40, ...pts.map((p) => Math.max(p.netWpm, p.rawWpm)));

    // Grid lines
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.1)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 3; i++) {
      const gy = chartY + padT + (innerH * i) / 3;
      ctx.beginPath();
      ctx.moveTo(chartX + padL, gy);
      ctx.lineTo(chartX + chartW - padR, gy);
      ctx.stroke();
    }

    // Raw WPM subtle line
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    pts.forEach((p, idx) => {
      const px = chartX + padL + (idx / (pts.length - 1)) * innerW;
      const py = chartY + padT + innerH - (p.rawWpm / maxWpm) * innerH;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
    ctx.setLineDash([]);

    // Net WPM crisp amber line
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    pts.forEach((p, idx) => {
      const px = chartX + padL + (idx / (pts.length - 1)) * innerW;
      const py = chartY + padT + innerH - (p.netWpm / maxWpm) * innerH;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();

    // Error markers
    pts.forEach((p, idx) => {
      if (p.errors > 0) {
        const px = chartX + padL + (idx / (pts.length - 1)) * innerW;
        const py = chartY + padT + innerH - (p.netWpm / maxWpm) * innerH;
        ctx.fillStyle = '#fb7185';
        ctx.beginPath();
        ctx.arc(px, py, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  // Footer
  ctx.fillStyle = '#64748b';
  ctx.font = '500 15px Inter, system-ui, sans-serif';
  ctx.fillText('Generated at keyflowmm.com — Typing Tutor & Speed Test', 68, height - 56);

  const link = document.createElement('a');
  link.download = `keyflowmm-result-${Math.round(result.netWpm)}wpm.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
