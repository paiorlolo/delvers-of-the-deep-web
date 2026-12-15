// Delvers of the Deep — punto de entrada.
// Pantalla de título provisional; todos los gráficos se dibujan por código.

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = canvas.width;
const H = canvas.height;

// Partículas de polvo que suben desde la profundidad
const motes = Array.from({ length: 60 }, () => ({
  x: Math.random() * W,
  y: Math.random() * H,
  r: Math.random() * 1.5 + 0.5,
  v: Math.random() * 12 + 4,
}));

function drawBackground(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#141826');
  g.addColorStop(1, '#030407');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Paredes de roca a los costados
  ctx.fillStyle = '#0a0c12';
  for (const side of [0, 1]) {
    ctx.beginPath();
    const x0 = side ? W : 0;
    ctx.moveTo(x0, 0);
    for (let y = 0; y <= H; y += 30) {
      const d = 90 + Math.sin(y * 0.05 + side * 3) * 25 + Math.sin(y * 0.13) * 10;
      ctx.lineTo(side ? W - d : d, y);
    }
    ctx.lineTo(x0, H);
    ctx.closePath();
    ctx.fill();
  }

  // Resplandor central que pulsa
  const pulse = 0.6 + Math.sin(t * 1.5) * 0.1;
  const glow = ctx.createRadialGradient(W / 2, H * 0.85, 10, W / 2, H * 0.85, 300);
  glow.addColorStop(0, `rgba(80, 200, 255, ${0.25 * pulse})`);
  glow.addColorStop(1, 'rgba(80, 200, 255, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
}

function drawMotes(dt) {
  ctx.fillStyle = 'rgba(160, 220, 255, 0.6)';
  for (const m of motes) {
    m.y -= m.v * dt;
    if (m.y < 0) { m.y = H; m.x = Math.random() * W; }
    ctx.beginPath();
    ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTitle(t) {
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e8d9a8';
  ctx.shadowColor = '#000';
  ctx.shadowBlur = 12;
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('Delvers of the Deep', W / 2, H * 0.4);
  ctx.shadowBlur = 0;

  if (Math.floor(t * 2) % 2 === 0) {
    ctx.fillStyle = '#9fb3c8';
    ctx.font = '20px monospace';
    ctx.fillText('Presioná ENTER para descender', W / 2, H * 0.6);
  }
}

let last = performance.now();
function loop(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  const t = now / 1000;
  drawBackground(t);
  drawMotes(dt);
  drawTitle(t);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
