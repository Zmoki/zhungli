/*! Жунгли · https://zhungli.zmoki.xyz/ · Copyright (c) 2026 Zarema Khalilova. All rights reserved. No copying, hosting or reuse without permission. See LICENSE. */
'use strict';
// Saved state: growing media and watering ways, load, migrations and save, plant data, tasks and answers. Photos in IndexedDB.

/* ---------- State ---------- */
const GENERIC_QUIPS = ['Я новенькая, приятно познакомиться!', 'Посмотрите на меня внимательно 👀', 'Я тут, я расту!'];
// How a plant grows: what the roots are in (MEDIA) and, in a pot, how water gets to them (WATERING).
// A card's `type` is its usual medium and `watering` its usual watering (default 'top');
// the plant card can pick others (see mediumIn, wateringIn). Fields of both:
// - labels: check buttons; act: what a check records: 'pour' (watering, default), 'top' (a top-up), 'change' (fresh water);
// - need: the status word when a check is due (default «суховато»);
// - task: the check as a task, over the card's question; verb: the task's verb before «если…» (default «Полейте»);
// - start(base, lux): the interval when picked, from the card's one and the plant's light (its reading, else the card's
//   lowest); min, max: interval bounds (default 1…45);
// - hint: shown under the choice in the plant card; water, soil: tips for a card written for another way.
// Only MEDIA: pot (watered by a WATERING way); feed: 'day' (on «День подкормки»), 'each' (with every watering),
// 'alt' (with every other watering), 'none'; feedEvery: the default feeding interval on the day (else 14 days);
// feedNote: the dose on «День подкормки» when the card has none; feedTip: added to a reservoir's watering tip;
// care: a recurring bonus task, careHint: its line in the hint;
// first: comes first among checks; noChecks: never checked;
// organic: roots in soil-like stuff (moving out of it counts as a transplant); wet: steadily wet (rots succulents);
// badge: [icon, words]: the way's tag in the plant card, badge on grid cards and Plants filter chip (also for WATERING;
// all but «Сверху» have one); tagHint: the tag bubble's text instead of `hint`;
// watering: the medium's usual watering when it isn't from above (clay pebbles stand on a reservoir).
// Only WATERING: fixed: the plant waters itself (drip irrigation): checks look at the system, their interval
// is the person's pick from `picks` (days) and doesn't learn, and a check doesn't make the plant «напоено»;
// icons: the check buttons' icons; recheck: days to the next check after the second answer;
// soilCheck: the soil is checked as for watering from above, so the card's check question still fits.
// bog: only for bog plants (a Venus flytrap stands in water): offered only where the card or the plant has it.
const MEDIA = {
  soil: { name: 'Обычный грунт', pot: true, badge: ['shovel', 'в грунте'], feed: 'day', organic: true,
    hint: 'Позову, когда пора проверить, не подсох ли грунт.',
    water: 'Когда подсохнет верхний слой, обильно. Лишнюю воду из поддона слить.',
    soil: 'Универсальный грунт, горшок с дренажным отверстием.' },
  // Cacti and succulents are fed in the growing season, monthly (RHS, Clemson) to every 2 weeks (NYBG), better too little
  // than too much (Clemson) (content facts HOUSE-MEDIA-19).
  dry: { name: 'Грунт для суккулентов', pot: true, badge: ['droplet-off', 'в грунте для суккулентов'], feed: 'day', feedEvery: 30, organic: true,
    feedNote: 'Суккулентам: удобрение для кактусов, лучше меньше, чем больше.',
    hint: 'Позову, когда грунт должен почти совсем просохнуть.',
    water: 'Только когда грунт просох почти до дна, затем обильно. Зимой совсем редко.',
    soil: 'Рыхлый грунт для суккулентов с песком или пемзой, горшок с дренажом.' },
  // Aroids and other epiphytes in a loose mix of soil, orchid bark and perlite or grit (RHS for monstera and epipremnum,
  // NParks, the Cornell mix; content facts HOUSE-MEDIA-39): between soil and bark in water, let almost dry, fed as soil.
  bark_mix: { name: 'Рыхлая смесь с корой', pot: true, badge: ['blend', 'в смеси с корой'], feed: 'day', organic: true,
    hint: 'Позову проверить, почти ли просохла смесь.',
    water: 'Когда смесь почти просохла, обильно, до стока. Воду из поддона слить.',
    soil: 'Грунт, кора для орхидей и перлит или гравий, например 3 части грунта, по 1 части коры и перлита.' },
  // Bog carnivores (flytrap, sundew, sarracenia): sphagnum peat without lime or fertilizer, often with quartz sand or
  // perlite, never fed through it, the opposite of ordinary soil (HOUSE-MEDIA-43).
  peat: { name: 'Торф без удобрений', pot: true, badge: ['brick-wall', 'в торфе'], feed: 'none', organic: true,
    hint: 'Позову проверить, не подсыхает ли торф: пересыхать ему нельзя.',
    water: 'Держать торф всё время влажным. Удобрение в торф не вносить.',
    soil: 'Верховой торф без извести и удобрений, часто с кварцевым песком или перлитом.' },
  sphagnum: { name: 'Мох сфагнум', pot: true, badge: ['leaf', 'в сфагнуме'], feed: 'day', first: true, organic: true,
    hint: 'Позову проверить, подсох ли сфагнум.',
    water: 'Когда сфагнум внутри подсох. Совсем не пересушивать.',
    soil: 'Живой или сухой сфагнум, не утрамбовывать.' },
  // Orchids on bark are fed weakly and regularly (orchid facts ORC-COND-49, 50): on «День подкормки», a half dose.
  bark: { name: 'Кора', pot: true, badge: ['layers', 'в коре'], feed: 'day', organic: true, labels: ['Полито', 'Ещё рано'],
    hint: 'Позову проверить, подсохла ли кора и посеребрели ли корни.',
    water: 'Когда кора почти сухая и корни серебристые: пролить насквозь или погрузить в воду, потом дать стечь. Воду из кашпо слить.',
    soil: 'Крупная кора, прозрачный горшок с отверстиями.' },
  coco: { name: 'Кокос', pot: true, badge: ['tree-palm', 'в кокосе'], feed: 'day', organic: true,
    hint: 'Позову проверить, подсох ли верхний слой.',
    water: 'Когда подсох верхний слой: пересыхать совсем кокос не любит. Своего питания в нём почти нет, подкармливать регулярно.',
    soil: 'Кокосовый грунт или чипсы, часто с перлитом. Перед посадкой промыть от солей.' },
  // Estimates: pumice and lava hold under 10% water a plant can use (HOUSE-HYDRO-09), but no source gives an interval
  // («0.7 of the card's») or says to feed with every watering (HYDRO-10).
  mineral: { name: 'Минеральная смесь', pot: true, feed: 'each', badge: ['mountain', 'в минеральной смеси'], start: (b) => Math.max(2, Math.round(b * 0.7)),
    care: { kind: 'leach', every: 30, task: 'Промойте смесь', done: 'Промыто', hint: 'Пролейте горшок обильно чистой водой, чтобы вымыть соли.' },
    hint: 'Пон, пемза, цеолит и другие минеральные смеси. Позову проверить, подсохла ли смесь.', careHint: 'Раз в месяц напомню промыть смесь от солей.',
    water: 'Когда подсох верхний слой: минеральная смесь сохнет быстрее грунта. В каждый полив добавлять удобрение в слабой дозе: своего питания в смеси нет.',
    soil: 'Пемза, цеолит, лава, акадама или готовые смеси вроде пона.',
    feedTip: 'Удобрение в слабой дозе добавлять в каждый долив.' },
  // Clay pebbles feed nothing, so the plant lives on the solution, but it gets stronger as water evaporates: trials
  // alternate plain water and solution, RHS changes it about every 2 weeks; no source adds fertilizer at every top-up
  // (HOUSE-HYDRO-13, 16, 18). Which simple regime is best isn't studied: every other top-up and a monthly flush.
  leca: { name: 'Керамзит', pot: true, feed: 'alt', wet: true, badge: ['grip', 'в керамзите'], watering: 'reservoir',
    care: { kind: 'flush', every: 30, task: 'Промойте керамзит', done: 'Промыто', hint: 'Слейте раствор, промойте горшок и керамзит тёплой водой, залейте свежий раствор.' },
    hint: 'Позову проверить, подсох ли керамзит внизу.', careHint: 'Раз в месяц напомню промыть керамзит.',
    water: 'Поливать раствором, когда нижний слой подсох. Лишнее сливать. Удобрение для гидропоники добавлять через раз: пока вода испаряется, раствор крепнет.',
    soil: 'Керамзит или другой наполнитель. Раз в месяц промыть и сменить раствор целиком.',
    feedTip: 'Удобрение для гидропоники добавлять через раз: чистая вода и раствор по очереди.' },
  water: { name: 'Вода', feed: 'none', first: true, wet: true, badge: ['glass-water', 'в воде'], labels: ['Вода сменена', 'Вода ещё чистая'], act: 'change', need: 'мутновато',
    verb: 'Смените воду', task: 'Смените воду в банке', start: () => 7,
    hint: 'Напомню сменить воду.',
    water: 'Доливать до уровня, воду комнатной температуры менять раз в 1–2 недели. Раз в месяц можно удобрение в четверть дозы. Черенкам, пока нет корней, не нужно.',
    soil: 'Банка или ваза с водой, в воде только корни и низ стебля. Если появилась слизь или запах, промыть банку и корни.' },
  // Mounted epiphytes are fed (Clemson, UF/IFAS, NYBG; HOUSE-HYDRO-29): weakly, in the warm months.
  mount: { name: 'На блоке', feed: 'day', feedEvery: 30, feedNote: 'На блоке: удобрение в четверть дозы, в воду для замачивания.', first: true, badge: ['tree-deciduous', 'на блоке'], labels: ['Полито', 'Ещё рано'],
    task: 'Замочите или сбрызните корни, если они посеребрели', verb: 'Замочите или сбрызните', start: () => 3, max: 14,
    hint: 'Корни на воздухе: всё сохнет быстро, поэтому позову проверять часто.',
    water: 'Сбрызгивать или замачивать корни на 10–20 минут, когда они посеребрели. Летом бывает и каждый день. Раз в месяц в тёплые месяцы добавлять в воду удобрение в четверть дозы.',
    soil: 'Блок из коры, коряги или пробки, корни открыты воздуху. Нужна высокая влажность воздуха рядом с растением.' },
  // Watered by the condensation, a few times a year (RHS) to every 4–6 months with a tight lid (Penn State), from 3 weeks
  // for a leaky one; no feeding in the first year (HOUSE-HYDRO-31–33).
  terrarium: { name: 'Закрытый террариум', feed: 'none', organic: true, wet: true, badge: ['flask-round', 'в террариуме'], labels: ['Сбрызнуто', 'Ещё влажно'], verb: 'Сбрызните', start: () => 60, min: 7, max: 180,
    hint: 'Влага ходит по кругу, так что загляну раз в два месяца.',
    water: 'Почти не поливать. Сбрызнуть, если стёкла сухие несколько дней подряд. Если на стёклах много капель, приоткрыть на пару часов.',
    soil: 'Дренаж, сетка, грунт и мох в закрытой ёмкости. Протирать стёкла, подрезать разросшееся, убирать опавшие листья.' },
  aquarium: { name: 'Аквариум', feed: 'none', noChecks: true, wet: true, badge: ['fish', 'в аквариуме'],
    care: { kind: 'roots', every: 30, task: 'Осмотрите корни в аквариуме', done: 'Осмотрено', hint: 'Тёмные мягкие корни обрежьте. Листья и стебель должны быть над водой.' },
    hint: 'Поливать не нужно. Раз в месяц напомню осмотреть корни.',
    water: 'Поливать не нужно: корни в воде аквариума. Не удобрять, потому что удобрения вредны рыбам.',
    soil: 'В воде только корни, листья и стебель над водой: на держателе у стекла или в плавающей корзинке. Перед посадкой корни отмыть от грунта.' },
};
// A wick's or reservoir's water lasts longer in less light. One UF trial (HOUSE-SELFW-19, an estimate): a reservoir
// emptied in 6–8 days at about 2150 lx and in 16–22 at about 540 lx. The first check: 7 days from 2000 lx, 14 at 600 lx
// and less (earlier than the trial, so the tank isn't found empty), in between by a line. Answers tune it after.
const tankStart = (b, lux) => (Number.isFinite(lux) ? Math.round(clamp(14 - ((lux - 600) / 1400) * 7, 7, 14)) : 7);
const WATERING = {
  top: { name: 'Сверху' },
  // Soaking the pot, then letting it drain: for orchids in bark on par with watering from above, and how a dried-out
  // root ball is rescued; held until air bubbles stop or the top is damp, no source gives minutes (HOUSE-WATER-19, 20).
  soak: { name: 'Погружением', soilCheck: true, verb: 'Погрузите горшок в воду', badge: ['waves', 'полив погружением'],
    hint: 'Позову, когда пора проверить. Поливать, опуская горшок в воду.',
    tagHint: 'Горшок в воду, пока не перестанут подниматься пузырьки, потом дать стечь.',
    water: 'Опустить горшок в таз или ведро с водой и держать, пока не перестанут подниматься пузырьки воздуха. Потом дать воде стечь, воду из кашпо слить.' },
  // Salts build up in the top layer when watered from below: about every 4th watering goes from above until water
  // drains out (Purdue for African violets, content facts HOUSE-WATER-16); the task says so then (flushFromAbove).
  bottom: { name: 'Снизу, через поддон', soilCheck: true, verb: 'Полейте через поддон', badge: ['arrow-up-from-line', 'полив снизу'],
    hint: 'Позову полить через поддон, а каждый 4-й раз сверху, чтобы смыть соли.',
    tagHint: 'Горшок в поддон с водой на полчаса, остаток слить.',
    water: 'Поставить горшок в поддон или миску с водой на полчаса, остаток воды слить. Примерно каждый 4-й раз полить сверху до стока, чтобы вымыть соли, и слить стёкшую воду.' },
  wick: { name: 'Фитиль', labels: ['Долито', 'Вода есть'], act: 'top', need: 'пустовато', verb: 'Долейте', wet: true, badge: ['cable', 'на фитиле'], start: tankStart, min: 2,
    task: 'Загляните в бак фитильного полива и долейте воды, если её мало',
    hint: 'Не буду звать поливать, а напомню заглянуть в бак, есть ли вода.',
    water: 'Доливать бак, когда вода почти кончилась. Раз в месяц полить сверху, чтобы вымыть соли. Фитиль из синтетики: нейлон, акрил, полиэстер. Грунт рыхлый, с перлитом.' },
  reservoir: { name: 'Резервуар в горшке', labels: ['Долито', 'Вода есть'], act: 'top', need: 'пустовато', verb: 'Долейте', wet: true, badge: ['cylinder', 'с резервуаром'], start: tankStart, min: 2,
    task: 'Проверьте уровень в резервуаре и долейте, если он на минимуме',
    hint: 'Не буду звать поливать, а напомню проверить уровень в резервуаре.',
    water: 'Доливать, когда уровень на минимуме, лучше через 2–3 дня: корням нужен воздух.' },
  tray: { name: 'В поддоне с водой', labels: ['Долито', 'Вода есть'], act: 'top', need: 'пустовато', verb: 'Долейте', wet: true, bog: true,
    badge: ['droplets', 'в поддоне'], start: () => 3, min: 1,
    task: 'Загляните в поддон и долейте воды, если её мало',
    hint: 'Не буду звать поливать, а напомню заглянуть в поддон, есть ли вода.',
    water: 'Горшок всё время стоит в поддоне с 1–2 см воды. Так растут болотные растения, обычным комнатным вода в поддоне вредна.' },
  // Check every 14 days is an estimate: services say «check often» and give no interval (HOUSE-SELFW-29).
  drip: { name: 'Капельный автополив', labels: ['Работает', 'Поправлено'], icons: ['check', 'wrench'], act: 'system', need: 'неясно',
    fixed: true, picks: [7, 14, 21, 28], badge: ['timer', 'на автополиве'], start: () => 14,
    recheck: (iv) => Math.max(3, Math.round(iv / 4)),
    task: 'Проверьте автополив: шланги и капельницы целы, таймер работает, грунт влажный',
    hint: 'Поливать не позову. Напомню проверить систему: шланги, капельницы, таймер.',
    water: 'Осмотреть шланги и капельницы: нет ли протечек и засоров. Проверить таймер и батарейку в нём. Грунт у корней влажный, но не мокрый. Забитые капельницы промыть.' },
};
// Per-plant reminders the person turns on in the plant card: r.remind[kind] = { every, months }.
// They come as bonus tasks (`<kind>:<id>`, the date in S.bonus as for dusting) in the active months (1–12),
// `every` days after the last time, at once if never. Its done button also goes to the plant's history as `kind`.
// every: the options, [days, chip, words]; «Раз в год» is 300 days, so it comes back at the start of next season.
// toggle: the yes-no question in the kind's own row of the plant card («?» is added there); start: what «Да» sets; icon: on the «… сегодня» button; why: a line before it's on;
// gloves: the card's sap warning goes with the task; fits(p): shown and asked only for such plants.
// Feeding (feedDue) and the soil rinse (RINSE, «Банный день») have their own logic.
const REMINDERS = {
  prune: { name: 'Обрезка', toggle: 'Звать на обрезку', task: 'Обрежьте', verb: 'обрезать', done: 'обрезано', btn: 'Обрезано сегодня', toast: 'Обрезка записана ✂️', icon: 'scissors', gloves: true,
    hint: 'Острым чистым секатором над узлом, срезы не замазывать. После больного растения протереть лезвие хлорным отбеливателем 1:9 и ополоснуть: спирт не берёт вирус табачной мозаики. Бледные вытянутые стебли просят света, а не обрезки.',
    every: [[14, '2 недели', 'раз в 2 недели'], [30, 'Месяц', 'раз в месяц'], [60, '2 месяца', 'раз в 2 месяца'], [300, 'Раз в год', 'раз в год']],
    start: { every: 300, months: [3, 4] } },
};
// Soil rinse against salts from fertilizer and hard water: done on «Банный день» (bathPlan), or noted in the plant
// card (`rinse:<id>` in S.bonus, «промыто» in the history). Not for a medium with its own rinse (clay pebbles, pon),
// nor without soil in a pot, nor for plants watered only with distilled water (carnivorous): they gather no salts.
const RINSE = {
  why: 'Соли от удобрений и жёсткой воды копятся в горшке: белая корка на грунте, бурые кончики листьев.',
  hint: 'В ванне или раковине, без поддона. Белую корку снять вместе с верхним слоем грунта и подсыпать свежий. Пролить тепловатой водой в 2–3 объёма горшка в несколько приёмов, давая стечь.',
};
const rinseFits = (p) => !!MEDIA[p.type].pot && !MEDIA[p.type].care && !p.distilled;
function rinseDone(id) {
  const r = S.plants[id];
  if (!r) return;
  S.bonus['rinse:' + id] = today();
  hist(r, 'rinse');
}
// Cats and dogs (ASPCA, else NC State or Pet Poison Helpline; see the content repo's pets facts): a card's `pets` is
// 'toxic' or 'safe', one value for both since they differ only for true lilies, which aren't in the catalog.
// It may become { cats, dogs }; then the worse of the two counts. No value: no data (generic cards never say safe).
// 'unlisted' is no data too, only checked: «Заметки» says so (petsHtml).
const petsOf = (p) => { const v = p && p.pets; return !v ? '' : typeof v === 'string' ? (v === 'unlisted' ? '' : v) : v.cats === 'toxic' || v.dogs === 'toxic' ? 'toxic' : v.cats === 'safe' && v.dogs === 'safe' ? 'safe' : ''; };
const petsUnlisted = (p) => !!p && p.pets === 'unlisted';
const petsOn = () => !!(S.settings && S.settings.pets);
// A card's word on a reminder: `prune: { no }` (not pruned, and why), or `prune: { months, tip }`.
const remindCard = (p, kind) => (kind === 'prune' && p.prune) || {};
// What ticking a reminder sets: a card's own months over the kind's.
const remindStart = (p, kind) => ({ ...REMINDERS[kind].start, ...(remindCard(p, kind).months ? { months: remindCard(p, kind).months } : {}) });
// Whether a plant gets a kind of reminder at all (flushing isn't for clay pebbles, nor for a plant in water).
const remindFits = (p, kind) => !REMINDERS[kind].fits || REMINDERS[kind].fits(p);
// A plant's reminder of one kind, or null when it's off (or malformed, say from an edited backup).
function remindOf(r, kind) {
  const x = r && r.remind && r.remind[kind];
  return REMINDERS[kind] && x && x.every > 0 && Array.isArray(x.months) && x.months.length ? x : null;
}
// Answers to checks in a plant's history: reminders done (a pruning) aren't checks.
const checksOf = (p) => (p.hist || []).filter((h) => !REMINDERS[h.a] && h.a !== 'feed' && h.a !== 'rinse');
const MONTHS = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
// Kinds of per-plant bonus tasks, for cleaning up after a plant is removed.
const BONUS_KINDS = ['dust', 'rotate', 'feed', 'rinse', ...Object.keys(REMINDERS), ...new Set(Object.values(MEDIA).map((m) => m.care && m.care.kind).filter(Boolean))];
const mediumIn = (r, d) => (MEDIA[r.medium] ? r.medium : MEDIA[d.type] ? d.type : 'soil');
// Watering of a potted plant (null when the medium isn't in a pot). Older plants keep wick watering in r.wick.
const cardWatering = (d) => (MEDIA[d.type] && MEDIA[d.type].pot ? (WATERING[d.watering] ? d.watering : 'top') : null);
function wateringIn(r, d) {
  if (!MEDIA[mediumIn(r, d)].pot) return null;
  return r.wick ? 'wick' : WATERING[r.watering] ? r.watering : WATERING[d.watering] ? d.watering : 'top';
}
const isCardWay = (r, d) => mediumIn(r, d) === d.type && wateringIn(r, d) === cardWatering(d);
// Interval bounds on the card's way: within the card's range, and never past the way's own limits (a terrarium: 60 days at most).
const cardBounds = (d, way) => [Math.max(1, d.every * 0.4, way.min || 0), Math.min(d.every * 3, way.max || Infinity)];
// A way's first interval: its `start` from the card's interval and the plant's light (the reading, else the card's lowest).
const wayStart = (g, base, lux) => (g.start ? g.start(base, lux) : base);
// Media fed with the water instead of on «День подкормки»: how often.
const FEED_WITH = { each: 'в каждый полив', alt: 'через раз' };
// Everything about a way of growing at once: the watering's fields over the medium's. Built once per pair.
const WAYS = new Map();
function wayOf(p) {
  const m = MEDIA[p.type] ? p.type : 'soil';
  const w = MEDIA[m].pot && WATERING[p.watering] && p.watering !== 'top' ? p.watering : '';
  const key = `${m}|${w}`;
  if (!WAYS.has(key)) {
    const M = MEDIA[m], W = WATERING[w];
    WAYS.set(key, { ...M, ...(W || {}), task: (W || M).task, verb: (W || M).verb, labels: (W || M).labels || ['Полито', 'Ещё влажно'],
      name: W ? `${M.name}, ${W.name.toLowerCase()}` : M.name, wet: !!(M.wet || (W && W.wet)) });
  }
  return WAYS.get(key);
}
// A card with `mist` (seeds) is sprayed, not poured, in its own medium (careOf) watered from above.
const mists = (p) => !!p.mist && !wayOf(p).verb && !wayOf(p).task;
const labelsOf = (p) => (mists(p) ? ['Сбрызнуто', 'Ещё влажно'] : wayOf(p).labels);
// Watering from below checks the soil as from above: a card's question for either fits the other.
const soilCheck = (w) => !w || w === 'top' || !!WATERING[w].soilCheck;
const DISTILLED = 'Только дистиллированная вода, вода обратного осмоса или чистая дождевая.';
// The card's care for how the plant grows. Grown another way than the card says, the card's check
// question and its watering tip don't fit, nor its substrate tip with another medium: that way's own tips stand in.
function careOf(d, r) {
  const k = mediumIn(r, d), m = MEDIA[k], w = wateringIn(r, d);
  const own = isCardWay(r, d), sameMedium = k === d.type, fromAbove = !w || w === 'top';
  // A card's own tips for another medium it's often grown in (`ways`), before the medium's general ones.
  // Its check question and watering tip are for watering from above; a wick or reservoir has its own.
  const alt = (!sameMedium && d.ways && d.ways[k]) || {};
  // feedTip speaks of top-ups (a wick, a reservoir); drip irrigation gets the way's own hint about fertilizer.
  const waterTip = fromAbove ? alt.water || m.water : [WATERING[w].water, WATERING[w].act === 'top' && m.feedTip].filter(Boolean).join(' ');
  const check = own ? d.check : !soilCheck(w) ? '' : sameMedium ? (soilCheck(cardWatering(d)) && d.check) || '' : alt.check || '';
  // Carnivorous plants need water without salts whichever way it gets to them.
  const water = (own && d.water) || [waterTip, d.distilled && DISTILLED].filter(Boolean).join(' ');
  return { ...d, check, water, soil: (sameMedium && d.soil) || alt.soil || m.soil, noFeed: d.noFeed || !!alt.noFeed, mist: sameMedium && !!d.mist, feedNote: d.feedNote || m.feedNote };
}
// The check as a task: "Верхние 3–5 см сухие?" → "Полейте, если верхние 3–5 см сухие".
// Only the first question becomes the condition; what follows stays ("(палочкой)", "Проверьте пальцем.").
// A check written as an instruction (imported from an AI chat) is shown as is.
// Watered from below, about every 4th watering goes from above (see `bottom`): after 3 waterings since the last one
// from above (marked `top` in the history when it was answered), or 3 in all if there's none yet.
function flushFromAbove(p) {
  if (p.watering !== 'bottom') return false;
  const h = p.hist || [], last = h.findIndex((x) => x.top);
  return (last < 0 ? h : h.slice(0, last)).filter((x) => x.a === 'water').length >= 3;
}
function waterTask(p) {
  const g = wayOf(p);
  const own = p.check && p.check !== CHECK_TEXT[p.type] ? p.check : '';
  if (!own && g.task) return g.task;
  const q = String(own || CHECK_TEXT[p.type] || CHECK_TEXT.soil).trim();
  const i = q.indexOf('?');
  if (i < 0) return q;
  const cond = q.slice(0, i).trim();
  const rest = q.slice(i + 1).trim();
  const tail = !rest ? '' : rest.startsWith('(') ? ` ${rest}` : `. ${rest}`;
  const flush = flushFromAbove(p);
  const task = `${flush ? 'Полейте сверху до стока' : g.verb || (mists(p) ? 'Сбрызните' : 'Полейте')}, если ${cond.charAt(0).toLowerCase()}${cond.slice(1)}${tail}${flush ? '. Каждый 4-й раз сверху: так смываются соли' : ''}`;
  // A word joiner after the dash keeps ranges like «2–3 см» on one line.
  return task.replace(/(\d)–(\d)/g, '$1–⁠$2');
}
const TYPE_NAMES = Object.fromEntries(Object.entries(MEDIA).map(([k, g]) => [k, g.name]));
// Words for what a check records: a watering, a top-up of a reservoir, or fresh water.
const ACT_WORDS = {
  pour: { btn: 'Полито сегодня', done: 'Полив записан 💧', sub: 'полив' },
  top: { btn: 'Долито сегодня', done: 'Долив записан 💧', sub: 'долив' },
  system: { btn: 'Проверено сегодня', done: 'Проверка записана ✅', sub: 'проверка' },
  change: { btn: 'Вода сменена сегодня', done: 'Смена воды записана 💧', sub: 'смена воды' },
};
const actWords = (p) => ACT_WORDS[wayOf(p).act || 'pour'];
// How often a fixed way is checked: «раз в 2 недели», «раз в 10 дней».
const weeks = (n) => (n === 7 ? 'неделю' : `${n / 7} ${plural(n / 7, 'неделю', 'недели', 'недель')}`);
const everyText = (n) => `раз в ${n % 7 ? days(n) : weeks(n)}`;

