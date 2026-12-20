import { node, mesh, box, ball, cyl, pipe, shade, PI, weld } from './renderer.js';
import { collide } from './controls.js';
export function animal(r, type, x, z, owned = true) {
  const p = node(r.scene, x, 0, z),
    dog = type === 3,
    ham = !type,
    c = [0xdb9d5a, 0xe68c3b, 0x292d38, 0xc48756][type],
    black = 0x211e2c;
  const body = node(p, 0, 0.309, 0),
    tail = node(body, 0, 0.01, -0.29),
    feet = [];
  ball(body, c, 0, 0, 0, 0.378, 0.359, 0.716);
  ball(body, c, 0, 0.164, 0.312, 0.442, 0.422, 0.406);
  ball(body, 0xffdbb0, 0, 0.117, 0.477, 0.224, 0.166, dog ? 0.246 : 0.095);
  ball(body, black, 0, 0.151, dog ? 0.604 : 0.532, 0.075, 0.057, 0.044);
  for (const s of [-1, 1]) {
    if (dog || ham)
      ball(
        body,
        dog ? 0x683728 : c,
        s * 0.19,
        dog ? 0.183 : 0.322,
        0.272,
        0.146,
        dog ? 0.344 : 0.16,
        0.163,
        0,
        0,
        s * 0.286,
      );
    else mesh(body, 'cone', c, s * 0.126, 0.341, 0.31, 0.173, 0.238, 0.15, 0, 0, -s * 0.238);
    ball(body, 0xf7df79, s * 0.086, 0.221, 0.488, 0.067, 0.08, 0.04);
    ball(body, black, s * 0.086, 0.221, 0.501, 0.039, 0.068, 0.035);
    if (!dog && !ham)
      for (let k = 0; k < 3; k++)
        pipe(body, 0xf6debb, [s * 0.057, 0.125, 0.524], [s * 0.28, 0.063 + k * 0.057, 0.533], 0.007);
    for (const a of [-1, 1]) feet.push(ball(body, c, s * 0.115, -0.165, a * 0.222, 0.107, 0.316, 0.136));
  }
  ball(tail, c, 0, 0.112, -0.148, 0.082, 0.448, 0.081, -0.882);
  weld(tail);
  shade(p, 0, 0, 0.95, 1.05);
  const scale = ham ? 0.36 : dog ? 1.18 : 0.82;
  p.scale.setScalar(scale);
  let wheel;
  if (ham) {
    const g = node(r.base, x, 0, z);
    box(g, 0x41918c, 0, 0.269, 0, 1.16, 0.532, 0.787);
    for (let i = -5; i <= 5; i++)
      for (const a of [-1, 1]) cyl(g, 0x889292, i * 0.107, 0.864, a * 0.38, 0.015, 0.743, 0.015);
    box(g, 0x59aba6, 0, 1.256, 0, 1.151, 0.06, 0.805);
    wheel = mesh(r.scene, 'ring', 0xfc7541, x, 0.86, z, 0.721, 0.721, 0.645);
    p.position.y = 0.585;
    r.block(x, z, 1.155, 0.78, 1.25);
  }
  if (owned === true) r.spot('pet', 'Позвать питомца', x, z, 1.46, type);
  const sp = owned === true ? r.spots.at(-1) : null;
  r.ticks.push((t, dt, pos) => {
    const u = t + type * 5;
    tail.rotation.y = Math.sin(u * 5) * 0.81;
    body.rotation.x = Math.sin(u * 3) * 0.05;
    if (ham) {
      if (u % 21 < 12) wheel.rotation.z = u * 2;
      p.rotation.y = 1.57;
      body.rotation.x = u % 21 < 12 ? 0.09 : u % 21 < 17 ? 0.4 + 0.1 * Math.sin(t * 8) : 0.68;
      body.position.y = u % 21 > 17 ? 0.154 : 0.297;
    } else {
      const cycle = u % 54,
        cat = !dog && !ham && owned === true;
      const perch =
        cat &&
        (cycle > 42
          ? [type === 1 ? -0.61 : 0.34, 1.076, 4.63]
          : cycle > 32
            ? [-1.42, 0.746, 2.28]
            : cycle > 23 && r.spots.some((v) => v.id === 'sofa')
              ? [-5.21, 0.47, 0.6]
              : null);
      if (perch) {
        p.position.lerp({ x: perch[0], y: perch[1], z: perch[2] }, 1 - Math.exp(-dt * 5));
        p.rotation.y = cycle > 42 ? Math.PI : Math.PI / 2;
        body.position.y = cycle > 42 ? 0.28 : 0.16;
        body.rotation.x = cycle > 42 ? -0.4 : 0.16;
        if (sp) {
          sp.x = p.position.x;
          sp.z = p.position.z;
        }
        feet.forEach((v) => (v.rotation.x = 1.18));
        return;
      }
      const follow = owned && (dog || Math.sin(u * 0.39) > 0.4);
      if (p.position.y > 0.05) {
        p.position.set(-0.42, 0, 2.08);
      }
      if (owned === 'walk' && Math.hypot(p.position.x - pos.x, p.position.z - pos.z) > 5)
        p.position.set(pos.x + 0.71, 0, pos.z);

      let dx = (follow ? pos.x : x + Math.sin(u * 0.58) * 1.45) - p.position.x,
        dz = (follow ? pos.z : z + Math.cos(u * 0.57) * 1.19) - p.position.z,
        n = Math.hypot(dx, dz);
      const step = n > (follow ? 0.864 : 0.135) ? Math.min(n, dt * (dog ? 3.1 : 0.99)) : 0;
      if (step) {
        p.rotation.y = Math.atan2(dx, dz);
        const a = p.position.x + (dx / n) * step,
          b = p.position.z + (dz / n) * step;
        if (!collide(r, a, p.position.z, 0.136)) p.position.x = a;
        if (!collide(r, p.position.x, b, 0.136)) p.position.z = b;
      }
      body.position.y = step ? 0.319 + 0.047 * Math.abs(Math.sin(u * 11)) : 0.263;
      if (sp) {
        sp.x = p.position.x;
        sp.z = p.position.z;
      }
    }
    feet.forEach((v, i) => (v.rotation.x = Math.sin(u * 12) * (i === 0 || i === 3 ? 0.47 : -0.47)));
  });
  return p;
}
