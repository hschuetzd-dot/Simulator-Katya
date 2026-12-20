import { rules as R, upgrades, ranks, skills, pets, homes, firms, quests } from './config.js';
export const cap = (n, max = 100) => Math.min(max, Math.max(0, n)),
  rub = (n) => Math.floor(n).toLocaleString('ru-RU') + ' ₽',
  clock = (m) => [Math.floor(m / 60) % 24, Math.floor(m % 60)].map((n) => ('0' + n).slice(-2)).join(':');
export const rank = (l) => ranks.reduce((a, [v], i) => (l >= v ? i : a), 0),
  need = (l) => Math.round(100 * l ** 1.42);
export const bond = (p) => Math.min(6, Math.floor(p.love / 20)),
  pet = (s, i) => (s.pets[i] ? 1 + bond(s.pets[i]) * 0.1 : 0);
export const maxEnergy = (s) => 100 + 5 * s.skills[8] + (s.f.bed ? 15 : 0) + Math.floor(15 * pet(s, 3));
export const drain = (s) =>
  Math.max(0.15, (1 - 0.1 * s.up[6]) * (1 - 0.05 * s.skills[1]) * (s.f.ac ? 0.9 : 1));
export const comfort = (s) =>
  10 +
  (s.f.floor ? 5 : 0) +
  (s.f.ceiling ? 2 : 0) +
  (s.f.curtain ? 3 : 0) +
  (s.f.wash ? 8 : 0) +
  (s.f.sofa ? 8 : 0) +
  Object.keys(s.homes).length * 6;
export const cost = (s, i) => Math.ceil(upgrades[i][2] * Math.pow(R.growth, s.up[i]));
export const passive = (s) =>
  [firms, homes].reduce(
    (n, list, i) => n + list.reduce((v, row, j) => v + (s[i ? 'homes' : 'firms'][j] ? row[2] : 0), 0),
    0,
  ) *
  (1 + s.skills[6] * 0.05);
export function cash(s, value, title) {
  if (!Number.isFinite(value) || s.money + value < 0) return false;
  s.money += value;
  if (value > 0) s.income += value;
  s.history.unshift([title, value, s.day]);
  s.history.length = Math.min(24, s.history.length);
  return true;
}
export function earnOffline(s, now) {
  const seconds = cap((now - s.saved) / 1000, R.offline),
    amount = Math.floor((seconds * passive(s)) / 3600);
  if (amount) cash(s, amount, 'Доход за время отсутствия');
  s.saved = now;
  return amount;
}
export function xp(s, n) {
  const old = s.level;
  s.xp += n;
  while (s.xp >= need(s.level)) {
    s.xp -= need(s.level++);
    s.points++;
    if (rank(s.level) > rank(s.level - 1)) {
      s.sincePromotion = s.total;
      cash(s, s.level * 120, 'Повышение');
      s.job = ranks[rank(s.level)][1];
    }
  }
  if (old < s.level) s.promo = { old, level: s.level };
}
export const achievements = [
  ['Первый рабочий день', 'Завершить смену', (s) => s.shifts],
  ['Первая зарплата', 'Получить оплату', (s) => s.salary],
  ['Не дошиком единым', 'Купить еду получше', (s) => s.goodFood],
  ['Сотрудник месяца', 'Собрать 1 000 заказов', (s) => s.total >= 1000],
  ['Мать кота', 'Завести кошку', (s) => s.pets[1] || s.pets[2]],
  ['Хороший мальчик', 'Завести собаку', (s) => s.pets[3]],
  ['Хомяк-предприниматель', 'Приютить хомяка', (s) => s.pets[0]],
  ['Евроремонт', 'Обновить стены, потолок и пол', (s) => s.f.paper && s.f.floor && s.f.ceiling],
  ['Жизнь налаживается', 'Купить микроволновку', (s) => s.own.micro],
  ['Королева района', 'Заработать 50 репутации', (s) => s.rep >= 50],
  ['Я здесь директор', 'Достичь 50 уровня', (s) => s.level >= 50],
  ['Первый миллион', 'Заработать миллион', (s) => s.income >= 1e6],
  ['Раньше было лучше', 'Сохранить ковёр после ремонта', (s) => s.f.paper && s.f.floor && !s.f.norug],
];
export function awards(s, notify) {
  achievements.forEach(([name, , test], i) => {
    if (!s.awards[i] && test(s)) {
      s.awards[i] = true;
      cash(s, 100 + 25 * i, name);
      notify('🏅 ' + name + ' · +' + rub(100 + 25 * i));
    }
  });
}
export function questReady(s, i) {
  if (s.quest[i] !== 1) return false;
  return i === 0
    ? s.food[2] > 0
    : i === 5
      ? s.total >= s.plan
      : i === 7
        ? s.bought > s.beforeBuy
        : s.found[i];
}
export function finishQuest(s, i) {
  if (!questReady(s, i)) return false;
  if (i === 0) s.food[2]--;
  s.quest[i] = 2;
  s.rep += 3;
  s.track = -1;
  if (i === 7) s.mood = cap(s.mood + 20);
  else cash(s, quests[i][2], quests[i][0]);
  xp(s, i === 7 ? 75 : 25);
  return true;
}
