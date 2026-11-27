// charts.js — small canvas charts drawn with plain Canvas 2D, no libraries.
// Every chart reads its numbers from the data it is handed, so the picture
// always matches the figures printed next to it.

function setupCanvas(canvas, height) {
  const ratio = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || canvas.parentElement.clientWidth || 600;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  canvas.style.height = height + "px";
  const ctx = canvas.getContext("2d");
  ctx.scale(ratio, ratio);
  return { ctx, width, height };
}

function moneyShort(value) {
  return "$" + Math.round(value).toLocaleString("en-US");
}

// Horizontal bars: one bar per category, actual spending against the
// budget line. `rows` is [{label, spent, budget, color}].
export function drawBudgetBars(canvas, rows) {
  const rowH = 34;
  const height = rows.length * rowH + 34;
  const { ctx, width } = setupCanvas(canvas, height);
  const max = Math.max(...rows.map((r) => Math.max(r.spent, r.budget))) * 1.08;
  const labelW = 108;
  const barW = width - labelW - 132;
  ctx.font = "12px system-ui, sans-serif";
  ctx.textBaseline = "middle";
  rows.forEach((r, i) => {
    const y = 14 + i * rowH;
    ctx.fillStyle = "#1e293b";
    ctx.textAlign = "right";
    ctx.fillText(r.label, labelW - 10, y + 9);
    // budget track
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(labelW, y, barW, 18);
    // spent bar
    ctx.fillStyle = r.color;
    ctx.fillRect(labelW, y, Math.max(2, (r.spent / max) * barW), 18);
    // budget marker
    const bx = labelW + (r.budget / max) * barW;
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(bx - 1, y - 3, 2, 24);
    ctx.fillStyle = "#334155";
    ctx.textAlign = "left";
    ctx.fillText(moneyShort(r.spent) + " / " + moneyShort(r.budget), labelW + barW + 8, y + 9);
  });
  ctx.fillStyle = "#64748b";
  ctx.textAlign = "left";
  ctx.fillText("Dark tick = budget. Bars show what November actually cost.", 0, height - 8);
}

// Donut: the 50/30/20 split as it actually landed in November.
// `parts` is [{label, value, color}]; `center` is the big middle label.
export function drawDonut(canvas, parts, center) {
  const { ctx, width, height } = setupCanvas(canvas, 210);
  const cx = 105;
  const cy = 105;
  const radius = 84;
  const total = parts.reduce((s, p) => s + p.value, 0);
  let start = -Math.PI / 2;
  parts.forEach((p) => {
    const sweep = (p.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, start, start + sweep);
    ctx.closePath();
    ctx.fillStyle = p.color;
    ctx.fill();
    start += sweep;
  });
  ctx.beginPath();
  ctx.arc(cx, cy, 56, 0, Math.PI * 2);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 20px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(center, cx, cy - 8);
  ctx.fillStyle = "#64748b";
  ctx.font = "12px system-ui, sans-serif";
  ctx.fillText("left over", cx, cy + 14);
  // legend on the right of the ring
  let ly = 52;
  ctx.textAlign = "left";
  ctx.font = "13px system-ui, sans-serif";
  parts.forEach((p) => {
    ctx.fillStyle = p.color;
    ctx.fillRect(208, ly - 6, 12, 12);
    ctx.fillStyle = "#1e293b";
    const pct = Math.round((p.value / total) * 1000) / 10;
    ctx.fillText(p.label + " — " + pct + "%", 226, ly);
    ly += 26;
  });
}

// Grouped vertical bars: income vs spending for six months.
export function drawTrend(canvas, months) {
  const height = 230;
  const { ctx, width } = setupCanvas(canvas, height);
  const max = Math.max(...months.map((m) => m.income)) * 1.1;
  const plotTop = 18;
  const plotBottom = height - 30;
  const plotH = plotBottom - plotTop;
  const groupW = (width - 20) / months.length;
  const barW = Math.min(26, (groupW - 18) / 2);
  ctx.font = "11px system-ui, sans-serif";
  ctx.textBaseline = "alphabetic";
  // gridlines
  ctx.strokeStyle = "#e2e8f0";
  ctx.fillStyle = "#64748b";
  ctx.textAlign = "right";
  [0, 0.5, 1].forEach((f) => {
    const y = plotBottom - f * plotH;
    ctx.beginPath();
    ctx.moveTo(44, y);
    ctx.lineTo(width - 4, y);
    ctx.stroke();
    ctx.fillText(moneyShort(max * f), 40, y + 4);
  });
  months.forEach((m, i) => {
    const gx = 50 + i * groupW;
    const ih = (m.income / max) * plotH;
    const sh = (m.spending / max) * plotH;
    ctx.fillStyle = "#2563eb";
    ctx.fillRect(gx, plotBottom - ih, barW, ih);
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(gx + barW + 4, plotBottom - sh, barW, sh);
    ctx.fillStyle = "#334155";
    ctx.textAlign = "center";
    ctx.fillText(m.month, gx + barW + 2, height - 10);
  });
  ctx.fillStyle = "#2563eb";
  ctx.fillRect(width - 150, 2, 12, 12);
  ctx.fillStyle = "#1e293b";
  ctx.textAlign = "left";
  ctx.fillText("Income", width - 134, 12);
  ctx.fillStyle = "#f59e0b";
  ctx.fillRect(width - 78, 2, 12, 12);
  ctx.fillStyle = "#1e293b";
  ctx.fillText("Spending", width - 62, 12);
}
