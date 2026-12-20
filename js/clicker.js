import { rules as R, upgrades, orders, talents, rarity, combos } from './config.js';
import { rank, cap, pet, maxEnergy, drain, cash, xp, cost } from './economy.js';
export function stats(s) {
  const u = s.up,
    k = s.skills,
    a = s.shift || {},
    e = a.event,
    combo = combos.find(([n]) => n <= (a.combo || 0))[1];
  const boost =
    (1 + 0.2 * u[4] + 0.25 * u[9]) *
    (s.hunger >= 85 ? 1.1 : s.hunger < 15 ? 0.83 : 1) *
    (s.energy < 10 ? 0.71 : 1) *
    (a.coffee > 0 ? 2 : 1) *
    (e === 4 ? 1.5 : 1);
  const tap = (1 + u[0]) * (1 + 0.1 * u[1] + 0.15 * u[2]) * (1 + 0.05 * k[0]) * boost;
  const auto =
    ([3, 5, 8, 10, 11, 12, 13, 14].reduce((n, i) => n + upgrades[i][3] * u[i], 0) *
      (1 + 0.05 * k[2] + 0.1 * pet(s, 0)) *
      boost +
      (a.turbo > 0 ? tap * 4 : 0)) *
    (e === 2 ? 0 : 1);
  const price = R.base * (1 + 0.1 * rank(s.level) + u[7] * 0.15),
    pay = combo * (a.ideal ? 3 : 1) * ([0, 7, 9].includes(e) ? 2 : e === 5 ? 3 : 1);
  const exp =
    R.xp *
    (1 +
      k[5] * 0.05 +
      0.1 * pet(s, 1) +
      (s.mood >= 80 ? 0.1 : 0) +
      (s.music && s.f.music ? 0.05 : 0) +
      (s.tv > Date.now() ? 0.1 : 0)) *
    (e === 3 ? 2 : 1);
  return { tap, auto, price, combo, pay, exp };
}
function next(s) {
  const a = s.shift,
    r = Math.random() ** (1 + s.skills[4] * 0.06 + pet(s, 2) * 0.16);
  a.kind = rarity.findIndex((v) => r < v[2]);
  a.order = Math.floor(Math.random() * orders.length);
}
export function start(s, now) {
  // Смена и незабранный отчёт взаимно исключают друг друга.
  if (s.shift || s.report) return;
  s.shift = {
    left: R.duration,
    last: now,
    units: 0,
    total: 0,
    base: 0,
    tips: 0,
    xp: 0,
    combo: 0,
    delay: 0,
    clicks: 0,
    highest: 0,
    event: -1,
    until: 0,
    next: 22,
    cd: [0, 0, 0, 0],
    coffee: s.cup ? 20 : 0,
    turbo: 0,
    ideal: 0,
  };
  s.cup = false;
  next(s);
}
export function add(s, n) {
  const a = s.shift;
  if (!a || !Number.isFinite(n) || n <= 0) return;
  a.units += n;
  const count = Math.floor(a.units / R.units);
  a.units -= count * R.units;
  if (!count) return;
  let st = stats(s);
  for (let i = 0; i < count; i++) {
    a.base += Math.round(st.price * st.pay * rarity[a.kind][1]);
    if (Math.random() < 0.1 + s.skills[3] * 0.02 || a.event === 1) a.tips += R.tip;
    a.total++;
    a.xp += st.exp;
    if (a.ideal && !--a.ideal) st = stats(s);
    next(s);
  }
}
export function tap(s) {
  const a = s.shift;
  if (!a) return;
  a.combo = Math.min(999, Math.floor(a.combo) + 1);
  a.highest = Math.max(a.combo, a.highest);
  a.delay = 1.6;
  a.clicks++;
  const n = stats(s).tap;
  add(s, n);
  return n;
}
export function power(s, i) {
  const a = s.shift;
  if (!a || a.cd[i] > 0) return;
  a.cd[i] = talents[i][3];
  const v = talents[i][2];
  if (i === 3) s.energy = cap(s.energy + v, maxEnergy(s));
  else a[['coffee', 'turbo', 'ideal'][i]] = v;
}
export function purchase(s, i) {
  const [icon, name, , , unit, max, level = 1] = upgrades[i];
  if (s.up[i] >= max || s.level < level || !cash(s, -cost(s, i), name)) return false;
  s.up[i]++;
  return true;
}
export function tick(s, now) {
  const a = s.shift;
  if (!a) return;
  let seconds = Math.min(a.left, Math.max(0, (now - a.last) / 1000));
  a.last = Math.max(a.last, now);
  // Короткие интервалы сохраняют длительность бонусов при возврате из фона.
  while (seconds > 1e-8) {
    const d = Math.min(0.25, seconds);
    seconds -= d;
    add(s, stats(s).auto * d);
    s.energy = cap(s.energy - R.energy * drain(s) * d, maxEnergy(s));
    s.hunger = cap(s.hunger - R.hunger * d);
    s.minutes = Math.min(1439, s.minutes + d * R.dailyMinutes);
    a.left -= d;
    a.delay -= d;
    if (a.delay <= 0) a.combo = Math.max(0, a.combo - 7 * d);
    for (const k of ['coffee', 'turbo', 'until', 'next']) a[k] = Math.max(0, a[k] - d);
    a.cd = a.cd.map((v) => Math.max(0, v - d));
    if (a.until <= 0) a.event = -1;
    if (a.next <= 0 && a.left > 30) {
      a.event = Math.floor(Math.random() * 9);
      a.next = 31;
      a.until = 20;
      a.fix = 3;
    }
    if (a.left <= 10 && a.event !== 9) {
      a.event = 9;
      a.until = 11;
    }
  }
  if (a.left < 0.00001) finish(s);
}
export function finish(s) {
  const a = s.shift;
  if (!a) return;
  const bonus = Math.floor(a.total / R.plan) * R.bonus;
  s.report = { ...a, xp: Math.round(a.xp), bonus, sum: a.base + a.tips + bonus };
  s.shift = null;
  s.shifts++;
  s.total += a.total;
  s.best = Math.max(s.best, a.total);
  s.rep += Math.min(5, Math.floor(a.total / 15));
  s.mood = cap(s.mood - 7);
}
export function collect(s) {
  const a = s.report;
  if (!a) return false;
  s.report = null;
  s.salary += a.sum;
  cash(s, a.sum, 'Зарплата');
  xp(s, a.xp);
  return true;
}
