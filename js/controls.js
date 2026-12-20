import { clamp, V, PI } from './renderer.js';
export function input(doIt, active) {
  const keys = new Set(),
    sticks = new Map(),
    look = { yaw: 0, pitch: 0.26, zoom: 4, sensitivity: 1 },
    axis = { x: 0, z: 0 };
  function clear() {
    keys.clear();
    sticks.clear();
    axis.x = axis.z = 0;
    const knob = document.querySelector('#knob');
    if (knob) knob.style.transform = '';
  }
  addEventListener('blur', clear);
  document.addEventListener('visibilitychange', clear);
  addEventListener('keydown', (e) => {
    if (e.target.matches('input,select,textarea') && e.code !== 'Escape') return;
    if (['Space', 'Tab', 'KeyE', 'KeyF', 'Escape'].includes(e.code)) e.preventDefault();
    if (!e.repeat) {
      keys.add(e.code);
      const id = { KeyE: 'use', KeyF: 'phone', Space: 'jump', Escape: 'back', Tab: 'quests' }[e.code];
      if (id) doIt(id);
    }
  });
  addEventListener('keyup', (e) => keys.delete(e.code));
  addEventListener('pointerdown', (e) => {
    if (!active()) return;
    const el = e.target.closest('[data-hold]') || e.target;
    if (el.id !== 'view' && !el.dataset.hold) return;
    el.setPointerCapture(e.pointerId);
    const key = el.dataset.hold || 'look';
    sticks.set(e.pointerId, { key, x: e.clientX, y: e.clientY, el });
    if (key === 'stick') move(e);
    else if (key !== 'look') keys.add(key);
  });
  function move(e) {
    const p = sticks.get(e.pointerId);
    if (!p || !active()) return;
    if (p.key === 'stick') {
      const b = p.el.getBoundingClientRect(),
        x = e.clientX - b.x - b.width / 2,
        z = e.clientY - b.y - b.height / 2,
        r = Math.max(b.width * 0.34, Math.hypot(x, z));
      axis.x = x / r;
      axis.z = z / r;
      p.el.firstElementChild.style.transform = `translate(${axis.x * 32}px,${axis.z * 32}px)`;
    } else if (p.key === 'look') {
      const other = [...sticks.values()].find((v) => v !== p && v.key === 'look');
      if (other)
        look.zoom = clamp(
          look.zoom +
            (Math.hypot(other.x - p.x, other.y - p.y) -
              Math.hypot(other.x - e.clientX, other.y - e.clientY)) *
              0.015,
          1.65,
          7,
        );
      else {
        look.yaw -= (e.clientX - p.x) * 0.006 * look.sensitivity;
        look.pitch = clamp(look.pitch + (e.clientY - p.y) * 0.005 * look.sensitivity, -0.1, 1.03);
      }
      p.x = e.clientX;
      p.y = e.clientY;
    }
  }
  addEventListener('pointermove', move);
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
    addEventListener(type, (e) => {
      const p = sticks.get(e.pointerId);
      if (!p) return;
      sticks.delete(e.pointerId);
      keys.delete(p.key);
      if (p.key === 'stick') {
        axis.x = axis.z = 0;
        p.el.firstElementChild.style.transform = '';
      }
    });
  addEventListener('wheel', (e) => {
    if (active()) look.zoom = clamp(look.zoom + e.deltaY * 0.004, 1.65, 7);
  });
  function read() {
    const x = axis.x + keys.has('KeyD') - keys.has('KeyA'),
      z = axis.z + keys.has('KeyS') - keys.has('KeyW'),
      n = Math.max(1, Math.hypot(x, z)),
      c = Math.cos(look.yaw),
      s = Math.sin(look.yaw);
    return {
      x: (x * c + z * s) / n,
      z: (z * c - x * s) / n,
      run: keys.has('ShiftLeft') || keys.has('ShiftRight'),
      down: keys.has('KeyC'),
    };
  }
  return { read, clear, look };
}
export function collide(r, x, z, rad = 0.26) {
  return (
    Math.abs(x) > r.w / 2 - rad ||
    Math.abs(z) > r.d / 2 - rad ||
    r.walls.some((b) => Math.abs(x - b.x) < b.a + rad && Math.abs(z - b.z) < b.b + rad)
  );
}
export function movePlayer(r, root, axis, speed, dt) {
  const p = root.position,
    dx = axis.x * speed * dt,
    dz = axis.z * speed * dt,
    n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dz)) / 0.085);
  for (let i = 0; i < n; i++) {
    if (!collide(r, p.x + dx / n, p.z)) p.x += dx / n;
    if (!collide(r, p.x, p.z + dz / n)) p.z += dz / n;
  }
  if (n) {
    const a = Math.atan2(dx, dz) - root.rotation.y;
    root.rotation.y += Math.atan2(Math.sin(a), Math.cos(a)) * (1 - Math.exp(-15 * dt));
  }
}
const target = V(),
  offset = V(),
  focus = V();
export function follow(cam, r, p, look, dt, snap, mode, t) {
  const wide = cam.aspect > 1.12;
  target.set(p.x, 1.21 + p.y * 0.55, p.z);
  if (mode === 'title') {
    const d = wide ? 3.14 : 3.26;
    offset.set(p.x + (wide ? 0.74 : -0.68) + 0.245 * Math.sin(t * 0.19), 1.22, p.z - d);
    target.set(p.x + (wide ? 0.58 * cam.aspect : 0.19 * cam.aspect), wide ? 1.08 : 1.04, p.z);
  } else if (mode === 'wake') {
    offset.set(wide ? 1.25 : 1.55, 2.54, 4.35);
    target.set(-1.85, 0.83, wide ? 2.62 : 2.87);
  } else if (mode === 'work') {
    offset.set(wide ? 1.69 : 1.32, wide ? 2.21 : 2.02, wide ? 1.52 : 0.68);
    target.set(wide ? -0.79 : -0.2, wide ? 1.06 : 0.58, -1.69);
  } else {
    const { yaw: a, pitch: b, zoom } = look,
      c = Math.cos(b),
      len = Math.min(zoom, r.name === 'yard' ? 7 : 3.15);
    const side = wide ? 0.49 : 0.31;
    const dx = Math.cos(a) * side,
      dz = -Math.sin(a) * side;
    if (!collide(r, p.x + dx, p.z + dz, 0.12)) {
      target.x += dx;
      target.z += dz;
    }
    let d = 0.18;
    for (; d < len; d += 0.075) {
      const x = target.x + d * Math.sin(a) * c,
        z = target.z + d * Math.cos(a) * c,
        y = target.y + Math.sin(b) * d;
      if (
        Math.abs(x) > r.w / 2 - 0.51 ||
        Math.abs(z) > r.d / 2 - 0.51 ||
        (r.name !== 'yard' && y > 3.04) ||
        r.walls.some((o) => o.h > y - 0.1 && Math.abs(x - o.x) < o.a + 0.12 && Math.abs(z - o.z) < o.b + 0.12)
      )
        break;
    }
    d = Math.max(0.08, d - 0.08);
    offset.set(target.x + Math.sin(a) * d * c, target.y + Math.sin(b) * d, target.z + Math.cos(a) * d * c);
    if (d < 1.12) snap = true;
  }
  const k = snap ? 1 : 1 - Math.exp(-dt * 13);
  cam.position.lerp(offset, k);
  focus.lerp(target, k);
  cam.lookAt(focus);
  cam.updateMatrixWorld();
  return cam.position.distanceTo(target) > 1.43 || mode === 'wake';
}
