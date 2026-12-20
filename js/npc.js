import { human } from './player.js';
import { node, box, ball, cyl, pipe, shade, PI, weld } from './renderer.js';
export const sayings = [
  'Эй, красавица!',
  'Катюха, опять на работу?',
  'Когда зарплата-то?',
  'Кать, возьми нам хлеба!',
  'Работа не волк!',
  'Слышь, а скидка по карте есть?',
  'У вас сегодня пельмени по акции?',
  'Катя, давай с нами на шашлыки!',
  'А директору сборщики ещё нужны?',
  'Вот люди работают, а мы тут сидим...',
  'Кать, ты сегодня до скольки?',
];
export function person(r, x, z, name, job = -1, style = 0, pose = '', ang = 0, walk = 0, color) {
  const n = r.actors.length,
    o = human(
      r.scene,
      color || [0x855640, 0x346782, 0x9b4657, 0x366b51, 0xcd853b, 0x45546b, 0xa23339][n % 7],
      name === 'Валентина Петровна' ? 0xc2bdb2 : [0x351e1c, 0x815130, 0xb28355][n % 3],
      false,
      style,
    );
  o.root.position.set(x, 0, z);
  o.root.rotation.y = ang;
  const item = { ...o, x, z, name, job, style, pose, walk, ang };
  r.actors.push(item);
  if (!walk && pose !== 'sit') r.block(x, z, 0.46, 0.39, 1.81);
  if (job >= 0) r.spot('talk', name, x, z, 1.92, job, 2.25);
  if (name === 'Дворник') pipe(o.root, 0x896045, [0.31, 1.42, 0.27], [0.28, 0.07, 0.7], 0.047);
  if (name === 'Курьер') box(o.root, 0xecd037, 0, 1.19, -0.318, 0.61, 0.596, 0.377);
  return item;
}
export function birds(r) {
  for (let i = 0; i < 7; i++) {
    const p = node(r.scene),
      x = i * 0.386 - 1.11;
    ball(p, 0x58596b, 0, 0, 0, 0.172, 0.158, 0.296);
    ball(p, 0x455764, 0, 0.107, 0.116, 0.127, 0.144, 0.139);
    box(p, 0xffac43, 0, 0.098, 0.192, 0.053, 0.041, 0.087);
    const wings = [-1, 1].map((s) => ball(p, 0x838397, s * 0.113, 0.02, 0, 0.18, 0.056, 0.235));
    let flight = 0;
    r.ticks.push((t, dt, pos) => {
      if (!flight && Math.hypot(pos.x, pos.z - 22.42) < 3.15) flight = 0.01;
      if (flight) flight = flight + dt > 13 ? 0 : flight + dt;
      const u = Math.sin((flight * PI) / 13);
      p.position.set(x + u * (i - 3) * 3, 2.876 + u * 5 + 0.022 * Math.sin(t * 5 + i), 22.61 - u * (11 + i));
      p.rotation.y = PI + i * 0.328;
      wings.forEach((v, j) => (v.rotation.z = (j ? 1 : -1) * Math.sin(t * 24) * (u ? 0.97 : 0.05)));
    });
  }
}