let booting = true;
// On Android and computers the browser and the installed app share storage, so another window can
// save newer data. `stored` is what this window last read or wrote: anything else came from there.
let stored = null;
let S = load();
let tab = 'today';
let showAll = false;
let PHOTOS = {};

function blank() {
  return {
    v: 4, plants: {}, custom: {}, bonus: {}, snooze: {}, rooms: [newRoom('home', 'Комната')], log: {},
    spots: [...SPOTS], settings: { limit: 7 }, hideInstall: false, created: today(),
  };
}

function load() {
  stored = readStored();
  let raw = null;
  try { raw = JSON.parse(stored); } catch (e) { /* empty */ }
  return prepare(raw);
}

function readStored() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
function store() {
  const json = JSON.stringify(S);
  localStorage.setItem(KEY, json);
  stored = json;
}
// Takes the other window's data instead of saving over it.
function adoptStored(json, dropped) {
  stored = json;
  let raw = null;
  try { raw = JSON.parse(json); } catch (e) { /* empty */ }
  S = prepare(raw);
  if (dropped) track('app_data_change_dropped');
  // An undo here would bring back this window's old data over the new one.
  if (document.querySelector('.toast .undo')) document.querySelector('.toast').remove();
  if (sheet.open) closeSheet(); else render();
  if (dropped) toast('Жунгли открыты ещё в одном окне, поэтому показываю свежие данные. Повторите последнее действие.');
  loadPhotos();
}
// Thrown after a refused save, so the rest of that action doesn't run on the other window's data.
const STALE = Object.assign(new Error('stale window'), { stale: true });
// A hidden window catches up when it's shown, not on every save in the other one.
const catchUp = () => { if (!document.hidden && readStored() !== stored) adoptStored(readStored(), false); };
addEventListener('storage', (e) => { if (e.key === KEY || e.key === null) catchUp(); });
document.addEventListener('visibilitychange', catchUp);

