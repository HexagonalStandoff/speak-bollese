// One centipede at a time, crawling on the wall behind the page content.
const still = matchMedia('(prefers-reduced-motion: reduce)');
/** The visitor's own choice wins. Without one, reduced motion means no centipedes. */
export const crawls = (choice) => choice ?? !still.matches;
const cv = document.getElementById('crawl');
const cx = cv.getContext('2d');
const N = 17, GAP = 15;
let on = false, bug = null, timer = 0, raf = 0, prev = 0, dpr = 1;

function size() { dpr = Math.min(devicePixelRatio || 1, 1.5); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; }
const rand = (a, b) => a + Math.random() * (b - a);

function spawn() {
  // Only walls get crawled on, so stay below the foggy opening scene.
  const hero = document.querySelector('.hero');
  const top = Math.max(60, hero ? hero.getBoundingClientRect().bottom + 50 : 60);
  if (innerHeight - top < 180) return false;
  const left = Math.random() < .5, off = 60;
  const y = () => rand(top + 20, innerHeight - 40) + scrollY;
  const x0 = left ? -off : innerWidth + off, dir = left ? 1 : -1;
  const points = [.25, .5, .75].map((t) => [x0 + dir * t * (innerWidth + off * 2), y()]);
  points.push([x0 + dir * (innerWidth + N * GAP + off * 3), y()]);
  const y0 = y();
  bug = { x: x0, y: y0, a: left ? 0 : Math.PI, points, trail: [], t: 0, minY: top + scrollY, speed: rand(62, 84), scale: innerWidth < 700 ? .95 : 1.5, pause: 0 };
  for (let i = 0; i < N * GAP + 60; i += 2) bug.trail.push([x0 - dir * i, y0]);
  return true;
}

function move(dt) {
  const b = bug;
  if (b.pause > 0) { b.pause -= dt; return; }
  if (Math.random() < dt * .09) b.pause = rand(.4, 1.3); // stops to feel around
  const [tx, ty] = b.points[0];
  let d = Math.atan2(ty - b.y, tx - b.x) - b.a;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  b.a += Math.max(-1.5, Math.min(1.5, d * 1.6)) * dt + Math.sin(b.t * 2.1) * .55 * dt;
  b.t += dt;
  const s = b.speed * dt;
  b.x += Math.cos(b.a) * s; b.y += Math.sin(b.a) * s;
  if (Math.hypot(b.trail[0][0] - b.x, b.trail[0][1] - b.y) >= 2) b.trail.unshift([b.x, b.y]);
  b.trail.length = Math.min(b.trail.length, 400);
  if (Math.hypot(tx - b.x, ty - b.y) < 70) b.points.shift();
  if (!b.points.length) bug = null;
}

function along(trail, dist) {
  let left = dist;
  for (let i = 1; i < trail.length; i++) {
    const [ax, ay] = trail[i - 1], [bx, by] = trail[i], l = Math.hypot(ax - bx, ay - by);
    if (l >= left && l > 0) { const k = left / l; return [ax + (bx - ax) * k, ay + (by - ay) * k]; }
    left -= l;
  }
  return trail[trail.length - 1];
}

function limb(pts, w) {
  cx.lineWidth = w; cx.beginPath(); cx.moveTo(...pts[0]); pts.slice(1).forEach((p) => cx.lineTo(...p)); cx.stroke();
}

function draw() {
  cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, innerWidth, innerHeight);
  if (!bug) return;
  const k = bug.scale, pos = [];
  for (let i = 0; i <= N; i++) pos.push(along(bug.trail, i * GAP * k));
  const seg = (i) => { const [x, y] = pos[i], [px, py] = pos[i + 1]; return [x, y, Math.atan2(y - py, x - px)]; };
  cx.lineJoin = 'round'; cx.lineCap = 'round';
  for (const pass of ['shadow', 'legs', 'body']) for (let i = N - 1; i >= 0; i--) {
    const [x, y, a] = seg(i);
    const w = (i === 0 ? 9 : 11.5 - Math.max(0, i - 9) * .55) * k;
    cx.save(); cx.translate(x, y - scrollY + (pass === 'shadow' ? 6 : 0)); cx.rotate(a);
    if (pass === 'shadow') { cx.fillStyle = 'rgba(8,7,6,.4)'; cx.beginPath(); cx.ellipse(0, 0, 12 * k, w * 1.35, 0, 0, 7); cx.fill(); }
    if (pass === 'legs' && i > 0) for (const s of [-1, 1]) {
      const g = Math.sin(bug.t * 11 - i * .95 + (s > 0 ? Math.PI : 0));
      const back = (i / N - .35) * -16 * k, r = (i === N - 1 ? 1.5 : 1) * k;
      const pts = [[0, s * w * .8], [g * 4 * k + 3 * k, s * (w + 9 * r)], [g * 8 * k + back, s * (w + 23 * r)]];
      cx.strokeStyle = '#2a2219'; limb(pts, 4.4 * k); cx.strokeStyle = '#6c5b47'; limb(pts, 2.4 * k);
    }
    if (pass === 'body') {
      if (i === 0) for (const s of [-1, 1]) { // feelers, then jaws
        const q = Math.sin(bug.t * 3 + s) * 6 * k;
        cx.strokeStyle = '#5a4b3a'; limb([[7 * k, s * 4 * k], [20 * k, s * 13 * k + q * .4], [38 * k, s * 19 * k + q]], 1.7 * k);
        cx.strokeStyle = '#7d6a50'; limb([[6 * k, s * 7 * k], [14 * k, s * 7 * k], [17 * k, s * 2.5 * k]], 2.8 * k);
      }
      const L = GAP * .66 * k, g = cx.createLinearGradient(0, -w, 0, w);
      g.addColorStop(0, '#2f271e'); g.addColorStop(.3, '#6b5a45'); g.addColorStop(.55, '#7d6b53'); g.addColorStop(1, '#2b231b');
      cx.fillStyle = g; cx.strokeStyle = '#1b1611'; cx.lineWidth = 1.3 * k;
      cx.beginPath(); cx.moveTo(L, -w * .72); cx.lineTo(L * 1.1, w * .72); cx.lineTo(-L * .2, w); cx.lineTo(-L, w * .86); cx.lineTo(-L, -w * .86); cx.lineTo(-L * .2, -w); cx.closePath(); cx.fill(); cx.stroke();
      cx.fillStyle = 'rgba(30,22,15,.4)'; cx.beginPath(); cx.arc(((i * 7) % 5 - 2) * k, ((i * 5) % 9 - 4) * k, 2.2 * k, 0, 7); cx.fill();
    }
    cx.restore();
  }
}

function frame(now) {
  const dt = Math.min(.05, (now - prev) / 1000); prev = now;
  if (bug) move(dt);
  draw();
  if (bug) raf = requestAnimationFrame(frame); else { raf = 0; queue(rand(35, 80)); }
}
function queue(sec) {
  clearTimeout(timer);
  if (!on) return;
  timer = setTimeout(() => {
    if (document.hidden || !spawn()) return queue(8);
    prev = performance.now(); raf = requestAnimationFrame(frame);
  }, sec * 1000);
}
export function setCrawl(choice) {
  on = crawls(choice);
  if (!on) { clearTimeout(timer); cancelAnimationFrame(raf); raf = 0; bug = null; draw(); } else if (!raf) queue(9);
}
/** A new page has a new wall. */
export function clearCrawl() { if (bug) { cancelAnimationFrame(raf); raf = 0; bug = null; draw(); queue(rand(14, 30)); } }
addEventListener('resize', size); size();
