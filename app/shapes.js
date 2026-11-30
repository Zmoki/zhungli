/*! Жунгли · https://zhungli.zmoki.xyz/ · Copyright (c) 2026 Zarema Khalilova. All rights reserved. No copying, hosting or reuse without permission. See LICENSE. */
// Plant silhouettes shown when a plant has no photo. Colors come from CSS tokens (.lf, .pot…).
const POT_SVG = '<path class="pot" d="M18.5 44h27l-2.6 14.2a2.6 2.6 0 0 1-2.6 2.1H23.7a2.6 2.6 0 0 1-2.6-2.1z"/><rect class="pot2" x="16" y="40.5" width="32" height="6" rx="3"/><ellipse class="shine" cx="22" cy="49" rx="1.2" ry="2.6"/>';
const SHAPES = {
  leafy: `<path class="st" d="M32 44C31 34 27 26 21 19M32 44c1-11 5-19 12-26M32 44V22"/>
    <path class="lf2" d="M21 20C11 18 6 9 10 3c8 1 14 7 13 15z"/><path class="lf" d="M44 19c9-3 14-11 11-17-8 0-14 6-13 14z"/>
    <path class="lf" d="M32 24c-8-4-10-13-5-19 3 2 5 4 5 4s2-2 5-4c5 6 3 15-5 19z"/>${POT_SVG}`,
  trailing: `<path class="st" d="M24 42c-6 2-10 7-11 16M40 42c6 2 9 6 10 13M32 42c0-8 2-14 6-18"/>
    <ellipse class="lf" cx="14" cy="49" rx="4.5" ry="3.2" transform="rotate(-50 14 49)"/><ellipse class="lf2" cx="12" cy="58" rx="4.5" ry="3.2" transform="rotate(40 12 58)"/>
    <ellipse class="lf" cx="50" cy="48" rx="4.5" ry="3.2" transform="rotate(50 50 48)"/><ellipse class="lf2" cx="51" cy="57" rx="4.5" ry="3.2" transform="rotate(-40 51 57)"/>
    <ellipse class="lf" cx="38" cy="25" rx="7" ry="5" transform="rotate(-35 38 25)"/><ellipse class="lf2" cx="27" cy="31" rx="7" ry="5" transform="rotate(35 27 31)"/>
    <ellipse class="lf3" cx="34" cy="37" rx="6" ry="4"/>${POT_SVG}`,
  succulent: `<path class="lf2" d="M32 41c-10 0-18-4-21-10 7-1 14 2 19 7zM32 41c10 0 18-4 21-10-7-1-14 2-19 7z"/>
    <path class="lf" d="M32 41c-7-3-12-10-12-18 6 3 10 9 12 15zM32 41c7-3 12-10 12-18-6 3-10 9-12 15z"/>
    <path class="lf3" d="M32 41c-4-5-5-12-2-19 1-1 3-1 4 0 3 7 2 14-2 19z"/>${POT_SVG}`,
  cactus: `<path class="lf" d="M27 41V14a5 5 0 0 1 10 0v27z"/><path class="lf2" d="M27 30h-5a4 4 0 0 1-4-4v-8a3 3 0 0 1 6 0v6h3zM37 25h4v-7a3 3 0 0 1 6 0v8a4 4 0 0 1-4 4h-6z"/>
    <circle class="bl" cx="32" cy="9" r="3"/>${POT_SVG}`,
  orchid: `<path class="lf" d="M32 41c-9 1-17-2-20-7 7-2 14 0 18 5zM32 41c9 1 17-2 20-7-7-2-14 0-18 5z"/>
    <path class="st" d="M33 40c0-14 3-26 14-32"/><circle class="bl" cx="40" cy="15" r="5"/><circle class="bl" cx="47" cy="9" r="4.2"/><circle class="bl" cx="35" cy="24" r="4.6"/>
    <circle class="lf3" cx="40" cy="15" r="1.6"/><circle class="lf3" cx="35" cy="24" r="1.4"/>${POT_SVG}`,
  palm: `<path class="st" d="M32 42V20M32 42C28 30 22 22 12 18M32 42c4-12 10-20 20-24"/>
    <path class="lf" d="M32 22c-2-8 0-15 4-20 3 7 1 14-4 20zM14 19c-7-4-10-10-9-15 6 1 10 6 9 15z"/><path class="lf2" d="M50 18c7-4 10-10 9-15-6 1-10 6-9 15zM22 26c-9 0-15-4-17-8 7-2 13 1 17 8zM42 26c9 0 15-4 17-8-7-2-13 1-17 8z"/>${POT_SVG}`,
  flowering: `<ellipse class="lf2" cx="20" cy="37" rx="9" ry="5" transform="rotate(-20 20 37)"/><ellipse class="lf2" cx="44" cy="37" rx="9" ry="5" transform="rotate(20 44 37)"/>
    <ellipse class="lf" cx="32" cy="33" rx="10" ry="7"/><circle class="bl" cx="24" cy="24" r="5"/><circle class="bl" cx="38" cy="21" r="5.5"/><circle class="bl" cx="31" cy="14" r="4.5"/>
    <circle class="ye" cx="24" cy="24" r="1.6"/><circle class="ye" cx="38" cy="21" r="1.8"/><circle class="ye" cx="31" cy="14" r="1.5"/>${POT_SVG}`,
  herbs: `<path class="st" d="M24 42c0-8-2-14-6-19M32 42V18M40 42c0-8 2-14 6-19"/>
    <ellipse class="lf" cx="18" cy="22" rx="5" ry="6.5" transform="rotate(-25 18 22)"/><ellipse class="lf2" cx="32" cy="14" rx="5" ry="7"/><ellipse class="lf" cx="46" cy="22" rx="5" ry="6.5" transform="rotate(25 46 22)"/>
    <ellipse class="lf3" cx="25" cy="31" rx="4.5" ry="5.5" transform="rotate(-35 25 31)"/><ellipse class="lf3" cx="39" cy="31" rx="4.5" ry="5.5" transform="rotate(35 39 31)"/>${POT_SVG}`,
  // Alocasia: arrow-shaped leaves on long stems
  arrow: `<path class="st" d="M32 44C30 34 24 26 18 21M32 44V16M32 44c2-10 8-18 14-23"/>
    <path class="lf2" transform="translate(17 17) rotate(-32) scale(1.15)" d="M0-12c7 6 8 16 6 21L0 5l-6 4c-2-5-1-15 6-21z"/>
    <path class="lf" transform="translate(32 11) scale(1.25)" d="M0-12c7 6 8 16 6 21L0 5l-6 4c-2-5-1-15 6-21z"/>
    <path class="lf2" transform="translate(47 17) rotate(32) scale(1.15)" d="M0-12c7 6 8 16 6 21L0 5l-6 4c-2-5-1-15 6-21z"/>
    <path class="vein" d="M32 1v16M17 7l2 13M47 7l-2 13"/>${POT_SVG}`,
  // Monstera: big split leaves
  split: `<path class="st" d="M30 44c-1-8-3-12-6-15M34 44c2-6 5-9 9-11"/>
    <path class="lf" d="M24 4c11 0 18 8 17 17-1 8-8 12-15 12-9 0-16-6-16-15C10 10 16 4 24 4z"/>
    <path class="lf2" d="M45 22c7 0 11 5 10 11-1 5-5 8-10 8-6 0-10-4-10-10 0-5 4-9 10-9z"/>
    <path class="cut" d="M12 14l7 3M11 22l8 0M15 29l6-4M37 10l-6 5M40 19l-7 1M43 26l4 2M54 29l-5 1M51 37l-4-3"/>${POT_SVG}`,
  // Philodendron: heart-shaped leaves hanging from the stems
  heart: `<path class="st" d="M32 44C29 34 24 26 20 21M32 44V14M32 44c3-10 8-17 12-22"/>
    <path class="lf2" transform="translate(19 24) rotate(18) scale(1.25)" d="M0 10C-9 4-11-6-5-9c3-1 5 1 5 3 0-2 2-4 5-3 6 3 4 13-5 19z"/>
    <path class="lf" transform="translate(32 18) scale(1.35)" d="M0 10C-9 4-11-6-5-9c3-1 5 1 5 3 0-2 2-4 5-3 6 3 4 13-5 19z"/>
    <path class="lf2" transform="translate(45 25) rotate(-18) scale(1.25)" d="M0 10C-9 4-11-6-5-9c3-1 5 1 5 3 0-2 2-4 5-3 6 3 4 13-5 19z"/>
    <path class="vein" d="M32 11v17"/>${POT_SVG}`,
  // Aglaonema, dieffenbachia, peace lily: upright variegated leaves
  upright: `<g><ellipse class="lf2" cx="32" cy="22" rx="5" ry="13" transform="rotate(-42 32 44)"/><ellipse class="lf" cx="32" cy="20" rx="5.5" ry="14" transform="rotate(-20 32 44)"/>
    <ellipse class="lf2" cx="32" cy="22" rx="5" ry="13" transform="rotate(42 32 44)"/><ellipse class="lf" cx="32" cy="20" rx="5.5" ry="14" transform="rotate(20 32 44)"/>
    <ellipse class="lf" cx="32" cy="17" rx="6" ry="15"/>
    <ellipse class="lf3" cx="32" cy="18" rx="2.2" ry="10"/><ellipse class="lf3" cx="32" cy="22" rx="2" ry="8" transform="rotate(-20 32 44)"/><ellipse class="lf3" cx="32" cy="22" rx="2" ry="8" transform="rotate(20 32 44)"/></g>${POT_SVG}`,
  // Ficus, radermachera: a small tree
  tree: `<path class="trunk" d="M30 44V28h4v16z"/><path class="st" d="M32 30l-6-5M32 27l6-5"/>
    <circle class="lf2" cx="22" cy="20" r="9"/><circle class="lf2" cx="43" cy="19" r="9"/><circle class="lf" cx="32" cy="12" r="10"/>
    <circle class="lf" cx="26" cy="25" r="7"/><circle class="lf" cx="39" cy="25" r="7"/><circle class="lf3" cx="29" cy="9" r="3"/><circle class="lf3" cx="41" cy="16" r="2.5"/>${POT_SVG}`,
  // Calathea, stromanthe, ctenanthe: oval patterned leaves
  prayer: `<ellipse class="lf2" cx="32" cy="22" rx="7" ry="13" transform="rotate(-38 32 44)"/><ellipse class="lf2" cx="32" cy="22" rx="7" ry="13" transform="rotate(38 32 44)"/>
    <ellipse class="lf" cx="32" cy="18" rx="8" ry="15"/>
    <path class="vein" d="M32 4v28M32 10l-5 3M32 10l5 3M32 17l-6 3M32 17l6 3M32 24l-5 3M32 24l5 3"/>
    <path class="vein" transform="rotate(-38 32 44)" d="M32 11v22"/><path class="vein" transform="rotate(38 32 44)" d="M32 11v22"/>${POT_SVG}`,
  // Coleus: colorful leaves
  coleus: `<path class="st" d="M32 44V20M32 34l-9-6M32 30l9-7"/>
    <ellipse class="co" cx="20" cy="26" rx="8" ry="6" transform="rotate(-25 20 26)"/><ellipse class="co" cx="44" cy="23" rx="8" ry="6" transform="rotate(25 44 23)"/>
    <ellipse class="co" cx="24" cy="13" rx="6.5" ry="8.5" transform="rotate(-20 24 13)"/><ellipse class="co" cx="40" cy="11" rx="6.5" ry="8.5" transform="rotate(20 40 11)"/>
    <ellipse class="co" cx="32" cy="7" rx="5" ry="6.5"/>${POT_SVG}`,
  // Venus flytrap: open two-lobed traps, red inside
  flytrap: `<path class="st" d="M32 44c-3-7-8-12-14-15M32 44c3-7 8-12 14-15M32 44V22"/>
    <g transform="translate(17 27) rotate(-35)"><path class="lf" d="M-8-1a8 6 0 0 1 16 0z"/><path class="trap" d="M-6-1a6 4 0 0 1 12 0z"/><path class="lf" d="M-8 2a8 6 0 0 0 16 0z"/><path class="trap" d="M-6 2a6 4 0 0 0 12 0z"/></g><g transform="translate(47 27) rotate(35)"><path class="lf" d="M-8-1a8 6 0 0 1 16 0z"/><path class="trap" d="M-6-1a6 4 0 0 1 12 0z"/><path class="lf" d="M-8 2a8 6 0 0 0 16 0z"/><path class="trap" d="M-6 2a6 4 0 0 0 12 0z"/></g><g transform="translate(32 16) rotate(0)"><path class="lf" d="M-8-1a8 6 0 0 1 16 0z"/><path class="trap" d="M-6-1a6 4 0 0 1 12 0z"/><path class="lf" d="M-8 2a8 6 0 0 0 16 0z"/><path class="trap" d="M-6 2a6 4 0 0 0 12 0z"/></g>${POT_SVG}`,
  // Sundew: spoon leaves on stalks, red with drops of dew
  sundew: `<path class="st" d="M32 44c-4-6-9-10-16-12M32 44c4-6 9-10 16-12M32 44c-1-8-4-15-8-21M32 44c1-8 4-15 8-21"/>
    <ellipse class="trap" cx="14" cy="31" rx="5" ry="3.4" transform="rotate(-20 14 31)"/><ellipse class="trap" cx="50" cy="31" rx="5" ry="3.4" transform="rotate(20 50 31)"/>
    <ellipse class="trap" cx="23" cy="20" rx="3.4" ry="5" transform="rotate(-25 23 20)"/><ellipse class="trap" cx="41" cy="20" rx="3.4" ry="5" transform="rotate(25 41 20)"/>
    <circle class="gl" cx="12" cy="28" r="1.3"/><circle class="gl" cx="17" cy="29" r="1.3"/><circle class="gl" cx="52" cy="28" r="1.3"/><circle class="gl" cx="47" cy="29" r="1.3"/>
    <circle class="gl" cx="21" cy="16" r="1.3"/><circle class="gl" cx="25" cy="17" r="1.3"/><circle class="gl" cx="43" cy="16" r="1.3"/><circle class="gl" cx="39" cy="17" r="1.3"/>${POT_SVG}`,
  // Nepenthes: leaves with tendrils ending in hanging pitchers
  pitcher: `<path class="st" d="M32 44V28M14 32c-3 3-4 6-3 10M50 32c3 3 4 6 3 10"/>
    <ellipse class="lf" cx="22" cy="29" rx="11" ry="4.2" transform="rotate(-18 22 29)"/><ellipse class="lf2" cx="42" cy="29" rx="11" ry="4.2" transform="rotate(18 42 29)"/>
    <ellipse class="lf" cx="32" cy="20" rx="4" ry="9"/>
    <path class="trap" d="M9 42c-2 5-1 11 3 13 4-2 5-8 3-13z"/><ellipse class="lf2" cx="12" cy="41" rx="4" ry="1.6"/>
    <path class="trap" d="M49 42c-2 5-1 11 3 13 4-2 5-8 3-13z"/><ellipse class="lf2" cx="52" cy="41" rx="4" ry="1.6"/>${POT_SVG}`,
  // Seeds: a sprout with two seed leaves, the seed coat still on one
  sprout: `<path class="st" d="M32 42V28"/>
    <path class="lf" d="M32 29c-3-7-10-10-17-7 2 7 10 10 17 7z"/><path class="lf2" d="M32 29c3-7 10-10 17-7-2 7-10 10-17 7z"/>
    <path class="trunk" d="M45 20.5c1.5-2.5 4.5-3 6-1.5-.5 2.5-3.5 4-6 1.5z"/>${POT_SVG}`,
  cutting: `<path class="gl" d="M20 26h24v30a4 4 0 0 1-4 4H24a4 4 0 0 1-4-4z"/><path class="jar" d="M20 24v32a4 4 0 0 0 4 4h16a4 4 0 0 0 4-4V24"/>
    <path class="rt" d="M32 50c-2 3-4 5-7 6M32 50c1 3 3 5 6 6M32 50v7"/><path class="st" d="M32 50V14"/>
    <ellipse class="lf" cx="25" cy="16" rx="7" ry="4" transform="rotate(25 25 16)"/><ellipse class="lf2" cx="39" cy="10" rx="7" ry="4" transform="rotate(-25 39 10)"/>`,
};