// Brings saved data (or a backup) to the current format.
function prepare(raw) {
  const s = Object.assign(blank(), raw || {});
  if (raw && !raw.v) migrateV1(s);
  // Card ids first: the migrations below look cards up by today's ids.
  migrateCardIds(s);
  if (raw && (raw.v || 1) < 3) migrateV2(s, raw);
  if (raw && (raw.v || 1) < 4) migrateV3(s);
  if (!raw) { s.seen = APP_VERSION; s.aloSoil = true; s.newMedia = true; } // new users have nothing to catch up on
  migrateNewMedia(s);
  // v5: records may keep `tone` (migrateCardIds). Older apps read it fine and save it back.
  s.v = 5;
  // A personal «don't feed» from the first collection's notes (own.noFeed) had no setting to undo it: it becomes
  // «Не кормлю» in «Подкормка», where it shows and can be changed.
  Object.values(s.plants).forEach((r) => {
    if (!r.own || !('noFeed' in r.own)) return;
    if (r.own.noFeed) r.feedEvery = 0;
    delete r.own.noFeed;
    if (!Object.keys(r.own).length) delete r.own;
  });
  // Per-plant «Промывка грунта» reminders became «Банный день»: whoever had one gets it with the same interval.
  const rinses = Object.values(s.plants).map((r) => r.remind && r.remind.rinse).filter(Boolean);
  if (rinses.length) {
    if (!(s.settings.bath > 0)) s.settings.bath = Math.min(...rinses.map((x) => x.every || 120));
    Object.values(s.plants).forEach((r) => { if (r.remind) { delete r.remind.rinse; if (!Object.keys(r.remind).length) delete r.remind; } });
  }
  // One feeding day for everyone (S.bonus.feed) became a date per plant: each keeps the rhythm it had.
  if (s.bonus && s.bonus.feed) { Object.values(s.plants).forEach((r) => { if (!r.fed) r.fed = s.bonus.feed; }); delete s.bonus.feed; }
  initBonus(s);
  return s;
}

