import * as T from 'three';
import { node, mesh, ball, box, cyl, pipe, shade, plane, sign, PI } from './renderer.js';
import { wood, metal, ivory, door, surface } from './textures.js';
const tags = [
  'Катя + Дима ♥',
  'Здесь был Вован',
  'Верните лето',
  'Жизнь — боль',
  'Слава, верни 500 рублей',
  'Не парковаться!',
  'Куплю гараж',
  'Продам картошку',
  'Ремонт телевизоров',
  'Работа на дому',
  'Кто опять сломал домофон?',
  'Маша, выходи!',
  'Спартак чемпион',
  'Задолбала эта работа',
  'Вася, ты дурак',
  'До зарплаты три дня',
  'Не ссать!',
  'ЖКХ, вы где?',
  'Да блин!',
  'Какого хр*на?',
];
export function panel(r, x, z, ang, id, far = false) {
  const p = node(r.base, x, 0, z);
  p.rotation.y = ang;
  const glass = [0x51677a, 0x7094a1, 0x41586a, 0x888990],
    bal = [0xa8674c, 0x53787c, 0xddd4b9, 0x94afa9];
  r.windows ??= new T.MeshLambertMaterial({ color: 0x787777, emissive: 0xffac44 });
  r.windows.userData.keep = true;
  r.windows.userData.owned = true;
  box(p, 0x89857a, 0, 7.53, -5.24, 36, 15.06, 10.22);
  if (!far)
    r.block(
      x - 5.24 * Math.sin(ang),
      z - 5.24 * Math.cos(ang),
      Math.abs(Math.sin(ang)) > 0.5 ? 10.5 : 36,
      Math.abs(Math.sin(ang)) > 0.5 ? 36 : 10.5,
      16,
    );
  box(p, 0x6a6b63, 0, 15.24, -5.1, 36.57, 0.433, 10.98);
  box(p, 0xaea697, 0, 15.83, -3.3, 4.7, 1.4, 2.4);
  const colors = ['#d0bfa1', '#dbd0b9', '#b9b5a8', '#d3c4b1'].map((c) => surface('concrete', c));
  for (let j = 0; j < 5; j++)
    for (let i = -5; i <= 5; i++) {
      const a = i * 3.25,
        y = j * 3 + 1.64,
        n = Math.abs(323 + i * 71 + j * 19 + id * 33);
      box(p, colors[n % 4], a, y - 0.11, -0.07, 3.21, 2.945, 0.192);
      if (!j && i % 4 === 0) {
        if (id === 5 && a === 0) {
          const hinge = node(r.scene, 0.73, 0, z);
          r.hinges = [hinge];
          const pivot = node(hinge, -0.73, 0, 0);
          pivot.rotation.y = PI;
          door(pivot, 0, 0, 0, 'ПОДЪЕЗД 2', 0x38504b);
        } else door(p, a, 0, 0, 'ПОДЪЕЗД ' + (i / 4 + 2), 0x38504b);
        box(p, 0xb7b2a1, a, 2.54, 0.793, 3.19, 0.224, 1.895);
        box(p, 0x59645f, a, 2.685, 0.806, 3.22, 0.075, 1.917);
        for (const s of [-1, 1])
          pipe(p, metal, [a + s * 1.35, 1.74, 0.06], [a + s * 1.35, 2.48, 1.29], 0.063);
        sign(p, 'ПАНЕЛЬНАЯ  ' + id, a + 1.99, 2.26, 0.051, 1.49, 0.384);
        sign(p, 'ОБЪЯВЛЕНИЯ', a - 1.11, 1.51, 0.051, 0.618, 0.46, '#fff0c8', '#5f4540');
        continue;
      }
      box(p, ivory, a, y, 0.049, 1.858, 1.696, 0.12);
      box(p, n % 5 ? glass[n % 4] : r.windows, a, y, 0.12, 1.699, 1.54, 0.044);
      box(p, ivory, a + 0.204, y, 0.16, 0.069, 1.58, 0.054);
      box(p, ivory, a, y + 0.341, 0.16, 1.71, 0.057, 0.044);
      box(p, ivory, a, y - 0.877, 0.17, 2.016, 0.113, 0.335);
      for (const s of [-1, 1])
        if ((n + s) % 3) box(p, bal[(n + j) % 4], a + s * 0.71, y, 0.151, 0.22, 1.5, 0.018);
      if (j && i % 3 === 0) {
        box(p, 0xc3bba4, a, y - 1.32, 0.567, 2.944, 0.153, 1.259);
        box(p, bal[(n + j * 2) % 4], a, y - 0.83, 1.141, 2.82, 0.878, 0.105);
        for (const s of [-1, 1]) box(p, bal[n % 4], a + s * 1.35, y - 0.83, 0.62, 0.09, 0.9, 1);
        if (n % 3) {
          box(p, 0x718b9c, a, y + 0.45, 1.13, 2.84, 1.704, 0.089);
          box(p, ivory, a, y + 1.296, 1.13, 2.967, 0.117, 0.274);
        }
        for (let k = -2; k <= 2; k++)
          box(p, ivory, a + 0.681 * k, y + (n % 3 ? 0.45 : -0.83), 1.205, 0.052, n % 3 ? 1.72 : 0.96, 0.087);
      } else if (n % 7 === 1) {
        box(p, ivory, a + 1, y - 1.166, 0.35, 0.87, 0.494, 0.533);
        cyl(p, metal, a + 1.14, y - 1.154, 0.627, 0.372, 0.03, 0.379, PI / 2);
      }
    }
  for (const s of [-1, 1]) {
    cyl(p, 0x8c867d, s * 11.37, 7.57, 0.24, 0.188, 15.12, 0.188);
    cyl(p, metal, s * 7, 16.58, -2, 0.067, 3.12, 0.067);
    for (let i = 0; i < 4; i++) box(p, metal, s * 7, 17.89 - i * 0.286, -2, 1.63 - i * 0.21, 0.04, 0.05);
    ball(p, ivory, s * 10.91, 10.55, 0.429, 1.015, 1.064, 0.232, -0.37, s * 0.48);
  }
  for (let i = 0; i < 4; i++) {
    const a = [-15, -5, 5, 15][i];
    sign(
      p,
      tags[((id - 5) * 4 + i + 20) % 20],
      a,
      0.48,
      0.053,
      3.01,
      0.537,
      null,
      i % 2 ? '#59293d' : '#2b4240',
      0,
      'italic bold',
    ).rotation.z = i % 2 ? 0.052 : -0.047;
    for (let j = 0; j < 9; j++)
      box(
        p,
        0xa7a090,
        a + Math.random() * 1.91,
        0.123 + Math.random() * 0.218,
        0.04,
        0.133 + Math.random() * 0.29,
        0.117,
        0.019,
      );
  }
}
export function storefront(r) {
  const p = node(r.base, 0, 0, -24);
  r.block(0, -29, 21, 10, 5);
  box(p, surface('brick', '#cb976e'), 0, 2.46, -5.09, 21, 4.92, 10);
  box(p, 0x247044, 0, 3.43, 0.05, 21.32, 0.429, 0.85);
  box(p, 0xd92d34, 0, 4.33, 0.06, 21.43, 1.563, 0.891);
  sign(p, 'Пятёрочка', 0.542, 4.305, 0.513, 7.87, 1.525, '#d92d34');
  const logo = new T.MeshBasicMaterial({ transparent: true });
  logo.userData.keep = true;
  logo.userData.owned = true;
  new T.TextureLoader().load(
    new URL('../assets/images/five.svg', import.meta.url).href,
    (map) => {
      map.colorSpace = T.SRGBColorSpace;
      logo.map = map;
      logo.needsUpdate = true;
    },
    undefined,
    () => {
      logo.visible = false;
      sign(p, '5', -4.416, 4.309, 0.53, 1.506, 1.55, '#ce3832');
    },
  );
  plane(p, logo, -4.413, 4.309, 0.534, 1.526, 1.526);
  for (let i = -3; i <= 3; i++) {
    const x = i * 2.83;
    if (i === 0) {
      const gate = node(r.scene, 0, 0, -23.81);
      for (const side of [-1, 1]) {
        const leaf = node(gate, side * 0.69, 0, 0);
        box(leaf, 0x557578, 0, 1.44, 0, 1.35, 2.88, 0.085);
        box(leaf, 0x91c4c6, 0, 1.41, 0.054, 1.218, 2.74, 0.026);
        box(leaf, 0x397d52, 0, 1.363, 0.08, 1.343, 0.156, 0.016);
        const push = box(leaf, ivory, -side * 0.531, 1.17, 0.102, 0.056, 0.591, 0.085);
        r.ticks.push((t, dt, pos) => {
          const near = Math.hypot(pos.x, pos.z + 24) < 3.05;
          leaf.position.x += (side * (near ? 1.964 : 0.69) - leaf.position.x) * (1 - Math.exp(-dt * 5));
        });
      }
      box(p, 0x344c47, 0, 1.46, 0.016, 2.82, 2.93, 0.115);
      box(p, 0x344c47, 0, 2.945, 0.29, 2.82, 0.395, 0.12);
      continue;
    }
    box(p, 0x384652, x, 1.56, 0, 2.807, 3.08, 0.165);
    for (const s of [-1, 1]) box(p, 0x82adb1, x + s * 0.68, 1.56, 0.092, 1.289, 2.856, 0.074);
    box(p, 0x489e56, x, 1.41, 0.148, 2.79, 0.215, 0.025);
    if (i)
      sign(
        p,
        ['Выгодно', 'Скидка 30%', 'Только сегодня'][Math.abs(i) - 1],
        x,
        1.77,
        0.177,
        2.18,
        0.86,
        i % 2 ? '#dd3038' : '#357b44',
      );
  }
  sign(p, 'ВХОД', 0, 2.935, 0.361, 1.16, 0.41, '#228040');
  for (let i = 0; i < 4; i++) {
    const x = 4 + i * 0.44;
    for (const z of [0.63, 1.46]) cyl(p, metal, x, 0.502, z, 0.072, 0.88, 0.072);
    for (let j = 0; j < 4; j++) box(p, metal, x, 0.37 + j * 0.148, 1.044, 0.04, 0.044, 0.878);
    box(p, 0xd83b33, x - 0.21, 0.98, 1.46, 0.541, 0.077, 0.077);
  }
  r.block(4.5, -22.9, 2, 1, 1);
  r.spot('shop', 'Войти в Пятёрочку', 0, -23.73, 2.31);
}