// Every catalog card by id, so a new title can't change a saved plant's drawing; own plants are guessed from the
// name and what they grow in (shapeOf).
const SHAPE_BY_ID = {
  'g-easy': 'trailing', 'g-humid': 'prayer', 'g-succ': 'succulent', 'g-cactus': 'cactus', 'g-flower': 'flowering', 'g-orchid': 'orchid', 'g-herbs': 'herbs', 'g-seeds': 'sprout',
  'alocasia-regal-shields': 'arrow', 'alocasia-black-stem': 'arrow', 'alocasia-cucullata': 'arrow', 'alocasia-polly': 'arrow', 'alocasia-silver-dragon': 'arrow',
  'monstera-deliciosa': 'split', 'monstera-adansonii': 'trailing', 'philodendron-erubescens': 'heart', 'philodendron-birkin': 'heart', 'philodendron-green-congo': 'heart',
  'aglaonema-siam-aurora': 'upright', 'aglaonema-silver': 'upright', 'aglaonema-pink-star': 'upright', 'dieffenbachia-camille': 'upright', 'dieffenbachia-green-magic': 'upright', spathiphyllum: 'upright', 'zamioculcas-zamiifolia': 'upright',
  'stromanthe-triostar': 'prayer', ctenanthe: 'prayer', 'ficus-elastica': 'tree', 'ficus-genus': 'tree', 'radermachera-sinica': 'tree', anthurium: 'flowering', 'coleus-scutellarioides': 'coleus',
  'chamaedorea-elegans': 'palm', 'rhapis-excelsa': 'palm', 'strelitzia-nicolai': 'palm', musa: 'palm', phalaenopsis: 'orchid', cuttings: 'cutting',
  // Pinned to what the name picked, so renames keep the drawing.
  alocasia: 'arrow', aglaonema: 'upright', dieffenbachia: 'upright', 'epipremnum-aureum': 'trailing', 'scindapsus-pictus': 'trailing',
  hoya: 'trailing', 'hedera-helix': 'trailing', tradescantia: 'trailing', 'chlorophytum-comosum': 'trailing', peperomia: 'leafy',
  'pilea-peperomioides': 'leafy', 'aspidistra-elatior': 'upright', 'codiaeum-variegatum': 'tree', calathea: 'prayer', 'maranta-leuconeura': 'prayer', 'nephrolepis-exaltata': 'leafy',
  'fittonia-albivenis': 'prayer', 'ficus-benjamina': 'tree', 'ficus-lyrata': 'tree', 'ficus-microcarpa': 'tree', pachira: 'tree', 'dracaena-marginata': 'palm',
  'dracaena-fragrans': 'palm', 'yucca-gigantea': 'palm', 'heptapleurum-arboricola': 'tree', citrus: 'tree', 'aloe-vera': 'succulent',
  'crassula-ovata': 'succulent', haworthia: 'succulent', echeveria: 'succulent', pelargonium: 'flowering',
  'hibiscus-rosa-sinensis': 'flowering', begonia: 'flowering',
  // Where the name or growing medium would pick the wrong drawing.
  'syngonium-podophyllum': 'arrow', 'dracaena-trifasciata': 'upright', 'beaucarnea-recurvata': 'palm', 'dracaena-sanderiana': 'palm',
  schlumbergera: 'trailing', 'kalanchoe-blossfeldiana': 'flowering', 'streptocarpus-ionanthus': 'flowering',
  tillandsia: 'succulent', 'g-mount': 'orchid', 'g-terrarium': 'prayer', 'g-aquarium': 'trailing',
  dionaea: 'flytrap', drosera: 'sundew', nepenthes: 'pitcher',
};
function shapeOf(d) {
  if (!d) return 'leafy';
  // A plant in the collection has its own id; its catalog card is `def` (older plants: the id is the card).
  const card = d.def || d.id;
  if (SHAPE_BY_ID[card]) return SHAPE_BY_ID[card];
  const s = String(d.species || '').toLowerCase();
  // A plant moved into water or bark keeps its drawing: the card's medium decides (cardType on plants).
  const type = d.cardType || d.type;
  // Seed words first: «Семена роз» is a sowing, not a rose.
  if (/семен|семя|посев|всход|росток/.test(s)) return 'sprout';
  if (type === 'water' || /черен/.test(s)) return 'cutting';
  if (type === 'bark' || /орхид|фаленопс|дендроб|эпифит/.test(s)) return 'orchid';
  if (/кактус|опунц|маммил|эхинок/.test(s)) return 'cactus';
  if (type === 'dry' || /суккул|эхевер|хаворт|алоэ|толстян|каланхо|сансев|тилланд/.test(s)) return 'succulent';
  if (/пальм|стрелиц|драцен|юкк|банан|хамедор|рапис|бамбук/.test(s)) return 'palm';
  if (/алоказ|колоказ|ксантосом/.test(s)) return 'arrow';
  if (/монстер|ракафор/.test(s)) return 'split';
  if (/филодендр/.test(s)) return 'heart';
  if (/аглаонем|диффенбах|спатифил|замиокул|аспидистр/.test(s)) return 'upright';
  if (/фикус|радермах|дерев|лимон|цитрус|оливк|кофе|мирт|лавр|шеффлер|кротон/.test(s)) return 'tree';
  if (/калате|строман|ктенант|марант|фиттон|террариум/.test(s)) return 'prayer';
  if (/колеус/.test(s)) return 'coleus';
  if (/мухолов|дионе/.test(s)) return 'flytrap';
  if (/росянк|жирянк/.test(s)) return 'sundew';
  if (/непентес|саррацен/.test(s)) return 'pitcher';
  if (/потос|эпипремн|сциндапс|хойя|плющ|традеск|хлорофит|сингони|филодендрон скан|аквариум/.test(s)) return 'trailing';
  if (/фиалк|сенпол|бегони|гербер|цвет|роз|герань|пеларгон|антуриум|гибискус/.test(s)) return 'flowering';
  if (/базилик|мят|петруш|укроп|розмарин|тимьян|рассад|зелень/.test(s)) return 'herbs';
  return 'leafy';
}
// Each plant gets one of six pot/tile color pairs (style.css .v0–.v5). Keyed by the catalog entry
// (def), so a plant keeps the colors it had in the catalog; imported plants store theirs as tone.
function toneOf(d) {
  if (!d) return 0;
  if (Number.isInteger(d.tone)) return d.tone;
  let h = 0;
  for (const c of String(d.def || d.id || d.species || '')) h = (h * 31 + c.charCodeAt(0)) | 0;
  return Math.abs(h) % 6;
}
// Faces on the pot, one per mood (mood() in state.js): eyes, extra strokes, mouth.
const FACES = {
  fine: '<circle class="fe" cx="28" cy="50" r="1.5"/><circle class="fe" cx="36" cy="50" r="1.5"/><path class="fs" d="M29.4 53.2q2.6 2.4 5.2 0"/>',
  need: '<circle class="fe" cx="28" cy="50.4" r="1.5"/><circle class="fe" cx="36" cy="50.4" r="1.5"/><path class="fs" d="M25.6 48.3l3.2-1.1M38.4 48.3l-3.2-1.1M29.6 55q2.4-2.2 4.8 0"/>',
  watered: '<path class="fs" d="M26.2 50.6q1.8-2.4 3.6 0M34.2 50.6q1.8-2.4 3.6 0"/><path class="fe fs" d="M29.2 53h5.6q-.3 3-2.8 3t-2.8-3z"/>',
  dim: '<path class="fs" d="M26.2 50.4h3.6M34.2 50.4h3.6M30.6 54.2h2.8"/>',
  hot: '<path class="fs" d="M26.4 48.8l2.8 1.5-2.8 1.5M37.6 48.8l-2.8 1.5 2.8 1.5M29 54.6q.8-1.2 1.7 0t1.7 0 1.7 0"/>',
};
const CHEEKS = '<ellipse class="ck" cx="24.6" cy="53" rx="1.9" ry="1.1"/><ellipse class="ck" cx="39.4" cy="53" rx="1.9" ry="1.1"/>';
// A square viewBox around each drawing (with its face), so a small tile shows the whole plant in its middle: measured
// from the drawn shapes with getBBox in Chrome, 2 units of air around the larger side. Re-measure after editing a shape;
// a shape missing here falls back to the 64×64 viewBox.
const SHAPE_FIT = {
  leafy: '1.1 0 62.3 62.3',
  trailing: '4.5 13.1 54 54',
  succulent: '9 17.8 46 46',
  cactus: '2.9 4 58.3 58.3',
  orchid: '2.2 2.8 59.5 59.5',
  palm: '0.9 0 62.3 62.3',
  flowering: '4.6 7.5 54.8 54.8',
  herbs: '3.4 5 57.3 57.3',
  arrow: '-2.1 -6 68.3 68.3',
  split: '2.5 2 60.3 60.3',
  heart: '2.6 3.5 58.8 58.8',
  upright: '0.9 0 62.3 62.3',
  tree: '1.4 0 62.3 62.3',
  prayer: '1.4 1 61.3 61.3',
  coleus: '-0.3 -2.3 64.6 64.6',
  flytrap: '4.4 7 55.3 55.3',
  sundew: '6.1 11.2 51.8 51.8',
  pitcher: '5.4 9 53.3 53.3',
  sprout: '10 16.2 46.1 46.1',
  cutting: '1.3 1.4 61.4 61.4',
};
// m: mood class (fine, need, watered, dim, hot) to draw a face; none for tiny icons. fit: the square viewBox (SHAPE_FIT)
// for small tiles (the catalog rows' strip, the care card) instead of the 64×64 one the grid's tall tiles use.
const plantSvg = (d, m, fit = false) => {
  const shape = shapeOf(d);
  let face = m && FACES[m] ? CHEEKS + FACES[m] : '';
  if (face && shape === 'cutting') face = `<g transform="translate(0 -12)">${face}</g>`;
  return `<svg class="pl v${toneOf(d)}" viewBox="${(fit && SHAPE_FIT[shape]) || '0 0 64 64'}" aria-hidden="true">${SHAPES[shape]}${face}</svg>`;
};