// v180: some cards moved off «Обычный грунт» to the new media. A plant whose «В чём растёт» was picked as the card's
// old one (`medium: 'soil'`) follows the card, as it did, so the card's own tips still apply. Once: `newMedia`.
// Runs from `let S = load()` while this file still loads: the map is inside, a const below wouldn't exist yet.
function migrateNewMedia(s) {
  if (s.newMedia) return;
  const cards = { 'monstera-deliciosa': 'bark_mix', 'monstera-adansonii': 'bark_mix', 'epipremnum-aureum': 'bark_mix', 'philodendron-erubescens': 'bark_mix', 'philodendron-birkin': 'bark_mix', 'philodendron-green-congo': 'bark_mix', dionaea: 'peat', drosera: 'peat' };
  Object.values(s.plants).forEach((r) => { if (r.medium === 'soil' && cards[r.def]) r.medium = cards[r.def]; });
  s.newMedia = true;
}
// Catalog ids that moved. v183: two hidden cards of the first collection («Стрелиция Николая №2», «Колеус №2») were
// removed, and their twins lost the «1» in their ids. v188: every card took its zhungli-content slug. No new id is
// an old one, so this can run on every load. Plants saved from them (the oldest records use the card id as
// their own id) point at the new card and keep their pot color (`tone`, from the old id) and name; a removed card's
// own texts become the plant's notes (own), under any the person edited. Runs on every load, so data synced from an
// older app moves too.
function migrateCardIds(s) {
  const moves = {
    strel1: { def: 'strelitzia-nicolai' },
    coleus1: { def: 'coleus-scutellarioides' },
    kolya: { def: 'strelitzia-nicolai', species: 'Стрелиция Николая №2', own: {
      water: 'Поливать, когда верх грунта подсох. Воду в поддоне не оставлять.',
      soil: 'Грунт, через который проходит воздух. Раньше рос под колпаком во влажном воздухе.',
      cond: '18–28 °C, много света.',
      tip: 'Если теплица ещё стоит, проветривать её. Постепенно приучать к воздуху комнаты.',
      quips: ['Я Коля. Николай только для документов.', 'Теплицу приоткройте, дайте подышать.', 'Света мне, света!'],
    } },
    coleus2: { def: 'coleus-scutellarioides', species: 'Колеус №2', own: {
      quips: ['Я второй, но не последний.', 'Пить хочу чаще остальных, извините.', 'Свет делает меня ярче.'],
    } },
    // v188: ids became zhungli-content slugs (PLANTS.md, «Catalog ids»). The colors stay: the cards pin `tone`.
    'alo-regal': { def: 'alocasia-regal-shields' }, 'alo-black': { def: 'alocasia-black-stem' },
    'alo-cuc': { def: 'alocasia-cucullata' }, 'alo-polly': { def: 'alocasia-polly' },
    'alo-silver': { def: 'alocasia-silver-dragon' }, 'mon-del': { def: 'monstera-deliciosa' },
    'mon-adan': { def: 'monstera-adansonii' }, 'phi-eru': { def: 'philodendron-erubescens' },
    'phi-birkin': { def: 'philodendron-birkin' }, 'phi-congo': { def: 'philodendron-green-congo' },
    'agl-siam': { def: 'aglaonema-siam-aurora' }, 'agl-silver': { def: 'aglaonema-silver' },
    'agl-pink': { def: 'aglaonema-pink-star' }, 'stro-tri': { def: 'stromanthe-triostar' },
    cten: { def: 'ctenanthe' }, 'dif-camille': { def: 'dieffenbachia-camille' },
    'dif-gm': { def: 'dieffenbachia-green-magic' }, ficus: { def: 'ficus-elastica' },
    raderm: { def: 'radermachera-sinica' }, anth: { def: 'anthurium' }, spath: { def: 'spathiphyllum' },
    zz: { def: 'zamioculcas-zamiifolia' }, chamae: { def: 'chamaedorea-elegans' }, rhapis: { def: 'rhapis-excelsa' },
    strel: { def: 'strelitzia-nicolai' }, banana: { def: 'musa' }, phal: { def: 'phalaenopsis' },
    coleus: { def: 'coleus-scutellarioides' }, pothos: { def: 'epipremnum-aureum' },
    scindapsus: { def: 'scindapsus-pictus' }, syngonium: { def: 'syngonium-podophyllum' },
    ivy: { def: 'hedera-helix' }, chlorophytum: { def: 'chlorophytum-comosum' },
    pilea: { def: 'pilea-peperomioides' }, aspidistra: { def: 'aspidistra-elatior' },
    croton: { def: 'codiaeum-variegatum' }, maranta: { def: 'maranta-leuconeura' },
    fern: { def: 'nephrolepis-exaltata' }, fittonia: { def: 'fittonia-albivenis' },
    'ficus-benj': { def: 'ficus-benjamina' }, yucca: { def: 'yucca-gigantea' },
    schefflera: { def: 'heptapleurum-arboricola' }, bokarnea: { def: 'beaucarnea-recurvata' },
    sansevieria: { def: 'dracaena-trifasciata' }, aloe: { def: 'aloe-vera' }, crassula: { def: 'crassula-ovata' },
    violet: { def: 'streptocarpus-ionanthus' }, kalanchoe: { def: 'kalanchoe-blossfeldiana' },
    hibiscus: { def: 'hibiscus-rosa-sinensis' },
  };
  Object.entries(s.plants).forEach(([id, r]) => {
    const from = r.def || id, g = moves[from];
    if (!g) return;
    if (!Number.isInteger(r.tone)) r.tone = toneOf({ def: from });
    r.def = g.def;
    if (g.species && !r.species) r.species = g.species;
    if (g.own) r.own = { ...g.own, ...(r.own || {}) };
  });
}

