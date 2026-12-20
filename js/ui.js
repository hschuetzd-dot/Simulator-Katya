import {
  rub,
  clock,
  maxEnergy,
  need,
  rank,
  achievements,
  questReady,
  bond,
  comfort,
  passive,
  cost,
} from './economy.js';
import { stats } from './clicker.js';
import {
  ranks,
  orders,
  rarity,
  talents,
  events,
  upgrades,
  food,
  pets,
  furniture,
  skills,
  quests,
  homes,
  cars,
  firms,
  bonds,
  rules,
} from './config.js';
export const $ = (id) => document.getElementById(id);
export const escape = (v) => String(v).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const paths = {
  phone: 'M8 2h8q2 0 2 2v16q0 2-2 2H8q-2 0-2-2V4q0-2 2-2M11 18h2',
  settings: 'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10M7 4h4v4H7zM13 10h4v4h-4zM7 16h4v4H7z',
  award: 'M7 3h10v6a5 5 0 0 1-10 0zM7 5H3q0 7 5 7m9-7h4q0 7-5 7M12 14v6m-5 1h10',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6m0-10v.4',
  play: 'M7 4l13 8L7 20z',
  plus: 'M12 4v16M4 12h16',
  back: 'M19 12H5m7-7-7 7 7 7',
  jump: 'M12 20V4m-7 7 7-7 7 7',
  run: 'M14 4a1.5 1.5 0 1 1 .1 0M4 10l5-3 5 2 2 4 5-2M12 9l-3 6-6 4m7-6 5 3 2 6',
  duck: 'M14 4a1.5 1.5 0 1 1 .1 0M11 8l-5 6 8 2-6 4h9M10 10l5 2h5',
  close: 'M6 6l12 12M6 18 18 6',
  list: 'M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1',
  flash: 'M14 2 4 14h7l-1 8 10-12h-7z',
  pin: 'M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13M15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  cart: 'M2 10h20l-3 11H5zM6 10l4-7m8 7-4-7M9 14v3m6-3v3',
};
export const icon = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
export const button = (act, label, cls = '', disabled = false) =>
  `<button data-act="${act}" class="${cls}" ${disabled ? 'disabled' : ''}>${label}</button>`;
