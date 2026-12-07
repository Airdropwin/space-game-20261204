import { BELT, FIELD, PLANETS, SHIP_RADIUS } from './config.js';

function glow(ctx, color, blur) { ctx.shadowColor = color; ctx.shadowBlur = blur; }

export function createRenderer(canvas, stars) {
  const ctx = canvas.getContext('2d');
  let width = 1200; let height = 720; let scale = 1; let offsetX = 0; let offsetY = 0;
  function resize() {
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const rect = canvas.getBoundingClientRect(); canvas.width = Math.round(rect.width * ratio); canvas.height = Math.round(rect.height * ratio);
    width = canvas.width; height = canvas.height; scale = Math.min(width / FIELD.width, height / FIELD.height); offsetX = (width - FIELD.width * scale) / 2; offsetY = (height - FIELD.height * scale) / 2;
  }
  function text(value, x, y, size, color, align = 'left', weight = 700) {
    ctx.font = `${weight} ${size}px Arial, sans-serif`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = color; ctx.fillText(value, x, y);
  }
  function drawBackdrop() {
    const bg = ctx.createLinearGradient(0, 0, width, height); bg.addColorStop(0, '#070d1a'); bg.addColorStop(0.55, '#090d20'); bg.addColorStop(1, '#081222'); ctx.fillStyle = bg; ctx.fillRect(0, 0, width, height);
    ctx.save(); ctx.translate(offsetX, offsetY); ctx.scale(scale, scale);
    for (const star of stars) { ctx.globalAlpha = star.a; ctx.fillStyle = '#b9d9ff'; ctx.beginPath(); ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2); ctx.fill(); }
    ctx.globalAlpha = 1;
    const nebula = ctx.createRadialGradient(616, 350, 5, 616, 350, 390); nebula.addColorStop(0, '#27315a66'); nebula.addColorStop(1, '#070d1a00'); ctx.fillStyle = nebula; ctx.fillRect(120, 0, 900, 720);
    ctx.restore();
  }
  function drawBelt() {
    ctx.save(); ctx.setLineDash([3, 10]); ctx.lineWidth = 22; ctx.strokeStyle = '#99774b16'; ctx.beginPath(); ctx.ellipse(BELT.x, BELT.y, BELT.rx, BELT.ry, -0.14, 0.18, Math.PI * 1.9); ctx.stroke();
    ctx.lineWidth = 1; ctx.strokeStyle = '#e9b96d22'; ctx.beginPath(); ctx.ellipse(BELT.x, BELT.y, BELT.rx + 2, BELT.ry + 1, -0.14, 0.18, Math.PI * 1.9); ctx.stroke(); ctx.setLineDash([]);
    for (let i = 0; i < BELT.count; i += 1) {
      const t = i / BELT.count * Math.PI * 2; const x = BELT.x + Math.cos(t) * BELT.rx; const y = BELT.y + Math.sin(t) * BELT.ry;
      ctx.fillStyle = i % 3 === 0 ? '#edc181' : '#827767'; ctx.beginPath(); ctx.arc(x, y, i % 4 === 0 ? 3 : 1.8, 0, Math.PI * 2); ctx.fill();
    }
    text('ASTEROID BELT', BELT.x - 13, BELT.y + 149, 13, '#a88d68', 'center', 800); ctx.restore();
  }
  function drawStar() {
    const { x, y } = FIELD.star; const g = ctx.createRadialGradient(x, y, 9, x, y, 62); g.addColorStop(0, '#fff5b8'); g.addColorStop(.18, '#ffbd69'); g.addColorStop(.54, '#ff7641'); g.addColorStop(1, '#ff633000');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 62, 0, Math.PI * 2); ctx.fill(); ctx.save(); glow(ctx, '#ff8e52', 34); ctx.fillStyle = '#ffd989'; ctx.beginPath(); ctx.arc(x, y, 21, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.fill(); text('HELIOS', x, y + 78, 15, '#ffb779', 'center', 900); text('HEAT ZONE', x, y + 97, 12, '#ba786b', 'center', 700);
  }
  function drawPlanet(planet) {
    const { x, y, r, color, glow: tint } = planet;
    ctx.save();
    if (planet.ring) { ctx.strokeStyle = `${color}aa`; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(x, y, r + 21, r * .43, -.18, 0, Math.PI * 2); ctx.stroke(); ctx.strokeStyle = '#ead5ff55'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(x, y, r + 28, r * .54, -.18, 0, Math.PI * 2); ctx.stroke(); }
    glow(ctx, tint, 25); ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r + 4, 0, Math.PI * 2); ctx.stroke(); ctx.shadowBlur = 0;
    const sphere = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .08, x, y, r); sphere.addColorStop(0, '#ffffff'); sphere.addColorStop(.13, tint); sphere.addColorStop(.58, color); sphere.addColorStop(1, '#11172b'); ctx.fillStyle = sphere; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = .34; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r * .68, .35, 2.7); ctx.stroke(); ctx.globalAlpha = 1;
    ctx.setLineDash([4, 4]); ctx.strokeStyle = `${color}cc`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r + 21, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    text(planet.name, x, y + r + 37, 15, '#f0f7ff', 'center', 900); text(planet.site, x, y + r + 56, 12, color, 'center', 700); ctx.restore();
  }
  function drawStation() {
    const { x, y } = FIELD.station; ctx.save();
    ctx.strokeStyle = '#70c9f588'; ctx.lineWidth = 2; ctx.setLineDash([5, 6]); ctx.beginPath(); ctx.arc(x, y, 34, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    glow(ctx, '#50c8ff', 18); ctx.strokeStyle = '#80e2ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 22, y - 12); ctx.lineTo(x + 22, y - 12); ctx.lineTo(x + 13, y + 10); ctx.lineTo(x - 13, y + 10); ctx.closePath(); ctx.stroke(); ctx.shadowBlur = 0; ctx.fillStyle = '#102d48'; ctx.fill();
    ctx.fillStyle = '#d5f8ff'; ctx.fillRect(x - 7, y - 5, 14, 5); text('KESTREL STATION', x, y + 48, 15, '#9ddff4', 'center', 900); text('HOME DOCK', x, y + 66, 12, '#678ba3', 'center', 700); ctx.restore();
  }
  function drawShards(shards, tick = 0) {
    for (let i = 0; i < shards.length; i += 1) { const shard = shards[i]; if (!shard.active) continue;
      const pulse = 1 + Math.sin(tick * .055 + i * 1.3) * .18; ctx.save(); glow(ctx, '#69f4d5', 17); ctx.translate(shard.x, shard.y); ctx.rotate(Math.PI / 4); ctx.fillStyle = '#80ffe1'; ctx.fillRect(-5 * pulse, -5 * pulse, 10 * pulse, 10 * pulse); ctx.restore();
    }
  }
  function drawPath(points, predicted = false) {
    if (!points || points.length < 2) return; ctx.save(); ctx.beginPath(); ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i].x, points[i].y);
    if (predicted) { ctx.setLineDash([7, 8]); ctx.lineWidth = 2; ctx.strokeStyle = '#73f6dc88'; } else { ctx.lineWidth = 3; const grad = ctx.createLinearGradient(points[0].x, points[0].y, points[points.length - 1].x, points[points.length - 1].y); grad.addColorStop(0, '#5df4d8bb'); grad.addColorStop(1, '#7de7ff11'); ctx.strokeStyle = grad; }
    ctx.stroke(); ctx.restore();
  }
  function drawShip(state, aim = null) {
    const x = state.x; const y = state.y; const angle = state.launched ? Math.atan2(state.vy, state.vx) : state.angle; ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
    if (state.launched) { ctx.fillStyle = '#ffb566'; ctx.beginPath(); ctx.moveTo(-8, -4); ctx.lineTo(-19 - Math.random() * 4, 0); ctx.lineTo(-8, 4); ctx.fill(); }
    glow(ctx, '#5ad7ff', 14); ctx.fillStyle = '#dffaff'; ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(-8, -7); ctx.lineTo(-5, 0); ctx.lineTo(-8, 7); ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0; ctx.strokeStyle = '#62dbff'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore();
    if (aim && !state.launched) { ctx.save(); ctx.strokeStyle = '#efffffcc'; ctx.lineWidth = 2; ctx.setLineDash([7, 6]); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(aim.x, aim.y); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = '#e8ffff'; ctx.beginPath(); ctx.arc(aim.x, aim.y, 5, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  }
  function drawMap(state, options = {}) {
    drawBackdrop(); ctx.save(); ctx.translate(offsetX, offsetY); ctx.scale(scale, scale);
    for (const planet of PLANETS) { const radius = 103 + planet.r * 1.4; ctx.strokeStyle = '#55729b20'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(FIELD.star.x, FIELD.star.y, radius * (planet.x < FIELD.star.x ? .75 : 1.4), radius * (planet.y < FIELD.star.y ? .7 : 1), 0, 0, Math.PI * 2); ctx.stroke(); }
    drawBelt(); drawStar(); for (const planet of PLANETS) drawPlanet(planet); drawStation(); drawShards(state.shards, state.ticks);
    if (state.launched) drawPath(state.path, false); else if (options.prediction) drawPath(options.prediction, true);
    drawShip(state, options.aim);
    ctx.restore();
  }
  function draw(state, options = {}) {
    drawMap(state, options);
    if (options.banner) { ctx.save(); ctx.fillStyle = '#06101ddd'; ctx.fillRect(offsetX + 18 * scale, offsetY + 18 * scale, 340 * scale, 43 * scale); text(options.banner.toUpperCase(), offsetX + 32 * scale, offsetY + 39 * scale, 18 * scale, '#7bf3da', 'left', 900); ctx.restore(); }
  }
  resize(); window.addEventListener('resize', resize);
  function point(event) { const rect = canvas.getBoundingClientRect(); return { x: (event.clientX - rect.left) * canvas.width / rect.width, y: (event.clientY - rect.top) * canvas.height / rect.height }; }
  function toWorld(pixel) { return { x: (pixel.x - offsetX) / scale, y: (pixel.y - offsetY) / scale }; }
  return { draw, point, toWorld, resize };
}