// v1: the collection was created automatically from the personal catalog.
// Personal notes move into plant data so the catalog can be generic.
function migrateV1(s) {
  s.spots = [...LEGACY_SPOTS];
  Object.entries(LEGACY_NOTES).forEach(([id, n]) => {
    const r = s.plants[id];
    if (!r) return;
    const { species, feedEvery, ...own } = n;
    if (species && !r.species) r.species = species;
    if (feedEvery !== undefined && r.feedEvery === undefined) r.feedEvery = feedEvery;
    if (Object.keys(own).length) r.own = { ...own, ...(r.own || {}) };
  });
  const k = s.plants.kolya;
  if (k && !(s.vent && s.vent.off)) { k.greenhouse = true; k.ventLast = s.vent ? s.vent.last : null; }
  delete s.vent;
  delete s.deleted;
}

// v2: one reading for the whole home → a list of rooms, each with its own reading.
// Plants without `room` live in the first room.
function newRoom(id, name) { return { id, name, t: null, h: null, d: null }; }
// «Недавно пересажено» was a plain flag; it now holds the date and lapses after 6 weeks.
function migrateV2(s, raw) {
  const r = s.room;
  delete s.room;
  Object.values(s.plants).forEach((p) => { if (p.repotted === true) p.repotted = today(); });
  // An older app on another device (Telegram sync) may have saved over a state that already has rooms.
  if (Array.isArray(raw.rooms) && raw.rooms.length) return;
  s.rooms = [{ ...newRoom('home', 'Комната'), ...(r ? { t: r.t, h: r.h, d: r.d } : {}) }];
}

// v3: catalog plants stored their medium only when it wasn't the card's, so a card's new `type` moved
// them all. Now each keeps the medium it grows in. The alocasia cards moved from sphagnum to soil
// in v100: alocasias added before that stay in sphagnum.
// An older app saves this data back as v3, so this can run again: `aloSoil` (older apps keep it)
// makes the alocasia interval reset happen once.
function migrateV3(s) {
  const wasSphagnum = ['alocasia-regal-shields', 'alocasia-black-stem', 'alocasia-cucullata', 'alocasia-polly', 'alocasia-silver-dragon'];
  Object.entries(s.plants).forEach(([id, p]) => {
    const k = p.def || id, d = PLANTS.find((c) => c.id === k);
    if (!d) return;
    // The interval kept for the old card way (sphagnum) isn't the soil card's: soil starts from `every`.
    if (!s.aloSoil && wasSphagnum.includes(k)) delete p.soilInterval;
    if (!MEDIA[p.medium]) p.medium = wasSphagnum.includes(k) ? 'sphagnum' : mediumIn(p, d);
  });
  s.aloSoil = true;
}

function initBonus(s) {
  const t = today();
  Object.keys(s.plants).forEach((id, i) => {
    const d = defIn(s, id);
    if (!d) return;
    if (d.big && !s.bonus['dust:' + id]) s.bonus['dust:' + id] = addDays(t, -19 + 2 * (i % 8));
    if (d.rotate && !s.bonus['rotate:' + id]) s.bonus['rotate:' + id] = addDays(t, -10);
    const care = MEDIA[mediumIn(s.plants[id], d)].care;
    if (care && !s.bonus[`${care.kind}:${id}`]) s.bonus[`${care.kind}:${id}`] = t;
  });
}

// New plant ids: p… for catalog plants, c… for own and imported ones.
const newId = (prefix, i = 0) => `${prefix}${Date.now().toString(36)}${i}`;
// First checks of a batch are spread over days so there aren't 20 tasks at once.
const firstCheck = (i, every) => addDays(today(), Math.min(Math.floor(i / 6), every - 1));
function runtime(p, nextCheck) {
  return { name: '', spot: '', lux: null, interval: p.every, nextCheck, lastWater: null, wet: 0, repotted: false, hist: [] };
}

// Adds plants from the catalog.
function addPlants(keys) {
  const ids = [];
  keys.map((k) => PLANTS.find((p) => p.id === k)).filter(Boolean)
    .sort((a, b) => a.every - b.every)
    .forEach((d, i) => {
      const id = newId('p', i);
      S.plants[id] = { ...runtime(d, firstCheck(i, d.every)), def: d.id, medium: mediumIn({}, d) };
      ids.push(id);
    });
  initBonus(S);
  return ids;
}

function save() {
  // Keep the log for one week only.
  const cutoff = addDays(today(), -7);
  Object.keys(S.log).forEach((d) => { if (d < cutoff) delete S.log[d]; });
  // When the data last changed: the newer copy wins when syncing with Telegram.
  // The save at startup only stores migrations, so it doesn't count as a change.
  if (!booting) S.savedAt = Date.now();
  const now = readStored();
  if (now !== stored) { // this window is stale
    adoptStored(now, true);
    if (booting) return;
    throw STALE;
  }
  try { store(); } catch (e) { toast('Не получилось сохранить 😢'); }
  if (window.cloudSave) window.cloudSave();
}