const num = (n) => +n.toFixed(2);
export function title(has) {
  $('layer').innerHTML =
    `<main class="title"><div class="brand"><div class="logo">КАТЯ</div><div class="sub">ДО ЗАРПЛАТЫ</div><div class="motto">От панельки до мечты</div></div>
 <div class="choices">${button('resume', icon('play') + 'Продолжить', has ? 'lime' : 'glass', !has)}${button('new', icon('plus') + 'Новая игра', has ? 'glass' : 'lime')}
 <div class="tools">${button('settings', icon('settings') + 'Настройки') + button('awards', icon('award') + 'Достижения') + button('about', icon('info') + 'Об игре')}</div></div></main><span class="version">1.0.0</span>`;
}
export function wake(s) {
  $('layer').innerHTML =
    `<div class="morning"><div class="eyebrow">${clock(s.minutes)}　•　ДЕНЬ ${s.day}</div><h1>${['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'][(s.day - 1) % 7]}.</h1><p>Новый день. Новая смена.<br>До зарплаты еще далеко...</p>${button('rise', 'ВСТАТЬ С КРОВАТИ', 'lime')}</div>`;
}
const bar = (id, c) => `<div class="bar"><i id="${id}" style="background:${c}"></i></div>`;
export function hud(s, portrait) {
  $('layer').innerHTML =
    `<div class="hud"><div class="vitals glass"><div class="person"><img src="${portrait}" alt="Катя"><b id="level"></b></div><div class="meters"><strong id="xp"></strong>${bar('xpbar', '#9aeccc')}${['⚡', '🍎', '☺'].map((v, i) => `<div class="line">${v}${bar('meter' + i, ['#ffd159', '#fd9876', '#bce976'][i])}<small id="value${i}"></small></div>`).join('')}</div></div>
 <div class="right"><div class="wallet glass"><b id="money"></b><small id="time"></small></div><div>${button('settings', icon('settings'), 'circle glass') + button('phone', icon('phone'), 'circle glass')}</div></div>
 ${button('quests', icon('pin') + '<span id="goal"></span>', 'objective glass')}
 <div id="marker"></div><div id="bubble"></div>
 <div id="pad" ${s.settings.touch ? '' : 'hidden'}><div id="joystick" data-hold="stick"><div id="knob"></div></div>
 <div class="actions"><button aria-label="Присесть" data-hold="KeyC" class="circle glass">${icon('duck')}</button>
 <button aria-label="Бежать" data-hold="ShiftLeft" class="circle glass">${icon('run')}</button>
 ${button('jump', icon('jump'), 'circle glass')}</div></div>
 <div id="use"></div><div id="tip"></div></div>`;
}
export function set(id, value) {
  const el = $(id);
  if (el && el.textContent !== String(value)) el.textContent = value;
}
function fill(id, n) {
  $(id).style.width = Math.max(0, Math.min(100, n)) + '%';
}
export function hudUpdate(s, goal, near, tip) {
  if ($('money').textContent && $('money').textContent !== rub(s.money))
    $('money').animate?.([{ transform: 'scale(1.2)', color: '#d2ff88' }, { transform: 'scale(1)' }], {
      duration: 480,
    });
  set('money', rub(s.money));
  set('time', 'День ' + s.day + ' · ' + clock(s.minutes));
  set('level', s.level);
  set('xp', s.xp + ' / ' + need(s.level) + ' XP');
  fill('xpbar', (s.xp / need(s.level)) * 100);
  [s.energy, s.hunger, s.mood].forEach((n, i) => {
    fill('meter' + i, (n / (i ? 100 : maxEnergy(s))) * 100);
    set('value' + i, Math.round(n));
  });
  set('goal', goal);
  set('tip', tip);
  if ($('use').dataset.name !== near) {
    $('use').dataset.name = near;
    $('use').innerHTML = near
      ? button('use', (s.settings.touch ? '' : '<kbd>E</kbd>') + escape(near), 'lime')
      : '';
  }
}
export function work() {
  $('layer').innerHTML =
    `<div class="work"><header class="glass"><div><small>СМЕНА</small><b id="left"></b></div><div><small>ЗАКАЗЫ</small><b id="count"></b></div><div><small>ЗАРАБОТАНО</small><b id="earned"></b></div><div><small>БАЛАНС</small><b id="balance"></b></div></header>
 <div class="desk glass"><div id="task"></div><div id="order"></div><div id="goods"></div>
 ${button('tap', '<span class="basketArt">' + icon('cart') + '<i id="produce"></i></span>' + '<b>СОБРАТЬ ЗАКАЗ</b><span id="progress"></span>', 'basket')}
 ${bar('units', '#c1ef76')}<div id="rate"></div><small id="extraStats"></small></div>
 <div id="event"></div><footer><div class="talents">${talents.map(([e, n], i) => button('power:' + i, e + '<small id="cd' + i + '">' + n + '</small>', 'glass')).join('')}</div>
 <div class="row">${button('upgrade', 'Улучшения', 'lime') + button('finish', 'Завершить смену', 'glass')}</div></footer></div>`;
}
export function workUpdate(s) {
  const a = s.shift,
    b = stats(s),
    sec = Math.ceil(a.left),
    rar = rarity[a.kind];
  set('left', Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'));
  set('count', a.total);
  set('earned', rub(a.base + a.tips + Math.floor(a.total / rules.plan) * rules.bonus));
  set('balance', rub(s.money));
  set('task', rar[0] + '  ·  ' + rub(Math.round(b.price * rar[1] * b.pay)) + '  ·  ×' + num(b.pay));
  set('order', orders[a.order][0]);
  set(
    'goods',
    orders[a.order][1]
      .split(' ')
      .slice(0, 1 + Math.floor(a.units / 3.34))
      .join(' '),
  );
  $('produce').style.height = Math.min(48, a.units * 5.25) + '%';
  set('progress', num(a.units) + ' / 10');
  fill('units', a.units * 10);
  set('rate', '+' + num(b.tap) + ' за клик  •  ' + num(b.auto) + '/с  •  Комбо ' + Math.floor(a.combo));
  set(
    'extraStats',
    '⚡ ' +
      Math.floor(s.energy) +
      '   ·   Ур. ' +
      s.level +
      '   ·   ' +
      s.xp +
      ' + ' +
      Math.floor(a.xp) +
      ' / ' +
      need(s.level) +
      ' XP',
  );
  const label = a.event === 2 ? 'Запустить сканер · ' + a.fix : events[a.event] || '';
  if ($('event').dataset.label !== label) {
    $('event').dataset.label = label;
    $('event').innerHTML = [2, 8].includes(a.event) ? button('fix', label) : label;
  }
  talents.forEach((v, i) => {
    const t = [a.coffee, a.turbo, a.ideal][i];
    set('cd' + i, t ? v[1] + ' · ' + Math.ceil(t) : a.cd[i] > 0 ? Math.ceil(a.cd[i]) + ' с' : v[1]);
    $('cd' + i).parentElement.disabled = a.cd[i] > 0;
  });
}
export function popup(title, body, back = 'close', cls = '') {
  $('panel').innerHTML =
    `<div class="shade ${cls}"><section class="sheet"><header><h2>${title}</h2>${back ? button(back, icon(back === 'phone' ? 'back' : 'close'), 'circle') : ''}</header><div class="scroll">${body}</div></section></div>`;
}
export function report(a, details) {
  popup(
    details ? 'Статистика' : 'Смена завершена!',
    `<div class="receipt">${(details
      ? [
          ['Нажатия', a.clicks],
          ['Лучшее комбо', a.highest],
          ['Время работы', Math.ceil(rules.duration - a.left) + ' сек.'],
          ['Прогресс', num(a.units) + ' из 10'],
        ]
      : [
          ['Собрано заказов', a.total],
          ['Основная зарплата', rub(a.base)],
          ['Чаевые', rub(a.tips)],
          ['Премия', rub(a.bonus)],
          ['Опыт', a.xp + ' XP'],
        ]
    )
      .map(([a, b]) => `<p>${a}<b>${b}</b></p>`)
      .join('')}<h1>Итого　${rub(a.sum)}</h1></div>
 ${button('collect', 'ЗАБРАТЬ ЗАРПЛАТУ', 'lime full') + button(details ? 'report' : 'stats', details ? 'К отчёту' : 'Посмотреть статистику', 'full')}`,
    '',
  );
}
export const card = (name, desc, btn = '', cls = '') =>
  `<div class="card ${cls}"><div><b>${name}</b><small>${desc}</small></div>${btn}</div>`;
export function upgradeList(s) {
  return upgrades
    .map(([e, n, , b, u, max, l = 1], i) => {
      const v = s.up[i],
        price = cost(s, i);
      return card(
        e + ' ' + n + ' · ' + v,
        v * b + ' ' + u + (v < max ? ' → ' + (v + 1) * b + ' ' + u : ''),
        button(
          'buyUp:' + i,
          v === max ? 'Макс.' : s.level < l ? 'Ур. ' + l : rub(price),
          '',
          v === max || s.money < price || s.level < l,
        ),
      );
    })
    .join('');
}
export function phone(s) {
  const apps = [
    ['bank', '💳', 'КатяБанк'],
    ['career', '🛒', 'Работа'],
    ['skills', '🌱', 'Навыки'],
    ['decor', '🛋️', 'Мебель'],
    ['zoo', '🐾', 'Зоомагазин'],
    ['food', '🛵', 'Доставка'],
    ['map', '🗺️', 'Карта'],
    ['quests', '📌', 'Задания'],
    ['awards', '🏆', 'Достижения'],
    ['chat', '💬', 'Сообщения'],
    ['settings', '⚙️', 'Настройки'],
    ['assets', '🔑', 'Имущество'],
  ];
  $('panel').innerHTML =
    `<div class="shade"><section class="phone"><header>${clock(s.minutes)} <span>●●●　▰ 87%</span></header>
 <div class="message">${s.salary ? 'КатяБанк · Поступила зарплата' : 'Мама · Катюш, ты сегодня нормально кушала?'}</div>
 <div class="apps">${apps.map(([a, i, n]) => button(a, `<em>${i}</em>${n}`)).join('')}</div>${button('close', 'Закрыть', 'glass full')}</section></div>`;
}
export function menu(id, s, game, filter = '') {
  const money = ' · ' + rub(s.money),
    close = game && !s.shift ? 'phone' : 'close',
    show = (name, body, back = close) => popup(name, body, back);
  const list = (data, fn) => data.map(fn).join('');
  if (id === 'phone') return phone(s);
  if (id === 'upgrade') return show('Улучшения' + money, upgradeList(s), s.shift ? 'close' : 'career');
  if (id === 'about')
    return show(
      'Катя. До зарплаты',
      '<p>Панельная, дом 5. Кате 24 года, в холодильнике почти пусто, а до первой смены ещё есть время.</p><p>Дойди до «Пятёрочки», собирай заказы, знакомься с соседями и обустраивай квартиру.</p><p>Прогресс хранится на этом устройстве в текущем браузере.</p><small>Версия 1.0.0 · Three.js r170</small>',
      'close',
    );
  if (id === 'settings')
    return show(
      'Настройки',
      `<label>Графика<select id="quality">${['Низкая', 'Средняя', 'Высокая'].map((n, i) => `<option value="${i}" ${s.settings.quality === i ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
 <label>Громкость<input id="volume" type="range" min="0" max="1" step=".01" value="${s.settings.volume}"></label>
 <label>Камера<input id="sensitivity" type="range" min=".35" max="2" step=".05" value="${s.settings.sensitivity}"></label>
 <label>Сенсорные кнопки<input id="touch" type="checkbox" ${s.settings.touch ? 'checked' : ''}></label>
 <p>WASD — идти, Shift — бежать, C — присесть, пробел — прыгнуть. E — действие, F — телефон, Tab — задачи, Esc — назад. Зажми мышь для поворота камеры. Колесо меняет расстояние.</p>
 ${button('full', 'На весь экран', 'full')}${game ? button('title', 'Сохранить и выйти в меню', 'full') : ''}`,
      'close',
    );
  if (id === 'bank')
    return show(
      'КатяБанк',
      `<h1>${rub(s.money)}</h1>Доход в час　${rub(passive(s))}${list(s.history, ([n, v, d]) => card(escape(n), 'День ' + d, (v >= 0 ? '+' : '') + rub(v)))}`,
    );
  if (id === 'career') {
    const tier = rank(s.level),
      count = s.total - (s.sincePromotion || 0);
    const task = tier
      ? card(
          'Карьерная цель · ' + s.job,
          'Новых заказов ' + count + ' / ' + tier * 25,
          button(
            'contract',
            s.contracts?.[tier] ? 'Получено' : rub(tier * 750),
            '',
            !!s.contracts?.[tier] || count < tier * 25,
          ),
        )
      : '';
    return show(
      s.job,
      task +
        `<p>Уровень ${s.level} · ${s.xp} / ${need(s.level)} XP</p>${card('Смены · ' + s.shifts, 'Заказов ' + s.total + ' · Рекорд ' + s.best, button('upgrade', 'Улучшения'))}${card('Репутация ' + s.rep, 'Комфорт ' + comfort(s) + ' · Чистота ' + Math.floor(s.clean))}${list(ranks, ([v, n], i) => card(n, 'Уровень ' + v + ' · оплата +' + i * 10 + '%', s.level >= v ? '✓' : ''))}`,
    );
  }
  if (id === 'skills')
    return show(
      'Навыки · ' + s.points + ' очк.',
      list(skills, ([n, b], i) =>
        card(
          n + ' · ' + s.skills[i] + '/10',
          b,
          button('skill:' + i, '+1', '', !s.points || s.skills[i] === 10),
        ),
      ),
    );
  if (id === 'awards')
    return show(
      'Достижения',
      list(achievements, ([n, b], i) =>
        card((s.awards[i] ? '🏅 ' : '') + n, b, rub(100 + i * 25), s.awards[i] ? 'won' : ''),
      ),
    );
  if (id === 'decor') {
    const cats = [...new Set(furniture.map((v) => v[3]))];
    return show(
      'Интерьер' + money,
      '<h3>Обустройство квартиры</h3><div class="tabs">' +
        ['Все', ...cats].map((c) => button('cat:' + c, c, filter === c ? 'dark' : '')).join('') +
        '</div>' +
        list(furniture, ([k, n, p, c, b], i) => {
          const price = Math.ceil(p * (1 - 0.03 * s.skills[7]));
          return filter && filter !== 'Все' && filter !== c
            ? ''
            : card(
                n,
                b,
                button('preview:' + i, 'Вид', 'tiny') +
                  button(
                    'furn:' + i,
                    s.f[k] ? 'Убрать' : s.own[k] ? 'Поставить' : rub(price),
                    '',
                    !s.own[k] && s.money < price,
                  ),
              );
        }),
    );
  }
  if (id === 'zoo')
    return show(
      'Питомцы' + money,
      card('Корм · ' + s.feed, 'Для любого питомца', button('feedBuy', rub(rules.feed))) +
        list(pets, ([e, n, p, b], i) => {
          const a = s.pets[i];
          return card(
            e + ' ' + (a ? escape(a.name) : n),
            b + (a ? ' · ' + bonds[bond(a)] : ''),
            button((a ? 'pet:' : 'name:') + i, a ? 'Уход' : rub(p), '', !a && s.money < p),
          );
        }) +
        button('cat:Товары для питомцев', 'Игрушки и домики', 'full') +
        (!Object.keys(s.pets).length ? button('shelter', 'Взять кота из приюта бесплатно', 'full') : ''),
    );
  if (['food', 'fridge', 'cook', 'micro', 'kiosk'].includes(id)) {
    const buying = id === 'food' || id === 'kiosk';
    return show(
      (buying ? 'Продукты' : 'Запасы') + money,
      card(
        'Холодильник',
        s.food.reduce((n, x) => n + x, 0) + ' из ' + (s.f.fridge ? 40 : 12) + ' мест',
        button(buying ? 'fridge' : 'food', buying ? 'Поесть' : 'Заказать'),
      ) +
        list(food, ([e, n, p, h, en, m], i) => {
          if ((id === 'kiosk' && i !== 7) || (!buying && !s.food[i])) return '';
          return card(
            e + ' ' + n + ' ×' + s.food[i],
            'Сытость +' + h + ' · ⚡ +' + en + ' · ☺ +' + m,
            button(
              (buying ? 'buyFood:' : 'eat:') + i,
              buying ? rub(p) : id === 'cook' ? 'Готовить' : id === 'micro' ? 'Разогреть' : 'Съесть',
              '',
              buying && s.money < p,
            ),
          );
        }),
    );
  }
  if (id === 'assets') {
    const k = filter || 'cars';
    return show(
      'Имущество' + money,
      '<div class="tabs">' +
        ['Транспорт', 'Жильё', 'Бизнес']
          .map((n, i) =>
            button(
              'invest:' + ['cars', 'homes', 'firms'][i],
              n,
              k === ['cars', 'homes', 'firms'][i] ? 'dark' : '',
            ),
          )
          .join('') +
        '</div>' +
        list({ cars, homes, firms }[k], ([n, p, income], i) =>
          card(
            n,
            income ? 'Доход ' + rub(income) + ' в час' : 'На парковке у дома',
            button('buyAsset:' + i, s[k][i] ? 'Куплено' : rub(p), '', s[k][i] || s.money < p),
          ),
        ),
    );
  }
  if (id === 'quests')
    return show(
      'Задания',
      card(
        'Первая смена',
        s.shifts ? 'Выполнено' : 'Отправляйся на первую рабочую смену',
        button('track:-1', 'Маршрут'),
      ) +
        list(quests, ([n, d, p], i) =>
          card(
            n,
            d + ' · ' + (p ? rub(p) : '75 XP'),
            s.quest[i] === 2
              ? '✓'
              : button('dialog:' + i, questReady(s, i) ? 'Забрать' : s.quest[i] ? 'Цель' : 'Принять'),
          ),
        ),
    );
  if (id === 'chat')
    return show(
      'Сообщения',
      list(
        [
          ['Мама', 'Катюш, ты сегодня нормально кушала?', 7],
          ['Мама', 'Шапку надень, на улице холодно.', 7],
          ['Директор', 'Катя, можешь выйти на дополнительную смену?', 5],
          ['Наташа', 'Я опять опаздываю, прикроешь?'],
          ['Соседка', 'У тебя случайно соли нет?', 2],
          ['Панельная, 5', 'Кто опять поставил Приору на клумбу?'],
          ['Вован', 'Она там с зимы. Это вы клумбу под неё посадили!'],
          ...(s.salary
            ? [['КатяБанк', 'Вам поступила зарплата. Постарайтесь не потратить всё сегодня.']]
            : []),
        ],
        ([n, d, i]) => card(n, d, i != null ? button('dialog:' + i, '↩') : ''),
      ),
    );
  if (id === 'map') {
    const coords = { yard: s.pos, home: [0, 24], entry: [0, 24], shop: [0, -24] }[s.loc];
    return show(
      'Улица Панельная',
      `<div class="map"><b>Пятёрочка</b><i style="left:${50 + coords[0] * 0.78}%;top:${50 + coords[1] * 0.78}%">●</i><span>Горка　　　 Сквер</span><strong>Дом № 5</strong></div><p>От подъезда прямо 48 м по аллее. В магазине иди прямо к зелёному терминалу.</p>${s.day >= 4 ? button('fastHome', 'К дому') + button('fastShop', 'К магазину') : 'Быстрый переход откроется на четвёртый день.'}`,
    );
  }
}
