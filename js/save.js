import { upgrades, skills, food, ranks } from './config.js';
import { rank, comfort } from './economy.js';
export function fresh() {
  return {
    version: 2,
    saved: Date.now(),
    money: 350,
    income: 0,
    level: 1,
    job: ranks[0][1],
    xp: 0,
    points: 0,
    energy: 100,
    hunger: 70,
    mood: 60,
    comfort: 10,
    rep: 0,
    clean: 80,
    day: 1,
    minutes: 420,
    loc: 'home',
    pos: [0, 2.44, 0],
    wake: true,
    shifts: 0,
    total: 0,
    best: 0,
    salary: 0,
    shift: null,
    report: null,
    promo: null,
    up: upgrades.map(() => 0),
    skills: skills.map(() => 0),
    food: food.map((v, i) => +(i === 0 || i === 1)),
    bought: 0,
    feed: 2,
    pets: {},
    own: {},
    f: {},
    quest: {},
    found: {},
    awards: {},
    cars: {},
    homes: {},
    firms: {},
    history: [],
    track: -1,
    settings: { quality: 1, volume: 0.46, sensitivity: 1, touch: matchMedia('(pointer:coarse)').matches },
  };
}
const key = 'katya.salary.' + location.pathname.replace(/index\.html$/, ''),
  reserve = key + '.backup';
let memory = '',
  blocked = false;
export function decode(raw) {
  try {
    const v = JSON.parse(raw);
    if (
      ![1, 2].includes(v.version) ||
      !Number.isFinite(v.money) ||
      !Number.isInteger(v.level) ||
      v.level < 1 ||
      v.level > 100000 ||
      !['home', 'entry', 'yard', 'shop'].includes(v.loc)
    )
      return null;
    const def = fresh(),
      s = { ...def, ...v, version: 2, settings: { ...def.settings, ...v.settings } };
    if (v.version === 1) {
      s.f = v.f || v.furniture || {};
      s.own = { ...s.f, ...v.own };
      s.wake = !!v.wake;
    }
    if (
      !Array.isArray(s.pos) ||
      s.pos.length !== 3 ||
      !s.pos.every(Number.isFinite) ||
      !Array.isArray(s.history)
    )
      return null;
    for (const k of Object.keys(def)) {
      if (typeof def[k] === 'number' && (!Number.isFinite(s[k]) || (k !== 'track' && s[k] < 0))) return null;
      if (def[k] && typeof def[k] === 'object' && (!s[k] || typeof s[k] !== 'object')) return null;
    }
    for (const k of ['up', 'skills', 'food'])
      s[k] = def[k].map((_, i) =>
        Math.min(
          k === 'skills' ? 10 : k === 'up' ? upgrades[i][5] : 99,
          Math.max(0, Math.floor(+s[k][i] || 0)),
        ),
      );
    if (
      s.track > 7 ||
      !Number.isInteger(s.track) ||
      !Number.isInteger(s.day) ||
      s.day < 1 ||
      s.minutes > 1440 ||
      s.history.some(
        (a) =>
          !Array.isArray(a) || typeof a[0] !== 'string' || !Number.isFinite(a[1]) || !Number.isInteger(a[2]),
      )
    )
      return null;
    if (
      !Number.isFinite(s.settings.sensitivity) ||
      s.settings.sensitivity < 0.1 ||
      s.settings.sensitivity > 3
    )
      s.settings.sensitivity = 1;
    if (!Number.isFinite(s.settings.volume) || s.settings.volume < 0 || s.settings.volume > 1)
      s.settings.volume = 0.46;
    if (s.promo && (!Number.isInteger(s.promo.old) || !Number.isInteger(s.promo.level))) s.promo = null;
    if (![0, 1, 2].includes(s.settings.quality)) s.settings.quality = 1;
    for (const [k, p] of Object.entries(s.pets))
      if (
        !/^[0-3]$/.test(k) ||
        typeof p.name !== 'string' ||
        ![p.love, p.mood, p.food].every(Number.isFinite)
      )
        return null;
    if (s.shift && s.report) return null;
    const a = s.shift || s.report;
    if (
      a &&
      (!['base', 'total', 'xp', 'tips', 'units', 'last', 'combo', 'left', 'order', 'kind'].every(
        (k) => Number.isFinite(a[k]) && a[k] >= 0,
      ) ||
        !Number.isInteger(a.kind) ||
        !Number.isInteger(a.order) ||
        a.left > 180 ||
        a.kind > 4 ||
        a.order > 11 ||
        !Array.isArray(a.cd) ||
        a.cd.length !== 4 ||
        !a.cd.every(Number.isFinite) ||
        !['delay', 'until', 'next', 'coffee', 'turbo', 'ideal', 'highest', 'clicks'].every((k) =>
          Number.isFinite(a[k]),
        ) ||
        (s.report && !Number.isFinite(a.sum)))
    )
      return null;
    if (a) {
      s.loc = 'shop';
      s.wake = false;
      s.pos = [0, -1.47, 0];
    }
    s.job = ranks[rank(s.level)][1];
    s.comfort = comfort(s);
    return s;
  } catch {
    return null;
  }
}
export function read() {
  try {
    return decode(memory) || decode(localStorage.getItem(key)) || decode(localStorage.getItem(reserve));
  } catch {
    blocked = true;
    return decode(memory);
  }
}
export function save(s) {
  s.saved = Date.now();
  s.comfort = comfort(s);
  memory = JSON.stringify(s);
  try {
    localStorage.setItem(key, memory);
    localStorage.setItem(reserve, memory);
    blocked = false;
  } catch {
    blocked = true;
  }
  return !blocked;
}