// A plant points to its catalog card via def; for older plants the id is the card.
function defIn(s, id) {
  const r = s.plants[id];
  const k = (r && r.def) || id;
  return PLANTS.find((p) => p.id === k) || s.custom[k];
}
const def = (id) => defIn(S, id);
function plant(id) {
  const d = def(id), r = S.plants[id];
  if (!d || !r) return null;
  // luxRange: catalog range; lux: light meter reading.
  // species: custom name if set, else the catalog one. own: personal notes over the catalog.
  const species = r.species || d.species;
  // type, watering: how it grows now, which may differ from the card's (see mediumIn, wateringIn).
  // cardType: the card's medium, which picks the drawing (shapes.js), so it doesn't change with the medium.
  return { ...careOf(d, r), ...(r.own || {}), ...r, type: mediumIn(r, d), cardType: d.type, watering: wateringIn(r, d), id, species, title: r.name || species, luxRange: d.lux, lux: r.lux };
}
const allPlants = () => Object.keys(S.plants).map(plant).filter(Boolean);

function logToday(entry) {
  const t = today();
  (S.log[t] ||= []).push(entry);
}

// Called on «День подкормки»: media fed on the day (soil-like ones, succulent soil, a mount), unless the card says no.
const feedsOnDay = (p) => !p.noFeed && wayOf(p).feed === 'day';

const HIST_MAX = 60; // entries kept per plant: a few months of answers and care
// `extra` on a check answer: `was`, the state before it, and `iv` / `nc`, the interval and next check it set,
// so «×» in «История» can take it back (undoAnswer) and the list can show when the interval changed.
// Only the newest answer can be taken back, so a new one makes the one before it small again: no `was` or `nc`,
// and its interval in whole days, kept only where it changed. The state syncs to Telegram's cloud, which is small.
function hist(p, a, extra) {
  if (extra && extra.was) {
    const prev = p.hist.find((h) => h.was);
    if (prev) {
      delete prev.was; delete prev.nc;
      if (prev.iv !== undefined) {
        prev.iv = Math.round(prev.iv);
        const older = p.hist.slice(p.hist.indexOf(prev) + 1).find((h) => h.iv !== undefined);
        if (older && Math.round(older.iv) === prev.iv) delete prev.iv;
      }
    }
  }
  p.hist.unshift({ d: today(), a, ...extra });
  p.hist.length = Math.min(p.hist.length, HIST_MAX);
}
const checkState = (r) => ({ iv: r.interval, lw: r.lastWater, nc: r.nextCheck, wet: r.wet });
const answerSet = (r, was) => ({ was, iv: r.interval, nc: r.nextCheck });

// The same pick all day for a plant, a new one tomorrow.
function pickDaily(id, list) {
  let h = 0;
  for (const c of id + today()) h = (h * 31 + c.charCodeAt(0)) | 0;
  return list[Math.abs(h) % list.length];
}
function quipOf(p) {
  return pickDaily(p.id, p.quips && p.quips.length ? p.quips : GENERIC_QUIPS);
}
const VENT_QUIPS = ['Душновато под крышкой. Приоткройте, дайте подышать.', 'Немного свежего воздуха, и мне сразу легче.', 'Приоткройте теплицу, хочу подышать.'];

function lightStatus(p) {
  if (!p.lux) return null;
  if (p.lux < p.luxRange[0]) return 'low';
  if (p.lux > p.luxRange[1] * 1.25) return 'high';
  return 'ok';
}

// Light status words, the same in the plant card, the cards grid and the Light tab.
const LIGHT_WORDS = { low: 'темновато', high: 'ярковато', ok: 'отлично' };
// Face and word per state, in the order of the plant card's tags and the filter chips (water, then light, then fine).
// Each has its own color: check orange, watered blue, too dark plum, too bright sun, fine green.
const STATES = { need: ['frown', 'суховато'], watered: ['laugh', 'напоено'], dim: ['meh', LIGHT_WORDS.low], hot: ['annoyed', LIGHT_WORDS.high], fine: ['smile', 'хорошо'] };
// Every state a plant is in now: watering (need / watered) plus light (dim / hot); «fine» when none.
// A plant nobody has answered about yet isn't called dry on its first check day: we don't know yet.
function states(p) {
  const t = today(), out = [];
  const known = checksOf(p).length || p.lastWater || p.nextCheck < t;
  if (p.lastWater === t && !wayOf(p).fixed) out.push('watered');
  else if (p.nextCheck <= t && known && !wayOf(p).noChecks) out.push('need');
  const ls = lightStatus(p);
  if (ls === 'low') out.push('dim');
  if (ls === 'high') out.push('hot');
  return out.length ? out : ['fine'];
}
// The one state for the face on the pot: a due check first, then wrong light, then the rest.
function mood(p, st = states(p)) {
  const k = st.includes('need') ? 'need' : st.find((x) => x === 'dim' || x === 'hot') || st[0];
  return [...STATES[k], k];
}
// The word for a state on one plant: a reservoir is «пустовато», a plant in water «мутновато».
const stateWord = (k, p) => (k === 'need' && wayOf(p).need) || STATES[k][1];

// The first «20–25 °C» in the card's conditions, plus its floor: «не ниже 16 °C» if given, else the range's low end.
// A cool winter the card asks for («зимой 10–15 °C») lowers both from December to February, or, for a card with a
// rest (`rest`, the flytrap's «Зимой покой… 4–10 °C»), while the plant rests: it isn't called cold then.
function tempRange(p) {
  const cond = p.cond || '';
  const m = /(\d+)\s*–\s*(\d+)\s*°C/.exec(cond);
  if (!m) return null;
  const floor = /не ниже\s*(\d+)\s*°C/i.exec(cond);
  const r = [Number(m[1]), Number(m[2]), floor ? Number(floor[1]) : Number(m[1])];
  const w = /зимой[^.]*?(\d+)\s*–\s*(\d+)\s*°C/i.exec(cond);
  if (w && (p.rest ? resting(p) : [11, 0, 1].includes(new Date().getMonth()))) {
    r[0] = Math.min(r[0], Number(w[1]));
    r[2] = Math.min(r[2], Number(w[1]));
  }
  return r;
}

const spotIdx = (s) => { const i = S.spots.indexOf(s); return i === -1 ? (s ? S.spots.length : 99) : i; };
const bySpot = (a, b) => spotIdx(a.spot) - spotIdx(b.spot) || a.title.localeCompare(b.title, 'ru');

/* ---------- Tasks ---------- */
// Answers to a check in the day log (and plant history): watering, still moist; a system works, was fixed.
const CHECK_ANSWERS = ['water', 'wet', 'ok', 'fix'];
function priority(p) {
  const overdue = diff(p.nextCheck, today());
  const thirsty = wayOf(p).first || p.interval <= 3 ? 0.3 : 0;
  return overdue / Math.max(1, p.interval) + thirsty;
}

function dueChecks() {
  const t = today();
  return allPlants().filter((p) => p.nextCheck <= t && !wayOf(p).noChecks).sort((a, b) => priority(b) - priority(a));
}

function ventDue() {
  return allPlants().filter((p) => p.greenhouse && p.ventLast !== today());
}
// New plants to look over for pests: on the day they're marked, then once a week while in quarantine.
function inspectDue() {
  return allPlants().filter((p) => isNew(p) && (!p.inspected || diff(p.inspected, today()) >= 7));
}

