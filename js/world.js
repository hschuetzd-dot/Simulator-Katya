import * as T from 'three';
import { room, node, ball, rock, pipe, box, mesh, cyl, sign, shade, PI, batch } from './renderer.js';
import { panel, storefront } from './buildings.js';
import { wood, metal, ivory, surface } from './textures.js';
import { car, bike } from './vehicles.js';
import { person, birds } from './npc.js';
import { weather } from './weather.js';
import { animal } from './pets.js';
export function yard(cars = {}) {
  const r = room('yard', 120, 120),
    { base: p, block, spot } = r;
  let seed = 781;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  box(p, surface('grass', '#88a554'), 0, -0.153, 0, 150, 0.25, 150);
  const road = surface('road', '#797978'),
    stone = surface('road', '#aaa498');
  function path(x, z, a, b, c = stone) {
    box(p, c, x, -0.026, z, a, 0.055, b);
    for (const s of [-1, 1])
      box(
        p,
        0xcccabb,
        x + (a < b ? (s * a) / 2 : 0),
        0.026,
        z + (a >= b ? (s * b) / 2 : 0),
        a < b ? 0.118 : a,
        0.089,
        a < b ? b : 0.118,
      );
  }
  path(0, 0, 4.7, 51);
  path(0, 0, 89, 5);
  path(0, 21, 48, 6);
  path(0, -21, 48, 6);
  for (const s of [-1, 1]) path(23 * s, 0, 7, 120, road);
  for (const s of [-1, 1])
    for (let i = -9; i <= 9; i++) box(p, ivory, 23 * s, 0.017, i * 6, 0.122, 0.016, 2.57);
  path(11, 14, 16, 7.3, road);
  path(-12, -14, 16, 7.3, road);
  panel(r, 0, 24, PI, 5);
  panel(r, -34, -13, PI / 2, 6);
  panel(r, 34, 11, -PI / 2, 7);
  panel(r, 0, 52, PI, 8);
  panel(r, 0, -52, 0, 9);
  spot('entry', 'Зайти в подъезд', 0, 23.64, 2.13);
  storefront(r);
  birds(r);
  function bench(x, z, a = 0, occupied = false) {
    const g = node(p, x, 0, z);
    g.rotation.y = a;
    for (const s of [-1, 1])
      for (const k of [-1, 1]) cyl(g, metal, s * 1.14, 0.238, k * 0.249, 0.087, 0.476, 0.087);
    for (let i = 0; i < 4; i++) box(g, wood, 0, 0.447, i * 0.158 - 0.24, 2.84, 0.086, 0.142);
    for (let i = 0; i < 3; i++) box(g, wood, 0, 0.69 + i * 0.164, -0.29, 2.84, 0.129, 0.065);
    for (const s of [-1, 1]) box(g, metal, s * 1.132, 0.694, -0.31, 0.064, 0.723, 0.062);
    block(x, z, 2.84, 0.66, 1.12);
    shade(p, x, z, 3.8, 1.37, 0.04);
    if (!occupied) spot('bench', 'Посидеть на лавочке', x, z, 1.56, a);
  }
  bench(-3.76, 22.43, PI, true);
  bench(4.53, 5.48, PI);
  bench(-6, -4.41);
  bench(12, -12.66);
  person(r, -3.22, 22.27, 'Саня', -1, 2, 'sit', PI);
  person(r, -4.39, 22.27, 'Вован', 4, 0, 'sit', PI);
  for (const x of [-3.1, -3.5, -4.66]) {
    cyl(p, 0x475331, x, 0.16, 21.69, 0.105, 0.264, 0.105);
    cyl(p, 0x475331, x, 0.32, 21.69, 0.048, 0.12, 0.048);
  }
  person(r, 3.86, 17.41, 'Валентина Петровна', 0, 1, '', -2.27);
  person(r, -6, 9, 'Дядя Витя', 1, 2);
  person(r, 6, 9, 'Соседка', 2, 1);
  person(r, 3.6, -4, 'Дворник', 3, 2);
  person(r, -3.19, -20.56, 'Курьер', 6, 2);
  person(r, -10, 20, 'Лёха', -1, 2);
  person(r, -11.38, 20.72, 'Серёга', -1, 2);
  person(r, 9, -2.14, 'Прохожая', -1, 1, '', 0, 6);
  person(r, -16, -6.8, 'Собачница', -1, 1, '', 0, 3);
  animal(r, 3, -15, -6.8, false);
  person(r, 28, -19, 'Автомеханик', -1, 2, 'crouch');
  car(r, 30, -19, 0, 0x916045);
  const colors = [0xf2e5c4, 0x567c82, 0x586579, 0x201e26, 0x813334, 0xc0c1ba, 0x587044, 0xddd8bc];
  for (let i = 0; i < 8; i++)
    car(r, i < 4 ? -(5.42 + i * 3.546) : 5.42 + (i - 4) * 3.54, i < 4 ? -14 : 14, i, colors[i]);
  car(r, 4.68, 21.26, 3, 0x171721, true);
  for (const i of Object.keys(cars))
    if (cars[i]) {
      if (i < 2) bike(r, -7 - i * 2.35, 22.53, !!+i);
      else car(r, 9 + (i - 2) * 2.85, 21.06, [0, 0, 0, 2, 3, 4, 5][i], colors[i - 2]);
    }
  const crowns = node(r.scene);
  function tree(x, z, birch) {
    const h = 4 + rand() * 2.57;
    block(x, z, 0.469, 0.476, 5);
    cyl(p, birch ? 0xe7ded0 : 0x684d38, x, h * 0.411, z, 0.339, h * 0.83, 0.339);
    shade(p, x, z, 5.61, 4.82, 0.03);
    if (birch)
      for (let i = 0; i < 11; i++)
        box(p, 0x534539, x + 0.058 * Math.sin(i), 0.18 + i * 0.314, z, 0.282, 0.076, 0.359, 0, i, 0.125);
    for (let k = 0; k < 6; k++) {
      const dx = Math.cos(k * 2.14),
        dz = Math.sin(k * 2.14);
      if (k < 3) pipe(p, 0x654e3a, [x, h * 0.5, z], [x + dx * 1.27, h * 0.766, z + dz * 1.27], 0.11);
      rock(
        crowns,
        [0x648f42, 0x83a748, 0x9bba51, 0x618040][k % 4],
        x + dx * (birch ? 1.31 : 0.725),
        h + (k - 2) * 0.486,
        z + dz,
        2.73,
        3.64,
        2.98,
        k,
        k * 0.2,
      );
    }
  }
  for (const s of [-1, 1])
    for (const z of [-17, -9, -5, 6.8, 12.5, 17]) tree(s * (3.28 + rand() * 1.8), z, z !== -5);
  for (let i = 0; i < 45; i++) {
    const x = (i % 2 ? -1 : 1) * (27 + rand() * 5);
    tree(x, rand() * 96 - 48, i % 2);
  }
  for (let i = 0; i < 100; i++) {
    const x = (i % 2 ? -1 : 1) * (3.1 + rand() * 14),
      z = (rand() - 0.5) * 35;
    if (Math.abs(z) < 3 || (x * z > 0 && Math.abs(z) > 10) || (x < 0 && z > 5)) continue;
    rock(p, i % 2 ? 0x587b35 : 0x688836, x, 0.34, z, 1.5, 0.87, 1.4);
  }
  for (let i = 0; i < 470; i++) {
    const x = (i % 2 ? -1 : 1) * (2.56 + rand() * 1.01),
      z = rand() * 35 - 17.5;
    if (Math.abs(z) < 2.66) continue;
    mesh(p, 'cone', i % 3 ? 0x779443 : 0xa5ad41, x, 0.099, z, 0.117, 0.274, 0.147, 0, 0, rand() - 0.5);
    if (i % 4 === 0) rock(p, i % 8 ? 0xffe291 : 0xfffbe0, x, 0.25, z, 0.132, 0.122, 0.129);
  }
  for (const x of [-2.32, 2.34, 7.69]) {
    mesh(p, 'ring', x < 0 ? 0xd4a23a : 0x327f90, x, 0.15, 22.61, 1.022, 1.019, 1.22, PI / 2);
    for (let i = 0; i < 10; i++)
      ball(
        p,
        [0xff9358, 0xda454a, ivory][i % 3],
        x + 0.238 * Math.sin(i * 3),
        0.34 + rand() * 0.223,
        22.61 + 0.221 * Math.cos(i),
        0.193,
        0.192,
        0.179,
      );
    block(x, 22.61, 1, 1, 0.56);
  }
  r.lamps = new T.MeshLambertMaterial({ color: 0xffedb5, emissive: 0xffca65 });
  r.lamps.userData.keep = true;
  r.lamps.userData.owned = true;
  for (let i = -2; i < 3; i++) {
    const x = i % 2 ? 2.74 : -2.74,
      z = i * 8.46;
    cyl(p, metal, x, 2.38, z, 0.126, 4.77, 0.126);
    cyl(p, metal, x, 0.4, z, 0.269, 0.8, 0.269);
    block(x, z, 0.25, 0.25, 5);
    pipe(p, metal, [x, 4.74, z], [x * 0.59, 5.038, z], 0.081);
    ball(p, r.lamps, x * 0.59, 5, z, 0.824, 0.27, 0.39);
  }
  // Детская и спортивная площадки
  box(p, 0xd4b16d, -12, 0.003, 11, 11, 0.05, 12);
  for (const x of [-14, -9]) for (const z of [8, 12]) pipe(p, 0x346d92, [x, 0, z], [x, 3.37, 10], 0.106);
  pipe(p, 0xea6852, [-14, 3.39, 10], [-9, 3.39, 10], 0.148);
  for (const x of [-13, -10.51]) {
    for (const s of [-1, 1]) pipe(p, metal, [x + s * 0.383, 3.36, 10], [x + s * 0.383, 0.71, 10], 0.039);
    box(p, 0xeb6043, x, 0.706, 10, 0.89, 0.087, 0.487);
    block(x, 10, 0.91, 0.52, 1);
  }
  box(p, 0x54a4ab, -10, 1.085, 14.2, 1.18, 0.117, 4.64, 0.46);
  block(-10, 14.2, 1.25, 4.33, 2);
  for (const s of [-1, 1]) box(p, 0xf7b737, -10 + s * 0.553, 1.247, 14.24, 0.099, 0.32, 4.68, 0.46);
  for (let i = 0; i < 6; i++) box(p, 0xe15f3f, -10, 0.338 * i + 0.19, 11.87, 1.08, 0.117, 0.46);
  for (let i = 0; i < 4; i++) {
    block(8 + i * 1.8, 6, 0.16, 0.16, 2.4);
    cyl(p, 0x207882, 8 + i * 1.8, 1.2, 6, 0.138, 2.4, 0.138);
    if (i) pipe(p, 0xefbc43, [6.2 + i * 1.8, 2.37, 6], [8 + i * 1.8, 2.37, 6], 0.094);
  }
  for (let i = 0; i < 6; i++) {
    box(p, surface('brick', '#bf7a5a'), 29 + i * 4.855, 1.68, -27, 4.78, 3.36, 6);
    box(p, i % 2 ? 0x596260 : 0x734238, 29 + i * 4.855, 1.42, -23.94, 4.315, 2.84, 0.167);
  }
  block(41, -27, 29.3, 6, 4);
  box(p, 0xe1b374, -14, 1.61, 4.64, 5.7, 3.22, 3.52);
  block(-14, 4.64, 5.7, 3.52);
  sign(p, 'ШАУРМА', -14, 2.75, 2.862, 5.7, 0.974, '#9b3429', '#ffd460', PI);
  box(p, metal, -14, 1.56, 2.846, 4, 1.36, 0.146);
  spot('kiosk', 'Купить шаурму', -14, 2.56, 2);
  for (const x of [-17, -15, -13]) {
    box(p, 0x3e7357, x, 0.632, 21.86, 1.66, 1.264, 1.523);
    box(p, 0x284f43, x, 1.36, 21.86, 1.78, 0.212, 1.58);
    block(x, 21.86, 1.76, 1.63, 1.47);
  }
  animal(r, 1, -14, 20, false);
  box(p, surface('brick', '#ac724b'), 15, 1.71, -6.47, 5.4, 3.43, 4);
  block(15, -6.47, 5.4, 4);
  sign(p, '⚡ 220 В', 15, 1.81, -4.44, 2, 0.81, '#ebc734', '#312023');
  box(p, 0x356482, 18, 2.86, -14, 5.22, 0.221, 2.71);
  box(p, 0x537884, 18, 1.396, -15.27, 5.25, 2.79, 0.154);
  block(18, -15.27, 5.25, 0.25);
  sign(p, 'ул. Панельная', 18, 2.39, -15.17, 4.11, 0.522);
  for (let i = -2; i <= 2; i++) {
    cyl(p, 0x625e55, 20, 4, i * 22, 0.268, 8, 0.268);
    if (i < 2)
      for (const x of [19.9, 20.3]) pipe(p, 0x302a31, [x, 7.98, i * 22], [x, 7.98, i * 22 + 22], 0.039);
  }
  for (const z of [-17, 17]) {
    cyl(p, metal, -19.11, 1.38, z, 0.073, 2.76, 0.073);
    sign(p, 'Р', -19.11, 2.46, z, 0.777, 0.838);
    ball(p, 0x80999d, 1.58, 0.011, z, 1.3, 0.018, 2.276);
  }
  for (let i = 0; i < 26; i++) box(p, 0x4a7451, -17.71 + i * 0.44, 0.486, 17.41, 0.148, 0.971, 0.088);
  box(p, 0x456843, -12, 0.51, 17.41, 11.58, 0.091, 0.073);
  block(-12, 17.41, 11.58, 0.133, 1);
  weather(r);
  for (const [x, z, id, name] of [
    [-10, 12, 1, 'Подобрать ключи'],
    [12, -12, 4, 'Подобрать телефон'],
    [16, -14, 6, 'Передать заказ'],
    [8, 6, 2, 'Прогуляться с собакой'],
    [-8, 4, 3, 'Убрать мусор'],
  ]) {
    spot('target', name, x, z, 2, id);
    box(p, id === 4 ? metal : 0xe9b243, x, 0.128, z, 0.338, 0.196, 0.25);
  }
  batch(crowns, 32);
  r.ticks.push((t) => {
    crowns.position.x = Math.sin(t * 1.84) * 0.073;
    crowns.position.z = Math.sin(t * 1.24) * 0.04;
  });
  batch(p, 40);
  return r;
}
