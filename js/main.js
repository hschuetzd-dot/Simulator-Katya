import * as T from 'three';
import { renderer, light, dispose, V, PI, clamp } from './renderer.js';
import { human } from './player.js';
import { input, follow, movePlayer, collide } from './controls.js';
import { apartment, entrance } from './apartment.js';
import { yard } from './world.js';
import { store } from './store.js';
import { animal } from './pets.js';
import { sayings } from './npc.js';
import { telegram, playing, vibrate, full } from './telegram.js';
import { unlock, sound, volume } from './audio.js';
import { fresh, read, save } from './save.js';
import {
  rules as R,
  ranks,
  food,
  pets,
  furniture,
  skills,
  quests,
  homes,
  cars,
  firms,
  bonds,
} from './config.js';
import {
  cash,
  xp,
  maxEnergy,
  drain,
  comfort,
  earnOffline,
  passive,
  awards,
  rank,
  bond,
  questReady,
  finishQuest,
  cap,
  rub,
} from './economy.js';
import * as job from './clicker.js';
import * as ui from './ui.js';
const { $, button, card, escape, popup } = ui;
const routes = {
  out: ['entry', 0, 1.08, 0],
  flat: ['home', 0, -1.47, PI],
  street: ['yard', 0, 19.87, 0],
  entry: ['entry', 0, -1.06, PI],
  shop: ['shop', 0, 5.11, 0],
  leave: ['yard', 0, -19.42, PI],
  fastHome: ['yard', 0, 21.11, PI],
  fastShop: ['yard', 0, -21.22, 0],
};
const places = { home: 'Квартира № 3', entry: 'Подъезд № 2', yard: 'Улица Панельная', shop: 'Пятёрочка' };
const poseFor = {
  fridge: 'eat',
  food: 'eat',
  phone: 'phone',
  cook: 'eat',
  zoo: 'pet',
  pet: 'pet',
  dialog: 'phone',
};
const views = [
  'phone',
  'settings',
  'about',
  'awards',
  'quests',
  'decor',
  'fridge',
  'kiosk',
  'career',
  'skills',
  'bank',
  'upgrade',
  'map',
  'chat',
  'assets',
  'food',
  'cook',
  'micro',
  'zoo',
];
export async function boot() {
  await step('Инициализация WebGL', 2);
  const { gl, cam, resize } = renderer($('view'));
  await step('Создание персонажа', 3);
  let hero = human(),
    root = hero.root,
    p = root.position;
  const portraitScene = new T.Scene();
  portraitScene.background = new T.Color(0xf6c978);
  portraitScene.add(root, new T.HemisphereLight(0xfff6e5, 0xffd9be, 2.37));
  const key = new T.DirectionalLight(0xffefe0, 1.76);
  key.position.set(1, 4, 5);
  portraitScene.add(key);
  gl.setSize(116, 116, false);
  cam.position.set(0.13, 1.711, 0.852);
  cam.lookAt(0, 1.602, 0);
  gl.render(portraitScene, cam);
  const portrait = gl.domElement.toDataURL();
  root.removeFromParent();
  await step('Загрузка квартиры', 4);
  const rooms = { home: apartment(), entry: entrance() };
  await step('Загрузка игрового мира', 5);
  rooms.yard = yard();
  rooms.shop = store();
  await step('Подготовка интерфейса', 6);
  let s = fresh(),
    r = rooms.yard,
    mode = 'title',
    page = '',
    filter = '',
    choice = 0,
    free = false,
    near = null,
    snap = true,
    pose = '',
    poseUntil = 0,
    lock = false,
    tip = '',
    tipUntil = 0,
    preview = null,
    toastTimer,
    warning = false,
    walking = 0,
    stepAt = 0,
    talkAt = 0,
    bubble = null,
    lastPhrase = -1,
    vy = 0,
    landed = 0,
    playingNow = false,
    chairPos = null,
    stood = 0,
    camWindow = false;
  let walkEvent = 0;
  let last = performance.now(),
    lastDraw = 0,
    lastUi = 0,
    ambient = 0,
    saveAt = 0,
    passiveAt = Date.now();
  const ctrl = input(action, () => mode === 'play' && !page && !lock),
    look = ctrl.look;
  const pointer = V();
  function notify(text) {
    const el = $('toast');
    el.textContent = text;
    el.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('on'), 2900);
  }
  function hint(text, d = 5) {
    tip = text;
    tipUntil = performance.now() + d * 1000;
  }
  function updateSettings() {
    resize(s.settings.quality);
    volume(s.settings.volume);
    look.sensitivity = s.settings.sensitivity;
  }
  function persist() {
    if (!playingNow) return;
    if (mode === 'play' && !chairPos && !camWindow && pose !== 'sleep') s.pos = [p.x, p.z, look.yaw];
    if (!save(s) && !warning) {
      warning = true;
      notify('Нет доступа к памяти. Прогресс сохранится только до закрытия страницы.');
    }
    saveAt = Date.now() + 15000;
  }
  function commit() {
    awards(s, notify);
    persist();
  }
  function cleanRoom(name) {
    const old = rooms[name];
    root.removeFromParent();
    dispose(old.scene);
    const nw = name === 'home' ? apartment(s.f) : yard(s.cars);
    rooms[name] = nw;
    if (name === 'home') {
      for (const key of Object.keys(s.pets)) {
        const i = +key;
        animal(nw, i, [-4.92, -2.74, 1.27, 0.83][i], [1.33, -0.46, 2.95, -3.1][i]);
      }
    } else if ((s.dogWalk && s.pets[3]) || s.quest[2] === 1) animal(nw, 3, p.x + 0.61, p.z + 0.36, 'walk');
    r = rooms[s.loc];
    r.scene.add(root);
    if (mode === 'play' && collide(r, p.x, p.z)) p.set(0, 0, r === rooms.home ? 1 : 19);
    snap = true;
  }
  function outfit() {
    root.removeFromParent();
    dispose(root);
    hero = human(r.scene, s.outfit ? 0x25674e : 0x202431);
    root = hero.root;
    p = root.position;
  }
  function setMode(m) {
    mode = m;
    ctrl.clear();
    page = '';
    $('panel').innerHTML = '';
    near = null;
    vy = 0;
    if (m === 'play') ui.hud(s, portrait);
    if (m === 'work') {
      ui.work();
      ui.workUpdate(s);
    }
    if (m === 'wake') ui.wake(s);
    if (m === 'report') {
      $('layer').innerHTML = '';
      ui.report(s.report, false);
    }
    if (m === 'title') {
      ui.title(!!read());
      playingNow = false;
      playing(false);
    }
  }
  function enter(name, x, z, yaw) {
    s.loc = name;
    r = rooms[name];
    r.doorTime = 0;
    r.scene.add(root);
    p.set(x, 0, z);
    root.rotation.y = yaw + PI;
    look.yaw = yaw;
    look.pitch = 0.319;
    look.zoom = name === 'yard' ? 4.5 : 3.12;
    snap = true;
    pose = '';
    bubble = null;
    near = null;
    vy = 0;
    s.pos = [x, z, yaw];
    setMode('play');
    if (name === 'yard') {
      talkAt = 0;
      if (s.dogWalk || s.quest[2] === 1) cleanRoom('yard');
    }
    if (name === 'home' && s.pets[3]) notify(s.pets[3].name + ' очень рад возвращению!');
    persist();
  }
  function opening() {
    chairPos = null;
    camWindow = false;
    pose = '';
    playingNow = false;
    s = read() || s;
    updateSettings();
    r = rooms.yard;
    r.scene.add(root);
    root.position.set(0, 0, 18.48);
    root.rotation.y = PI + (cam.aspect > 1.12 ? -0.31 : 0.178);
    setMode('title');
    snap = true;
    lock = false;
  }
  function transition(fn, delay = 270) {
    if (lock) return;
    lock = true;
    ctrl.clear();
    $('fade').style.opacity = 1;
    setTimeout(() => {
      fn();
      $('fade').style.opacity = 0;
      lock = false;
    }, delay);
  }
  function begin(load) {
    const settings = s.settings;
    const v = load ? read() : fresh();
    if (!v) return;
    if (!load) v.settings = settings;
    walking = 0;
    chairPos = null;
    camWindow = false;
    tipUntil = 0;
    s = v;
    playingNow = true;
    playing(true);
    updateSettings();
    outfit();
    cleanRoom('home');
    cleanRoom('yard');
    const now = Date.now(),
      offline = earnOffline(s, now);
    passiveAt = now;
    if (offline) notify('За время отсутствия +' + rub(offline));
    if (s.shift) {
      job.tick(s, now);
      awards(s, notify);
    }
    let [x, z, yaw] = s.pos;
    if (collide(rooms[s.loc], x, z)) {
      x = 0;
      z = 0;
    }
    enter(s.loc, x, z, yaw);
    if (s.wake) wakeUp();
    else if (s.report) setMode('report');
    else if (s.shift) setMode('work');
    else if (s.promo) promotion();
    persist();
  }
  function wakeUp() {
    setMode('wake');
    p.set(-1.83, s.f.mat ? 0.69 : 0.595, 2.89);
    root.rotation.y = PI;
    hero.animate(0, 1, 0, 'sleep');
    snap = true;
    sound('alarm');
    sound('bird');
    sound('car');
  }
  function animateAs(name, seconds) {
    pose = name;
    poseUntil = performance.now() + seconds * 1000;
  }
  function walkOut(id) {
    if (chairPos || camWindow) return;
    r.doorTime = performance.now() + 600;
    if (!routes[id]) return;
    if (id === 'shop' && walking >= 32) {
      cash(s, R.walking, 'Пешая прогулка');
      notify('Пешком до работы +' + rub(R.walking));
      walking = 0;
    }
    if (id === 'street') walking = 0;
    tipUntil = 0;
    animateAs('door', 0.51);
    sound(id === 'street' ? 'bell' : 'door');
    transition(() => enter(...routes[id]));
  }
  function clearPanel() {
    if (!playingNow) playing(false);
    page = '';
    $('panel').innerHTML = '';
    ctrl.clear();
    if (playingNow && mode === 'play' && s.promo) promotion();
  }
  function back() {
    if (lock) return;
    if (page === 'preview') return endPreview();
    if (page === 'promo') {
      s.promo = null;
      persist();
      return clearPanel();
    }
    if (mode === 'report') return ui.report(s.report, false);
    if (page) {
      if (['name', 'pet'].includes(page)) return open('zoo');
      return clearPanel();
    }
    if (mode === 'work') return action('finish');
    if (mode === 'play') return open('settings');
  }
  function open(id, keep = false) {
    if (!playingNow) playing(true);
    else if (mode === 'play' && !chairPos && !camWindow) s.pos = [p.x, p.z, look.yaw];
    if (!keep) filter = '';
    ctrl.clear();
    page = id;
    ui.menu(id, s, playingNow, filter);
  }
  function refresh() {
    const y = document.querySelector('.scroll')?.scrollTop || 0;
    open(page, true);
    if (document.querySelector('.scroll')) document.querySelector('.scroll').scrollTop = y;
  }
  function promotion() {
    if (!s.promo) return;
    const { old, level } = s.promo;
    page = 'promo';
    sound('level');
    animateAs('stretch', 2.1);
    popup(
      'Уровень ' + level + '!',
      `<div class="prize">★</div><h2>${s.job}</h2><p>Очки навыков +${level - old}${rank(level) > rank(old) ? ' · Повышение и премия за должность' : ''}</p>${button('accept', 'Отлично!', 'full lime')}`,
      'accept',
    );
  }
  function showPet(i) {
    const a = s.pets[i];
    choice = i;
    page = 'pet';
    ctrl.clear();
    popup(
      escape(a.name),
      card(pets[i][1] + ' · Уровень ' + (1 + bond(a)), bonds[bond(a)] + ' · ' + pets[i][3]) +
        card(
          'Сытость ' + Math.floor(a.food) + ' · Настроение ' + Math.floor(a.mood),
          'Привязанность ' + a.love + ' · Корм ' + s.feed,
        ) +
        ['Погладить', 'Покормить', 'Поиграть'].map((n, k) => button('care:' + k, n, 'full')).join('') +
        (i === 3 ? button('dog', s.dogWalk ? 'Оставить дома' : 'Взять на прогулку', 'full') : ''),
      'zoo',
    );
  }
  function dialogue(i) {
    ctrl.clear();
    page = 'dialog';
    const [n, d, pay] = quests[i],
      ready = questReady(s, i);
    popup(
      n,
      '<p>' +
        d +
        '</p>' +
        card('Награда', pay ? rub(pay) + ' и 25 XP' : 'Настроение +20 и 75 XP') +
        (s.quest[i] === 2
          ? '<p>Спасибо, Катюша!</p>'
          : button(
              (ready ? 'reward:' : s.quest[i] ? 'track:' : 'acceptQuest:') + i,
              ready ? 'Забрать награду' : s.quest[i] ? 'Показать цель' : 'Принять задание',
              'lime full',
            )),
    );
  }
  function interact(o) {
    if (!o) return notify('Подойди поближе к предмету или человеку');
    const { id, data: i } = o;
    if (routes[id]) return walkOut(id);
    if (views.includes(id)) return open(id);
    if (id === 'work') {
      p.set(0, 0, -1.47);
      root.rotation.y = PI;
      s.pos = [0, -1.47, 0];
      job.start(s, Date.now());
      setMode('work');
      persist();
      sound('shop');
      return;
    }
    if (id === 'sleep') {
      page = 'sleep';
      ctrl.clear();
      popup(
        'Закончить день?',
        '<p>Катя проснётся завтра в 07:00. Сон вернёт энергию.</p>' +
          button('sleep', 'Лечь спать', 'lime full'),
      );
      return;
    }
    if (id === 'talk') return dialogue(i);
    if (id === 'target') {
      s.found[i] = true;
      notify('Готово! Забери награду в заданиях');
      sound('cash');
      return persist();
    }
    if (id === 'pet') return showPet(i);
    if (id === 'dress') {
      s.outfit = !s.outfit;
      const pos = p.clone(),
        a = root.rotation.y;
      outfit();
      p.copy(pos);
      root.rotation.y = a;
      notify(s.outfit ? 'Зелёная форма' : 'Чёрный спортивный костюм');
    }
    if (id === 'coffee') {
      s.cup = true;
      notify('Кофейный заряд на следующую смену!');
      animateAs('eat', 1);
    }
    if (id === 'clean') {
      s.clean = 100;
      animateAs('crouch', 1.3);
      notify('Дома чисто!');
    }
    if (id === 'job') {
      if (s.jobDay === s.day) return notify('На сегодня заказов больше нет');
      s.jobDay = s.day;
      const pay = R.workFromHome * (s.f.pc ? 3 : 1) * (s.f.chair ? 1.5 : 1);
      cash(s, pay, 'Подработка');
      notify('Подработка +' + rub(pay));
      sound('cash');
      animateAs('work', 2.5);
    }
    if (id === 'music') {
      s.music = !s.music;
      notify(s.music ? 'Музыка включена · +5% опыта' : 'Музыка выключена');
    }
    if (id === 'window') {
      camWindow = true;
      stood = performance.now() + 3200;
      snap = true;
      ctrl.clear();
    }
    if (['sit', 'bench', 'sofa', 'tv'].includes(id)) {
      s.mood = cap(s.mood + (id === 'tv' ? 22 : 10));
      s.energy = cap(s.energy + (id === 'sofa' ? 18 : 5), maxEnergy(s));
      if (id === 'tv') s.tv = Date.now() + 120000;
      chairPos = { pos: p.clone(), a: root.rotation.y };
      stood = performance.now() + 3200;
      if (id !== 'tv') {
        p.set(id === 'sofa' ? -5.08 : o.x, 0, o.z);
        root.rotation.y = id === 'sofa' ? PI / 2 : i || 0;
      }
      animateAs('sit', 3.2);
      ctrl.clear();
      hint('Отдых · настроение растёт', 3);
    }
    commit();
  }
  function endPreview() {
    dispose(preview.scene);
    preview = null;
    snap = true;
    $('layer').style.visibility = '';
    open('decor', true);
  }
  function see(i) {
    const [k, n, price, , desc] = furniture[i];
    choice = i;
    preview = apartment({ ...s.f, [k]: !s.f[k] });
    page = 'preview';
    $('layer').style.visibility = 'hidden';
    const pos = {
      bed: [-1.83, 0.56, 3],
      mat: [-1.83, 0.56, 3],
      sofa: [-5, 0.7, 0],
      music: [-5, 1, 3.54],
      chair: [-5, 1, 2.71],
      pc: [-5, 1, 3.54],
      laptop: [-5, 1, 3.54],
      tv: [1.81, 1, 0.25],
      lamp: [-0.3, 2.56, 1],
      fridge: [5.31, 1, 4.24],
      micro: [5.41, 1.2, 1.41],
      coffee: [5.41, 1, 0.11],
      wash: [5.4, 0.45, -1.5],
      curtain: [0, 1.6, 4.76],
      norug: [-4.25, 1.65, -2.32],
      hut: [-5, 0.5, -1.33],
      toy: [-3, 0.2, -0.8],
      petbed: [-3.5, 0.4, -1.51],
      ac: [-4, 2.28, -2.22],
      ceiling: [0, 3, 0],
      floor: [0, 0.12, -0.7],
      robot: [0, 0.15, -1.59],
    };
    preview.focus = V(...(pos[k] || [-1, 1.83, -2]));
    const v = preview.focus;
    preview.eye = V(
      v.x > 3 ? 2.89 : v.x > 1 ? -1.35 : v.x < -3 ? -1.56 : 1.55,
      2.14,
      v.z > 1 ? 1.16 : v.z < -1 && v.x > 3 ? -3.2 : 1.93,
    );
    $('panel').innerHTML =
      `<div class="preview glass">${card(n, desc, button('furn:' + i, s.f[k] ? 'Убрать' : s.own[k] ? 'Установить' : rub(Math.ceil(price * (1 - 0.03 * s.skills[7])))) + button('back', 'Назад'))}</div>`;
  }
  function action(raw) {
    if (lock || !raw) return;
    const [id, v] = raw.split(':'),
      i = +v,
      now = Date.now();
    if (id === 'back' || id === 'close') return back();
    if (page === 'preview' && id !== 'furn') return;
    if (page === 'promo' && id !== 'accept') return;
    if (id === 'accept') {
      s.promo = null;
      persist();
      return clearPanel();
    }
    if (id === 'resume' && mode === 'title') return transition(() => begin(true));
    if (id === 'new' && mode === 'title') {
      if (!read()) return transition(() => begin(false));
      page = 'confirm';
      return popup(
        'Новая игра?',
        '<p>Текущий прогресс будет заменён. Начать с первого дня?</p>' +
          button('restart', 'Да, начать заново', 'full') +
          button('close', 'Отмена', 'full'),
      );
    }
    if (id === 'restart' && page === 'confirm') return transition(() => begin(false));
    if (id === 'title') {
      persist();
      return transition(opening);
    }
    if (id === 'full')
      return full().then((ok) => {
        if (!ok) notify('Полный экран недоступен');
      });
    if (id === 'rise' && mode === 'wake') {
      s.wake = false;
      setMode('play');
      p.set(0, 0, 1.29);
      root.rotation.y = PI;
      look.yaw = 0;
      look.pitch = 0.322;
      snap = true;
      animateAs('stretch', 1.31);
      sound('rustle');
      persist();
      hint(
        s.settings.touch
          ? 'Слева ходьба, справа обзор'
          : 'WASD — идти · мышь — обзор · E — действие · F — телефон',
        9,
      );
      return;
    }
    if (mode === 'report') {
      if (id === 'stats' || id === 'report') ui.report(s.report, id === 'stats');
      if (id === 'collect' && job.collect(s)) {
        sound('cash');
        setMode('play');
        look.yaw = PI;
        root.rotation.y = 0;
        snap = true;
        commit();
        promotion();
      }
      return;
    }
    if (mode === 'work') {
      job.tick(s, now);
      if (!s.shift) return finishUI();
      if (id === 'tap' && !page) {
        const n = job.tap(s);
        sound('scan');
        vibrate();
        const pop = document.createElement('span');
        pop.className = 'float';
        pop.textContent = '+' + +n.toFixed(2);
        pop.style.marginLeft = (Math.random() - 0.5) * 95 + 'px';
        document.querySelector('.desk').append(pop);
        setTimeout(() => pop.remove(), 720);
        ui.workUpdate(s);
        return;
      }
      if (id === 'power') {
        job.power(s, i);
        sound('phone');
        ui.workUpdate(s);
        return persist();
      }
      if (id === 'fix') {
        const a = s.shift;
        if (a.event === 2 && --a.fix === 0) a.event = -1;
        if (a.event === 8) {
          a.tips += 100;
          a.event = -1;
          notify('Сахар в третьем ряду! +100 ₽');
        }
        return;
      }
      if (id === 'finish') {
        page = 'finish';
        return popup(
          'Закончить смену?',
          '<p>Оплата всех готовых заказов сохранится.</p>' +
            button('done', 'Завершить и получить отчёт', 'lime full') +
            button('close', 'Продолжить работу', 'full'),
        );
      }
      if (id === 'done') {
        job.finish(s);
        return finishUI();
      }
      if (!['upgrade', 'buyUp'].includes(id)) return;
    }
    if (id === 'phone' && page === 'phone') return clearPanel();
    if (
      views.includes(id) &&
      (!['wake', 'title'].includes(mode) || ['settings', 'awards', 'about'].includes(id))
    ) {
      if (id === 'phone') sound('phone');
      return open(id);
    }
    if (mode !== 'play' && mode !== 'work') return;
    if (id === 'use' && !page && !chairPos && !camWindow) return interact(near);
    if (id === 'jump' && !page && p.y === 0 && !chairPos && !camWindow) {
      vy = 5.1;
      sound('jump');
      return;
    }
    if (id === 'buyUp') {
      if (!job.purchase(s, i)) return notify('Улучшение пока недоступно');
    } else if (id === 'contract') {
      const task = rank(s.level);
      if (!task || s.contracts?.[task] || s.total < (s.sincePromotion || 0) + task * 25) return;
      s.contracts ??= {};
      s.contracts[task] = true;
      cash(s, task * 750, 'Карьерная цель');
      s.rep += task;
      notify('План выполнен · +' + rub(task * 750));
    } else if (id === 'skill') {
      if (s.skills[i] >= 10 || !s.points) return;
      s.skills[i]++;
      s.points--;
    } else if (id === 'cat' || id === 'invest') {
      filter = v;
      return open(id === 'cat' ? 'decor' : 'assets', true);
    } else if (id === 'preview') return see(i);
    else if (id === 'furn') {
      const [k, n, price] = furniture[i];
      if (k === 'fridge' && s.f.fridge && s.food.reduce((n, x) => n + x, 0) > 12)
        return notify('Сначала освободи место в холодильнике');
      if (!s.own[k] && !cash(s, -Math.ceil(price * (1 - 0.03 * s.skills[7])), n))
        return notify('Пока не хватает денег');
      s.own[k] = true;
      s.f[k] = !s.f[k];
      s.energy = cap(s.energy, maxEnergy(s));
      if (page === 'preview') endPreview();
      cleanRoom('home');
      notify(s.f[k] ? 'Установлено · ' + n : 'Убрано · ' + n);
    } else if (id === 'buyAsset') {
      const key = filter || 'cars',
        [n, price] = { cars, homes, firms }[key][i];
      if (s[key][i] || !cash(s, -price, n)) return;
      s[key][i] = true;
      if (key === 'cars') cleanRoom('yard');
    } else if (id === 'buyFood') {
      if (s.food.reduce((n, x) => n + x, 0) >= (s.f.fridge ? 40 : 12))
        return notify('В холодильнике нет места');
      if (!cash(s, -food[i][2], food[i][1])) return;
      s.food[i]++;
      s.bought++;
      if (i > 1) s.goodFood = true;
    } else if (id === 'eat') {
      if (!s.food[i]) return;
      s.food[i]--;
      const [, , , h, en, m] = food[i];
      s.hunger = cap(s.hunger + h + (page === 'cook' ? 10 : page === 'micro' ? 16 : 0));
      s.energy = cap(s.energy + en, maxEnergy(s));
      s.mood = cap(s.mood + m);
      clearPanel();
      animateAs('eat', 1.56);
      sound('rustle');
      notify('Сытость ' + Math.floor(s.hunger));
      return persist();
    } else if (id === 'feedBuy') {
      if (!cash(s, -R.feed, 'Корм')) return notify('Не хватает денег');
      s.feed++;
    } else if (id === 'name' || id === 'shelter') {
      free = id === 'shelter';
      choice = free ? 1 : i;
      page = 'name';
      return popup(
        pets[choice][1],
        '<p>Как назовём питомца?</p><input id="petName" maxlength="20" placeholder="Имя" autocomplete="off">' +
          button('adopt', free ? 'Забрать домой' : 'Купить за ' + rub(pets[choice][2]), 'lime full'),
        'zoo',
      );
    } else if (id === 'adopt') {
      const name = $('petName').value.trim();
      if (!name) return notify('Введи имя');
      if (
        s.pets[choice] ||
        (free && Object.keys(s.pets).length) ||
        (!free && !cash(s, -pets[choice][2], pets[choice][1]))
      )
        return;
      s.pets[choice] = { name, food: 80, mood: 70, love: 0 };
      cleanRoom('home');
      clearPanel();
      commit();
      sound(choice === 3 ? 'dog' : 'cat');
      return notify(name + ' уже дома!');
    } else if (id === 'pet') return showPet(i);
    else if (id === 'dog') {
      s.dogWalk = !s.dogWalk;
      cleanRoom('yard');
      clearPanel();
      return persist();
    } else if (id === 'care') {
      const a = s.pets[choice];
      if (i === 1 && !s.feed) return notify('Закончился корм');
      if (i === 1) {
        s.feed--;
        a.food = cap(a.food + 33);
      }
      a.love = cap(a.love + (s.f.hut ? 6 : 4), 120);
      a.mood = cap(a.mood + (s.f.toy ? 22 : 14));
      s.mood = cap(s.mood + 7);
      sound(choice === 3 ? 'dog' : choice ? 'cat' : 'rustle');
      animateAs('pet', 1.32);
      clearPanel();
      persist();
      return notify(a.name + ' · ' + bonds[bond(a)]);
    } else if (id === 'dialog') return dialogue(i);
    else if (id === 'acceptQuest' || id === 'track') {
      if (id === 'acceptQuest' && !s.quest[i]) {
        s.quest[i] = 1;
        if (i === 5) s.plan = s.total + 30;
        if (i === 7) s.beforeBuy = s.bought;
        if (i === 2) cleanRoom('yard');
      }
      s.track = i;
      clearPanel();
      persist();
      return;
    } else if (id === 'reward') {
      if (finishQuest(s, i)) {
        if (i === 2) cleanRoom('yard');
        sound('cash');
        clearPanel();
        commit();
        notify('Задание выполнено!');
      }
      return;
    } else if (id === 'fastHome' || id === 'fastShop') {
      if (s.day >= 4) walkOut(id);
      return;
    } else if (id === 'sleep') {
      clearPanel();
      p.set(-1.83, 0.6, 2.89);
      root.rotation.y = PI;
      animateAs('sleep', 3);
      lock = true;
      setTimeout(() => {
        lock = false;
        transition(() => {
          s.day++;
          s.minutes = 420;
          s.energy = cap(s.energy + (s.f.mat ? 500 : 84 + comfort(s) * 0.35), maxEnergy(s));
          s.hunger = cap(s.hunger - 16);
          s.mood = cap(s.mood + 9 + (s.f.paper ? 5 : 0) + (s.f.lamp ? 5 : 0) + (s.f.led ? 4 : 0));
          s.clean = cap(s.clean - 11);
          for (const a of Object.values(s.pets)) {
            a.food = cap(a.food - 18);
            a.mood = cap(a.mood + (s.f.petbed ? 6 : -4));
            if (Math.random() < 0.3) {
              cash(s, 150, 'Находка');
              notify(a.name + ' нашёл 150 ₽ под диваном!');
            }
          }
          s.wake = true;
          s.pos = [0, 2.4, 0];
          wakeUp();
          persist();
        });
      }, 650);
      return;
    } else return;
    sound('cash');
    commit();
    refresh();
  }
  function finishUI() {
    setMode('report');
    sound('cash');
    commit();
  }
  function objective() {
    let dest = s.shifts ? 'home' : 'shop',
      id = s.shifts ? 'sleep' : 'work',
      text = s.shifts ? 'Вернуться домой' : 'Первая смена',
      i = s.track;
    if (i >= 0 && s.quest[i] === 1) {
      if (questReady(s, i)) return [null, 'Забрать награду · Задания'];
      if (i === 7 || (i === 0 && !s.food[2]))
        return [null, i ? 'Купи продукты · Доставка' : 'Закажи молоко · Доставка'];
      dest = i === 5 ? 'shop' : 'yard';
      id = i === 5 ? 'work' : 'target';
      text = i === 5 ? 'План · ещё ' + (s.plan - s.total) : quests[i][0];
    }
    if (s.loc !== dest)
      id = {
        home: 'out',
        entry: dest === 'home' ? 'flat' : 'street',
        yard: dest === 'home' ? 'entry' : 'shop',
        shop: 'leave',
      }[s.loc];
    const o = r.spots.find((v) => v.id === id && (id !== 'target' || v.data === i));
    return [
      o,
      (o?.id === 'target' ? o.label : s.loc === dest && id === 'sleep' ? 'Отдохнуть дома' : text) +
        (o ? ' · ' + Math.ceil(Math.hypot(o.x - p.x, o.z - p.z)) + ' м' : ''),
    ];
  }
  function project(el, o, h) {
    if (!el) return;
    if (!o) {
      el.hidden = true;
      return;
    }
    pointer.set(o.x, h, o.z).project(cam);
    el.hidden = pointer.z > 1 || pointer.z < 0 || Math.abs(pointer.x) > 1;
    el.style.left = clamp(50 + pointer.x * 50, 22, 78) + '%';
    el.style.top =
      'max(' + (cam.aspect < 0.95 ? 159 : 0) + 'px, ' + clamp(50 - pointer.y * 50, 19, 75) + '%)';
  }
  function updateHUD(t) {
    let dist = Infinity;
    near = null;
    for (const o of r.spots) {
      if (o.id === 'target' && (s.quest[o.data] !== 1 || s.found[o.data])) continue;
      const d = Math.hypot(o.x - p.x, o.z - p.z);
      const score = d + (o.id === 'pet' ? 1.65 : 0);
      if (d < o.r && score < dist) {
        near = o;
        dist = score;
      }
    }
    if (chairPos || camWindow) near = null;
    const [o, label] = objective();
    ui.hudUpdate(s, label, near?.label || '', t < tipUntil ? tip : '');
    const mk = $('marker');
    project(mk, o === near ? null : o, o ? Math.max(o.y, 2.5) : 2);
    if (o) mk.textContent = '◆ ' + o.label;
    if (o && mk.hidden && o !== near) {
      const dx = o.x - p.x,
        dz = o.z - p.z,
        a = Math.atan2(-dx, -dz) - look.yaw;
      ui.set('goal', (Math.sin(a) < 0 ? '↱ ' : '↰ ') + label);
    }
    const el = $('bubble');
    if (bubble && t < bubble.until) {
      project(el, bubble, 1.98);
      if (el.hidden) {
        el.hidden = false;
        el.style.left = '23%';
        el.style.top = '43%';
        ui.set('bubble', (bubble.x < -4 ? 'Вован' : 'Саня') + ' с лавочки — «' + bubble.text + '»');
      } else ui.set('bubble', bubble.text);
    } else el.hidden = true;
  }
  function move(dt, t) {
    const a = ctrl.read(),
      speed = a.down ? 1.19 : a.run ? 4.5 : 2.28;
    const n = walkingDistance(a, speed, dt);
    if (n && r.name === 'yard' && t > walkEvent) {
      walkEvent = t + 32000;
      if (s.dogWalk && s.pets[3] && Math.random() < 0.5) {
        cash(s, 85, 'Находка на прогулке');
        notify(s.pets[3].name + ' нашёл 85 ₽!');
      } else if (Math.random() < 0.18) {
        s.mood = cap(s.mood + 4);
        notify('Из окна играет любимая песня · +4 к настроению');
      }
    }
    if (a.run && n) s.energy = cap(s.energy - R.runCost * drain(s) * dt, maxEnergy(s));
    if (n && t > stepAt && !p.y) {
      sound('step');
      stepAt = t + (a.run ? 234 : 375);
    }
    if (p.y || vy) {
      vy -= 12.6 * dt;
      p.y += vy * dt;
      if (p.y <= 0) {
        p.y = vy = 0;
        landed = t + 116;
      }
    }
    s.minutes = Math.min(1439, s.minutes + dt * R.dailyMinutes);
    s.hunger = cap(s.hunger - dt * 0.032);
    s.clean = cap(s.clean + dt * (s.f.robot ? 0.53 : -0.014));
    return [n, a.down || landed > t ? 'crouch' : ''];
  }
  function walkingDistance(a, speed, dt) {
    const x = p.x,
      z = p.z;
    movePlayer(r, root, a, speed, dt);
    const d = Math.hypot(p.x - x, p.z - z);
    if (r.name === 'yard') walking += d;
    return d / Math.max(0.001, dt);
  }
  function frame(t) {
    if (document.hidden) {
      last = t;
      requestAnimationFrame(frame);
      return;
    }
    if (t - lastDraw < [31, 16, 15][s.settings.quality]) {
      requestAnimationFrame(frame);
      return;
    }
    const dt = clamp((t - last) / 1000, 0, 0.09),
      now = Date.now(),
      sec = t * 0.001;
    last = lastDraw = t;
    if (playingNow) {
      if (now >= saveAt) persist();
      if (now - passiveAt >= 60000) {
        const n = Math.min(480, Math.floor((now - passiveAt) / 60000));
        s.remainder = (s.remainder || 0) + (passive(s) * n) / 60;
        const earned = Math.floor(s.remainder);
        if (earned) cash(s, earned, 'Доход от имущества');
        s.remainder -= earned;
        passiveAt += 60000 * n;
      }
    }
    if (s.shift && mode === 'work') {
      job.tick(s, now);
      if (!s.shift) finishUI();
      else if (t - lastUi > 82) {
        ui.workUpdate(s);
        lastUi = t;
      }
    }
    if ((chairPos || camWindow) && t >= stood) {
      if (chairPos) {
        p.copy(chairPos.pos);
        root.rotation.y = chairPos.a;
      }
      chairPos = null;
      camWindow = false;
      snap = true;
    }
    let [speed, act] = mode === 'play' && !page && !lock && !chairPos && !camWindow ? move(dt, t) : [0, ''];
    if (t > poseUntil) pose = '';
    if (t > ambient && playingNow) {
      ambient = t + 2560;
      if (mode === 'wake') sound('alarm');
      else if (r.name === 'home' && (s.pets[1] || s.pets[2]) && Math.random() < 0.1) sound('cat');
      else if (s.music && s.f.music) sound('music');
      else if (r.name === 'yard' || r.name === 'home') sound(Math.random() < 0.35 ? 'bird' : 'wind');
      else if (r.name === 'shop' && Math.random() < 0.36) sound('scan');
    }
    if (preview) {
      cam.position.copy(preview.eye);
      cam.lookAt(preview.focus);
      light(preview, 780, s.settings.quality, preview.focus);
      gl.render(preview.scene, cam);
    } else {
      hero.animate(
        sec,
        dt,
        speed,
        mode === 'wake'
          ? 'sleep'
          : mode === 'work'
            ? 'work'
            : pose || poseFor[page] || act || (s.energy < 15 ? 'tired' : ''),
        mode === 'play' && pose !== 'sleep' ? p.y : 0,
      );
      root.visible = follow(cam, r, p, look, dt, snap, mode, sec);
      snap = false;
      if (camWindow) {
        cam.position.set(0.5, 1.65, 4.14);
        cam.lookAt(0, 3.8, 17);
        root.visible = false;
      }
      for (const [i, n] of r.actors.entries()) {
        const close = p.distanceToSquared(n.root.position) < [500, 1260, 2330][s.settings.quality];
        n.root.visible = close;
        if (!close) continue;
        if (n.walk) {
          n.root.position.x = n.x + Math.sin(sec * 0.53) * n.walk;
          n.root.rotation.y = Math.cos(sec * 0.53) > 0 ? PI / 2 : -PI / 2;
        }
        n.animate(sec + i, dt, n.walk ? 1.48 : 0, n.pose);
        if (
          mode === 'play' &&
          i < 2 &&
          r.name === 'yard' &&
          t >= talkAt &&
          p.distanceTo(n.root.position) < 7.8
        ) {
          const j = (lastPhrase + 1 + Math.floor(Math.random() * (sayings.length - 1))) % sayings.length;
          lastPhrase = j;
          talkAt = t + 10200;
          bubble = { x: n.x, z: n.z, text: sayings[j], until: t + 4100 };
        }
      }
      for (const fn of r.ticks) fn(sec, dt, p);
      if (r.hinges)
        for (const obj of r.hinges) {
          const opening = t < r.doorTime && Math.hypot(obj.position.x - p.x, obj.position.z - p.z) < 3;
          obj.rotation.y += ((opening ? -1.31 : 0) - obj.rotation.y) * (1 - Math.exp(-dt * 12));
        }
      r.weather?.(sec, p, mode === 'title' ? 1 : s.day, s.settings.quality);
      light(
        r,
        mode === 'title' ? 1190 : s.minutes,
        s.settings.quality,
        p,
        mode !== 'title' && (s.day % 3 === 0 || s.day % 5 === 0),
      );
      gl.render(r.scene, cam);
      if (mode === 'play' && t - lastUi > 55) {
        updateHUD(t);
        lastUi = t;
      }
    }
    requestAnimationFrame(frame);
  }
  function suspend() {
    ctrl.clear();
    if (playingNow) {
      if (s.shift) {
        job.tick(s, Date.now());
        awards(s, notify);
      }
      persist();
    }
  }
  function resume() {
    last = performance.now();
    if (playingNow) {
      const money = earnOffline(s, Date.now());
      passiveAt = Date.now();
      if (money) notify('Доход +' + rub(money));
      if (s.report && mode === 'work') finishUI();
      persist();
    }
  }
  addEventListener('pagehide', suspend);
  addEventListener('pageshow', (e) => {
    if (e.persisted) resume();
  });
  document.addEventListener('visibilitychange', () => (document.hidden ? suspend() : resume()));
  addEventListener('resize', updateSettings);
  window.visualViewport?.addEventListener('resize', updateSettings);
  document.addEventListener('pointerdown', unlock, { once: true });
  document.addEventListener('keydown', unlock, { once: true });
  document.addEventListener('click', (e) => {
    const el = e.target.closest('button[data-act]');
    if (el && !el.disabled) action(el.dataset.act);
  });
  document.addEventListener('input', (e) => {
    const k = e.target.id;
    if (!['quality', 'touch', 'volume', 'sensitivity'].includes(k)) return;
    s.settings[k] = k === 'touch' ? e.target.checked : +e.target.value;
    if (k === 'touch' && $('pad')) $('pad').hidden = !s.settings.touch;
    if (k === 'volume') volume(s.settings.volume);
    else updateSettings();
    if (playingNow) persist();
    else if (read()) save(s);
  });
  await step('Восстановление сохранения', 7);
  opening();
  telegram(back, updateSettings);
  frame(performance.now());
  await step('Готово', 8);
}