const BACKUP_EVERY = 30; // days between the backup task's calls
function bonusTasks() {
  const t = today();
  const out = [];
  const snoozed = (k) => S.snooze[k] && S.snooze[k] > t;
  const cares = {}, month = new Date().getMonth() + 1;
  // Reminders the person turned on: one comes first (they asked for it), the rest after the other tasks.
  const own = [];
  allPlants().forEach((p) => {
    Object.keys(p.remind || {}).forEach((kind) => {
      const R = REMINDERS[kind], x = remindOf(p, kind), k = `${kind}:${p.id}`;
      if (!x || !x.months.includes(month) || snoozed(k) || !remindFits(p, kind)) return;
      if (kind === 'prune' && settling(p)) return; // a new plant has enough to get over
      // Cutting is when sap gets on skin: plants with irritating sap get the card's gloves warning.
      const gloves = p.toxic && R.gloves ? ` Сок раздражает кожу${p.toxic === 'skin' ? '' : ' и слизистые'}, работайте в перчатках.` : '';
      if (!S.bonus[k] || diff(S.bonus[k], t) >= x.every) own.push({ key: k, p, title: `${R.task}: ${p.title}`, task: R.task, done: R.btn.replace(' сегодня', ''), hint: [remindCard(p, kind).tip, R.hint].filter(Boolean).join(' ') + gloves });
    });
    const dk = 'dust:' + p.id;
    if (p.big && S.bonus[dk] && diff(S.bonus[dk], t) >= 21 && !snoozed(dk)) {
      out.push({ key: dk, p, title: `Протрите листья: ${p.title}`, task: 'Протрите листья', done: 'Протёрто', hint: 'Мягкой влажной салфеткой, сверху и снизу. Блестящие листья лучше «едят» свет.' });
    }
    const rk = 'rotate:' + p.id;
    // `rotate`: true is every 14 days, a number its own interval (the pilea's tip says weekly).
    if (p.rotate && S.bonus[rk] && diff(S.bonus[rk], t) >= (p.rotate === true ? 14 : p.rotate) && !snoozed(rk)) {
      out.push({ key: rk, p, title: `Поверните на четверть оборота: ${p.title}`, task: 'Поверните на четверть оборота', done: 'Повёрнуто', hint: 'Чтобы росла ровно, а не тянулась в одну сторону. Постепенно, без резких разворотов.' });
    }
    const care = wayOf(p).care, ck = care && `${care.kind}:${p.id}`;
    if (care && S.bonus[ck] && diff(S.bonus[ck], t) >= care.every && !snoozed(ck)) (cares[care.kind] ||= { care, ps: [] }).ps.push(p);
  });
  // One task per kind of care: all the aquarium's plants at once, not a card each.
  Object.values(cares).forEach(({ care, ps }) => {
    const key = `${care.kind}:${ps.map((p) => p.id).join(',')}`;
    out.push(ps.length === 1 ? { key, p: ps[0], title: `${care.task}: ${ps[0].title}`, task: care.task, done: care.done, hint: care.hint }
      : { key, icon: 'droplets', title: care.task, sub: plantsN(ps.length), task: care.task, done: care.done, who: ps.map((p) => p.title), hint: care.hint });
  });
  // «День подкормки»: the plants due by their own schedule (feedDue), each ticked off on its own.
  const fed = allPlants().filter((p) => feedDue(p) && !snoozed('feed:' + p.id));
  if (fed.length) {
    // A card's own word on the dose (orchids: half a dose of orchid fertilizer), once per word.
    const notes = [...new Set(fed.map((p) => p.feedNote).filter(Boolean))].join(' ');
    out.push({ key: `feed:${fed.map((p) => p.id).join(',')}`, icon: 'utensils', title: 'День подкормки', sub: plantsN(fed.length), pick: fed, pickLegend: 'Кого подкормили', done: 'Подкормлено',
      task: 'Подкормите по инструкции к удобрению, в мокрый грунт',
      hint: `${notes ? notes + ' ' : ''}${winterNow() ? 'Зимой под лампой: не чаще раза в месяц и слабее, чем летом. ' : ''}Недавно пересаженных и больных не кормите. От солей удобрения помогает «Банный день»: «Настройки» приложения.` });
  }
  // A month after the last backup, or after the oldest answer still in the plants' history (so not before
  // there's something to save). It goes first: plant tasks that wait every day would otherwise keep it out.
  const first = [], since = S.backupAt || allPlants().flatMap((p) => (p.hist || []).map((h) => h.d)).sort()[0];
  if (since && diff(since, t) >= BACKUP_EVERY && !snoozed('backup')) {
    first.push({ key: 'backup', icon: 'save', title: 'Резервная копия', task: 'Сохраните ваши растения и фото в файл', backup: true,
      hint: MINI_APP ? 'Облако Телеграма хранит только уменьшенные фото, а в файле они целиком.' : 'Сейчас всё хранится только на этом устройстве, а файл можно держать в облаке или в Телеграме.' });
  }
  // Once, after answers on 5 different days: someone who keeps coming back has something to tell.
  const days = new Set(allPlants().flatMap((p) => (p.hist || []).map((h) => h.d))).size;
  if (!S.bonus.feedback && days >= 5) {
    out.push({ key: 'feedback', icon: 'smile', title: 'Как вам Жунгли?', task: 'Расскажите, что нравится и что мешает',
      hint: 'Пара слов Зареме в Телеграм @zmoki. Она читает всё и часто обновляет приложение.', contact: true });
  }
  return [...first, ...own.slice(0, 1), ...out, ...own.slice(1)].slice(0, 2);
}
// «Банный день» (S.settings.bath: days between a plant's rinses, or none). Rinsing a whole collection on one day
// would flush pots that are still wet, so a bath day offers only plants due a rinse whose soil is dry today
// (their soil check is due); the rest wait for a later bath day. At most BATH_MAX plants a time, the longest
// unrinsed first, so a big collection isn't one exhausting day. Offered at most once a week (S.bonus.bath).
const BATH_MAX = 5;
const BATH_EVERY = [[60, '2 месяца'], [120, '4 месяца'], [180, 'Полгода']];
const bathEvery = () => (S.settings && S.settings.bath > 0 ? S.settings.bath : 0);
function bathPlan() {
  const every = bathEvery(), t = today();
  if (!every) return null;
  const last = (p) => S.bonus['rinse:' + p.id];
  const due = allPlants().filter((p) => rinseFits(p) && !p.noBath && !resting(p) && !settling(p) && (!last(p) || diff(last(p), t) >= every));
  // Dry today: a soil check (from above or below) that's due.
  const ready = due.filter((p) => p.nextCheck <= t && soilCheck(p.watering) && !wayOf(p).noChecks);
  // Never rinsed first, then the oldest rinse, then the longest dry.
  const offer = [...ready].sort((a, b) => (last(a) || '').localeCompare(last(b) || '') || a.nextCheck.localeCompare(b.nextCheck)).slice(0, BATH_MAX);
  const rested = S.bonus.bath && diff(S.bonus.bath, t) < 7, snoozed = S.snooze.bath && S.snooze.bath > t;
  return { due, ready, offer, shown: ready.length > 0 && !rested && !snoozed };
}
// Feeding per plant (`fed`: the last date, `feedEvery`: days, 0 = not fed, `lamp`: fed in winter under a grow light).
// Sources (the content repo's feeding facts): fed while growing, March to September; in winter without a lamp the
// plant barely grows, so no reminders; under a lamp once a month (or rarer, if picked) and weaker. A feeding can be
// noted any day. «3 месяца» is for slow growers that need little (zamioculcas: 1–2 times a season, ZAM-SOIL-29).
const FEED_EVERY = [[14, '2 недели'], [30, 'Месяц'], [90, '3 месяца'], [0, 'Не кормлю']];
const FEED_WORDS = { 14: 'раз в 2 недели', 30: 'раз в месяц', 90: 'раз в 3 месяца' };
// The plant's own pick, else the card's, else its medium's (succulent soil and a mount: monthly), else 2 weeks.
const feedEvery = (p) => (Number.isFinite(p.feedEvery) ? p.feedEvery : wayOf(p).feedEvery || 14);
const winterNow = () => { const m = new Date().getMonth() + 1; return m < 3 || m > 9; };
function feedDue(p) {
  if (!feedsOnDay(p) || repotted(p) || settling(p) || resting(p) || !feedEvery(p)) return false;
  if (winterNow() && !p.lamp) return false;
  const every = winterNow() ? Math.max(feedEvery(p), 30) : feedEvery(p);
  return !p.fed || diff(p.fed, today()) >= every;
}
function feedDone(id) {
  const r = S.plants[id];
  if (!r) return;
  r.fed = today();
  delete S.snooze['feed:' + id];
  hist(r, 'feed');
}
// A bonus task done: today's date for each key it stands for; a reminder also goes to the plant's history.
function bonusDone(key) {
  bonusKeys(key).forEach((k) => { const [kind, id] = k.split(':'); if (kind === 'feed') feedDone(id); else if (REMINDERS[kind]) remindDone(id, kind); else S.bonus[k] = today(); });
}
// A reminder done (from «Сегодня» or the plant card): the date for the next one, and a line in the history.
function remindDone(id, kind) {
  const r = S.plants[id];
  if (!r || !REMINDERS[kind]) return;
  S.bonus[`${kind}:${id}`] = today();
  delete S.snooze[`${kind}:${id}`];
  hist(r, kind);
}

// A bonus task's key → the dates it stands for: «roots:a,b» is «roots:a» and «roots:b».
const bonusKeys = (key) => { const [kind, ids] = key.split(':'); return ids ? ids.split(',').map((id) => `${kind}:${id}`) : [key]; };

/* ---------- Actions ---------- */
function snapshot() {
  const copy = JSON.stringify(S);
  return () => { S = JSON.parse(copy); save(); render(); };
}

