/* ============================================================
   TECIDO: saias, fitas, capas e cachecóis (Verlet leve)
   Tudo no espaço do corpo: origem no quadril, x para a frente.
   ============================================================ */
let VENTO = 0; // muda com o clima
const COLS = 5, ROWS = 4;
function clothNew() { const s = { c: [], f: [], L: 0 }; for (let i = 0; i < COLS; i++) { const a = []; for (let j = 0; j < ROWS; j++) a.push([0, 0, 0, 0]); s.c.push(a); } for (let j = 0; j < 6; j++) s.f.push([-9 - j * 3, -30 + j * 11, -9 - j * 3, -30 + j * 11]); return s; }
const cRest = (i, j, L, w) => { const u = i / (COLS - 1), v = j / (ROWS - 1); return [lerp(lerp(-7.5, 8.5, u), lerp(-w, w, u), pow(v, .85)), -13 + L * v]; };
function clothFit(cl, L, w) { if (cl.L === L && cl.w === w) return; cl.L = L; cl.w = w; for (let i = 0; i < COLS; i++) for (let j = 0; j < ROWS; j++) { const r = cRest(i, j, L, w), p = cl.c[i][j]; p[0] = p[2] = r[0]; p[1] = p[3] = r[1]; } }
function clothStep(S, vx, vy, face, dt) {
  const cl = S.cl || (S.cl = clothNew()); dt = min(dt, .02); const t = G.t, w = VENTO * face + sin(t * 1.3) * 10 + sin(t * 3.1) * 5, ax = -vx * face * 5.2 + w * 7, ay = 760 - vy * 3.4, k = exp(-3.6 * dt);
  const mv = (p, sx, sy) => { const x = p[0], y = p[1]; p[0] += (x - p[2]) * k + sx * dt * dt; p[1] += (y - p[3]) * k + sy * dt * dt; p[2] = x; p[3] = y; };
  if (cl.L) { const seg = cl.L / (ROWS - 1); for (let i = 0; i < COLS; i++) { const a = cl.c[i], r0 = cRest(i, 0, cl.L, cl.w); a[0][0] = a[0][2] = r0[0]; a[0][1] = a[0][3] = r0[1]; for (let j = 1; j < ROWS; j++) { const r = cRest(i, j, cl.L, cl.w), p = a[j]; mv(p, ax * (.5 + j * .28) + sin(t * 5 + i * 1.3 + j) * 60, ay * .5); p[0] += (r[0] - p[0]) * 5.4 * dt; p[1] += (r[1] - p[1]) * 9 * dt; } }
    for (let q = 0; q < 2; q++) for (let i = 0; i < COLS; i++) for (let j = 1; j < ROWS; j++) { const a = cl.c[i][j - 1], b = cl.c[i][j], dx = b[0] - a[0], dy = b[1] - a[1], d = hypot(dx, dy) || 1, r1 = cRest(i, j, cl.L, cl.w), r0 = cRest(i, j - 1, cl.L, cl.w), L = hypot(r1[0] - r0[0], r1[1] - r0[1]), e = (d - L) / d; b[0] -= dx * e; b[1] -= dy * e; if (S.legL !== undefined && j > 1) { if (i === 0) b[0] = min(b[0], S.legL * j / (ROWS - 1) - 3); if (i === COLS - 1) b[0] = max(b[0], S.legR * j / (ROWS - 1) + 3); } if (i && b[0] < cl.c[i - 1][j][0] + 2) b[0] = cl.c[i - 1][j][0] + 2; } }
  const f = cl.f; f[0][0] = f[0][2] = -9; f[0][1] = f[0][3] = -34; for (let j = 1; j < f.length; j++) mv(f[j], ax * 1.25 - 90 + sin(t * 4 - j * .9) * (60 + abs(vx) * .6), ay); for (let q = 0; q < 3; q++) for (let j = 1; j < f.length; j++) { const a = f[j - 1], b = f[j], dx = b[0] - a[0], dy = b[1] - a[1], d = hypot(dx, dy) || 1, e = (d - 12.4) / d; b[0] -= dx * e; b[1] -= dy * e; if (b[0] > -6) b[0] = -6; }
}
const _still = clothNew();
function clothOf(S, L, w) { const cl = S.cl || _still; if (cl === _still) { cl.L = 0; for (let j = 0; j < 6; j++) { cl.f[j][0] = -10 - j * 2.6 - (S.skirt || 0) * j * .5; cl.f[j][1] = -34 + j * 12; } } clothFit(cl, L, w); return cl; }
function skirtPath(g, cl) { const c = cl.c, n = COLS - 1, R = ROWS - 1; g.beginPath(); g.moveTo(...c[0][0].slice(0, 2)); g.bezierCurveTo(c[0][1][0], c[0][1][1], c[0][2][0], c[0][2][1], c[0][R][0], c[0][R][1]); for (let i = 1; i <= n; i++) { const a = c[i - 1][R], b = c[i][R]; g.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 4.6, b[0], b[1]); } g.bezierCurveTo(c[n][2][0], c[n][2][1], c[n][1][0], c[n][1][1], c[n][0][0], c[n][0][1]); g.closePath(); }
function colLine(g, cl, i) { const c = cl.c[i]; g.beginPath(); g.moveTo(c[0][0], c[0][1]); g.bezierCurveTo(c[1][0], c[1][1], c[2][0], c[2][1], c[ROWS - 1][0], c[ROWS - 1][1]); }
function ribbon(g, cl, col, w0, w1, ox = 0, n = 6) { // largura sempre perpendicular à fita
  const f = cl.f, A = [], B = []; for (let j = 0; j < n; j++) { const a = f[max(0, j - 1)], b = f[min(n - 1, j + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = hypot(dx, dy) || 1, w = lerp(w0, w1, j / (n - 1)) / 2, x = f[j][0] + ox, y = f[j][1]; A.push([x + dy / d * w, y - dx / d * w]); B.push([x - dy / d * w, y + dx / d * w]); }
  g.beginPath(); g.moveTo(...A[0]); for (let j = 1; j < n; j++) g.quadraticCurveTo(...A[j - 1], (A[j - 1][0] + A[j][0]) / 2, (A[j - 1][1] + A[j][1]) / 2); g.lineTo(...A[n - 1]); g.lineTo(...B[n - 1]); for (let j = n - 1; j > 0; j--) g.quadraticCurveTo(...B[j], (B[j - 1][0] + B[j][0]) / 2, (B[j - 1][1] + B[j][1]) / 2); g.lineTo(...B[0]); g.closePath(); g.stroke(); g.fillStyle = col; g.fill();
}
