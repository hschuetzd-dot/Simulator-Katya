import { node, box, cyl, pipe, sign, shade, PI, mesh } from './renderer.js';
import { metal, ivory } from './textures.js';
const models = [
  [4.19, 1.54, 2.2, 0.05],
  [4, 1.49, 2.62, -0.25],
  [4.12, 1.51, 2.67, -0.23],
  [4.35, 1.36, 2.38, 0.054],
  [4.27, 1.58, 2.22, 0],
  [4.54, 1.58, 2.61, 0.12],
  [3.77, 1.89, 2.64, -0.36],
  [5.39, 2.24, 1.62, 1.56],
];
export function car(r, x, z, i, color, turn = false) {
  const p = node(r.base, x, 0, z);
  p.rotation.y = turn ? PI / 2 : 0;
  const [l, h, a, b] = models[i],
    glass = i === 3 ? 0x171b23 : 0x364854,
    y = i === 3 ? 0.566 : i === 6 ? 0.79 : 0.675;
  r.block(x, z, turn ? l : 1.9, turn ? 1.9 : l, h);
  shade(p, 0, 0, 2.97, l * 1.29, 0.047);
  box(p, color, 0, y, 0, 1.866, 0.713, l);
  box(p, glass, 0, (y + 0.31 + h) / 2, b, 1.686, h - y - 0.31, a);
  box(p, color, 0, h, b, 1.719, 0.105, a - 0.095);
  if (i === 7) box(p, ivory, 0, 1.66, -0.977, 2.09, 2.26, 3.432);
  for (const s of [-1, 1]) {
    const end = (s * l) / 2;
    box(p, 0x353942, 0, y - 0.211, end, 1.957, 0.164, 0.149);
    box(p, metal, 0, y + 0.142, end, 0.747, 0.212, 0.048);
    sign(
      p,
      'Х ' + (155 + i * 63) + ' КТ 63',
      0,
      y - 0.093,
      end + s * 0.091,
      0.64,
      0.153,
      '#f5f2d9',
      '#282728',
      s < 0 ? PI : 0,
    );
    box(p, color, 0.849 * s, (h + y + 0.3) / 2, b, 0.05, h - y - 0.29, 0.092);
    box(p, color, s * 1.029, y + 0.396, b + a * 0.35, 0.242, 0.142, 0.215);
    for (const j of [-1, 1]) {
      box(p, j === 1 ? 0xffedb5 : 0xb81f23, s * 0.658, y + 0.164, (j * l) / 2, 0.424, 0.215, 0.088);
      const k = j * l * 0.324;
      cyl(p, 0x222334, s * 0.887, 0.329, k, 0.661, 0.206, 0.661, 0, 0, PI / 2);
      cyl(p, 0xababab, s * 1.001, 0.329, k, 0.414, 0.048, 0.414, 0, 0, PI / 2);
      cyl(p, metal, s * 1.029, 0.329, k, 0.194, 0.04, 0.194, 0, 0, PI / 2);
      box(p, 0x27232a, s * 0.941, y, b + j * 0.596, 0.017, 0.594, 1.157);
      box(p, color, s * 0.951, y, b + j * 0.596, 0.018, 0.567, 1.128);
      box(p, metal, s * 0.97, y + 0.17, b + j * 0.596 - 0.29, 0.044, 0.048, 0.231);
      pipe(
        p,
        color,
        [s * 0.821, h, b + j * (a * 0.5 - 0.03)],
        [s * 0.843, y + 0.279, b + j * a * 0.5],
        0.097,
      );
    }
  }
}
export function bike(r, x, z, e) {
  const p = node(r.base, x, 0, z),
    h = e ? 0.145 : 0.346;
  for (const a of [-0.68, 0.68]) mesh(p, 'ring', 0x2d2330, a, h, 0, h * 2, h * 2, h * 1.26);
  pipe(p, 0x239186, [-0.68, h, 0], [0.54, h, 0], 0.106);
  pipe(p, metal, [0.68, h, 0], [0.405, 1.24, 0], 0.06);
  box(p, metal, 0.405, 1.24, 0, 0.06, 0.062, 0.61);
  if (!e) {
    pipe(p, metal, [-0.68, h, 0], [0.533, 0.966, 0], 0.07);
    pipe(p, metal, [0, h, 0], [-0.256, 1, 0], 0.066);
    box(p, metal, -0.256, 1, 0, 0.346, 0.106, 0.161);
  }
  r.block(x, z, 1.86, 0.55, 1.28);
}