function actWater(id, silent) {
  const r = S.plants[id], d = def(id), t = today();
  if (wayOf(plant(id)).fixed) { actSystem(id, false, silent); return; }
  const was = checkState(r), top = flushFromAbove(plant(id));
  if (r.lastWater && r.lastWater !== t) {
    const measured = diff(r.lastWater, t);
    // After "still wet" answers, the real interval is about the measured one.
    // If it was already dry, it dried out earlier, so the interval doesn't grow.
    const iv = r.wet > 0 ? (r.interval + measured) / 2 : Math.min(r.interval, (r.interval + measured) / 2) * 0.95;
    // Grown another way than the card says (a wick reservoir, water…), the card's interval doesn't apply: wider bounds.
    const way = wayOf({ type: mediumIn(r, d), watering: wateringIn(r, d) });
    r.interval = isCardWay(r, d) ? clamp(iv, ...cardBounds(d, way)) : clamp(iv, way.min || 1, way.max || 45);
  }
  r.lastWater = t;
  r.wet = 0;
  r.nextCheck = addDays(t, Math.max(1, Math.round(r.interval)));
  hist(r, 'water', { ...answerSet(r, was), ...(top ? { top: 1 } : {}) });
  if (!silent) logToday({ id, a: 'water' });
}

// A check of a system that waters by itself: «Работает» waits the whole interval, «Поправлено» looks again
// soon to see the fix holds. The interval stays the person's pick. lastWater holds the last check.
function actSystem(id, fixed, silent) {
  const r = S.plants[id], t = today(), g = wayOf(plant(id)), was = checkState(r);
  r.lastWater = t;
  r.wet = 0;
  r.nextCheck = addDays(t, fixed ? g.recheck(r.interval) : Math.max(1, Math.round(r.interval)));
  hist(r, fixed ? 'fix' : 'ok', answerSet(r, was));
  if (!silent) logToday({ id, a: fixed ? 'fix' : 'ok' });
}

function actWet(id) {
  if (wayOf(plant(id)).fixed) { actSystem(id, true); return; }
  const r = S.plants[id], was = checkState(r);
  r.wet += 1;
  r.nextCheck = addDays(today(), Math.max(1, Math.round(r.interval * 0.25)));
  hist(r, 'wet', answerSet(r, was));
  logToday({ id, a: 'wet' });
}

// Takes back a plant's newest check answer («×» in «История»). With the state saved in the entry, the interval and the
// next check go back unless something else changed them since (an interval chip, rest); an older entry only loses
// its record, and the last watering falls back to the one before. Its line in that day's log goes too.
function undoAnswer(id) {
  const r = S.plants[id], i = (r.hist || []).findIndex((h) => CHECK_ANSWERS.includes(h.a));
  if (i < 0) return null;
  const [h] = r.hist.splice(i, 1);
  if (h.was) {
    if (r.interval === h.iv) r.interval = h.was.iv;
    if (r.nextCheck === h.nc) r.nextCheck = h.was.nc;
    r.lastWater = h.was.lw ?? null;
    r.wet = h.was.wet ?? 0;
  } else if (h.a === 'wet') r.wet = Math.max(0, (r.wet || 0) - 1);
  else r.lastWater = r.hist.find((x) => CHECK_ANSWERS.includes(x.a) && x.a !== 'wet')?.d || null;
  const log = S.log[h.d], j = log ? log.findIndex((e) => e.id === id && e.a === h.a) : -1;
  if (j >= 0) log.splice(j, 1);
  return h;
}

function actLater(id) {
  S.plants[id].nextCheck = addDays(today(), 1);
  logToday({ id, a: 'later' });
}

// What «Сегодня» shows: checks within the daily limit, greenhouses to vent, progress.
function todayPlan() {
  const log = S.log[today()] || [];
  const doneChecks = log.filter((e) => CHECK_ANSWERS.includes(e.a)).length;
  const due = dueChecks();
  const room = showAll ? due.length : Math.max(0, S.settings.limit - doneChecks);
  const shown = due.slice(0, room).sort(bySpot);
  const vents = ventDue(), inspects = inspectDue();
  const pending = shown.length + vents.length + inspects.length;
  const doneMain = log.filter((e) => e.a !== 'later' && !String(e.a).startsWith('bonus')).length;
  return { log, shown, vents, inspects, pending, doneMain, waiting: due.length - shown.length, total: pending + doneMain };
}
const pendingCount = () => todayPlan().pending;

/* ---------- Photos (IndexedDB) ---------- */
// Photos are JPEG data URLs made by resize(); anything else (e.g. from a crafted backup) is dropped.
const isPhoto = (u) => typeof u === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(u);
// Pages show photos by short blob: links, made once per photo: putting ~100 KB data URLs into the HTML
// made every render of a photo-heavy list parse megabytes of text and decode each image again.
const photoUrls = {}; // id → { src (the data URL), url }
let oldPhotoUrls = []; // links of changed or removed photos, revoked once render() has redrawn the page
function photoOf(id) {
  const src = PHOTOS[id], c = photoUrls[id];
  if (c && c.src === src) { c.src = src; return c.url; } // same photo read again: keep one copy of its text
  if (c) { oldPhotoUrls.push(c.url); delete photoUrls[id]; }
  if (!isPhoto(src)) return null;
  try {
    const comma = src.indexOf(','), bin = atob(src.slice(comma + 1)), bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    photoUrls[id] = { src, url: URL.createObjectURL(new Blob([bytes], { type: src.slice(5, src.indexOf(';')) })) };
    return photoUrls[id].url;
  } catch (e) { return src; }
}
// Called by render() after it replaced the page: images there use the current links.
// The plant card redraws its own picture when a photo changes (heroPhotoChanged).
function revokeOldPhotos() {
  oldPhotoUrls.forEach((u) => URL.revokeObjectURL(u));
  oldPhotoUrls = [];
}
// After PHOTOS is filled or replaced: retires the links of photos that are gone, and makes the missing
// ones one per task, so the first tap that shows them doesn't wait and no single task gets long.
// The next render() makes the ones it shows right away.
let prepTimer = 0;
function preparePhotos() {
  Object.keys(photoUrls).forEach((id) => { if (!PHOTOS[id]) photoOf(id); });
  const ids = Object.keys(PHOTOS);
  clearTimeout(prepTimer);
  const next = () => { if (ids.length) { photoOf(ids.shift()); prepTimer = setTimeout(next, 0); } };
  prepTimer = setTimeout(next, 0);
}
// Forgets a plant's photo on this device (memory and IndexedDB).
function dropPhoto(id) {
  delete PHOTOS[id];
  photoOf(id); // retires its blob: link
  idbReq((st) => st.delete(id), 'readwrite').catch(() => {});
}
const dbp = new Promise((res, rej) => {
  if (!('indexedDB' in window)) return rej(new Error('no idb'));
  const r = indexedDB.open('zhungli', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('photos');
  r.onsuccess = () => res(r.result);
  r.onerror = () => rej(r.error);
});
function idbReq(fn, mode = 'readonly') {
  return dbp.then((d) => new Promise((res, rej) => {
    const req = fn(d.transaction('photos', mode).objectStore('photos'));
    req.onsuccess = () => res(req.result);
    req.onerror = () => rej(req.error);
  }));
}
// photosRead: the first reading is over, with photos or without.
let photosRead = false, photosIn = Promise.resolve();
function loadPhotos() { return (photosIn = readPhotos().then(() => { photosRead = true; render(); })); }
// Reads all photos from IndexedDB and swaps them in at once, so a render in between still has every photo.
// Photos changed here while it reads (photo picker, Telegram sync) are newer than what it read and stay;
// the rest follows IndexedDB, so photos another window removed go too.
async function readPhotos() {
  try {
    const before = { ...PHOTOS };
    const [keys, vals] = await Promise.all([idbReq((s) => s.getAllKeys()), idbReq((s) => s.getAll())]);
    const fresh = {};
    keys.forEach((k, i) => { if (isPhoto(vals[i])) fresh[k] = vals[i]; });
    Object.keys({ ...before, ...PHOTOS }).forEach((id) => {
      if (PHOTOS[id] === before[id]) return;
      if (PHOTOS[id]) fresh[id] = PHOTOS[id]; else delete fresh[id];
    });
    PHOTOS = fresh;
    preparePhotos();
  } catch (e) { /* works without photos too */ }
}
// A backup made right after launch waits for the photos, but not forever: IndexedDB can hang.
const photosForBackup = () => (photosRead ? null : Promise.race([photosIn, new Promise((res) => setTimeout(res, 4000))]));

// What a backup file holds, as two short marks (S.backupOf): plants with everything about them, and photos.
// While they match, the file made today still has everything.
function backupMarks() {
  const mark = (text) => {
    let h = 0x811c9dc5;
    for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619) >>> 0;
    return h;
  };
  return {
    data: mark(JSON.stringify([S.plants, S.custom, S.rooms, S.spots, S.bonus, S.snooze, S.log])),
    photos: mark(Object.keys(PHOTOS).sort().map((id) => id + PHOTOS[id].length + PHOTOS[id].slice(-24)).join()),
  };
}
function backupFresh() {
  if (S.backupAt !== today() || !S.backupOf) return false;
  const now = backupMarks();
  return S.backupOf.data === now.data && (!photosRead || S.backupOf.photos === now.photos);
}
