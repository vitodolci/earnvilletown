/* EarnVille Hall: your person. The same kid as EarnVille Town (same shapes and colors), with lots more to pick. */
(() => {
'use strict';
const W = window.HALL_NS ? (window.HallPerson = window.HallPerson || {}) : window;   // EarnVille Town loads this too, but keeps it in window.HallPerson (its own drawPerson and shade are different)
const OPTS = W.LOOK_OPTS = {
  skin: ['#f6d1b1', '#f2c7a0', '#eab48c', '#e3a982', '#c98d62', '#b97a52', '#8a5434', '#5e3a22'],
  hair: ['#1a1a1a', '#5a3a22', '#7a4a22', '#b5652b', '#e0b35a', '#f2dc8c', '#9a9a9a', '#ffffff', '#e5487f', '#2f8fd8', '#1f9a5a', '#8a4fd0'],
  cloth: ['#2f8fd8', '#2f6fd0', '#e5487f', '#d9381e', '#ef6c2f', '#f4b400', '#1f9a5a', '#16a3a3', '#8a4fd0', '#6b4a2b', '#9aa7b4', '#2b3a55', '#2b2b2b', '#ffffff'],
  shoe: ['#2b2b2b', '#6b4a2b', '#ffffff', '#d9381e', '#2f6fd0', '#e5487f', '#f4b400'],
  size: [['kid', '🧒', 'Kid'], ['big', '🧑', 'Grown-up']],
  hs: [['short', 'Short'], ['buzz', 'Buzz'], ['spiky', 'Spiky'], ['curly', 'Curly'], ['afro', 'Puffy'], ['long', 'Long'], ['pony', 'Ponytail'], ['pigtails', 'Pigtails'], ['bun', 'Bun'], ['braid', 'Braid'], ['bald', 'Bald']],
  eyes: [['dots', 'Dots'], ['big', 'Big'], ['lashes', 'Lashes'], ['happy', 'Happy'], ['wink', 'Wink'], ['glasses', 'Glasses'], ['shades', 'Sunglasses']],
  mouth: [['smile', 'Smile'], ['grin', 'Big grin'], ['o', 'Ooh'], ['tongue', 'Silly']],
  fh: [['none', 'None'], ['stache', 'Mustache'], ['beard', 'Beard']],
  top: [['tee', '👕', 'T-shirt'], ['stripes', '🦓', 'Stripes'], ['hoodie', '🧥', 'Hoodie'], ['vest', '🎽', 'Folk vest'], ['sweater', '⭐', 'Star sweater'], ['jersey', '🔢', 'Jersey'], ['suit', '👔', 'Suit'], ['dress', '👗', 'Dress']],
  bot: [['pants', '👖', 'Pants'], ['shorts', '🩳', 'Shorts'], ['skirt', '👚', 'Skirt']],
  hat: [['none', '🚫', 'None'], ['cap', '🧢', 'Cap'], ['sunhat', '👒', 'Sun hat'], ['beanie', '🧶', 'Beanie'], ['headband', '〰️', 'Headband'], ['flowers', '🌸', 'Flowers'], ['wreath', '💐', 'Folk wreath'], ['tiara', '👑', 'Tiara'], ['crown', '🤴', 'Crown'], ['cowboy', '🤠', 'Cowboy'], ['chef', '👨‍🍳', 'Chef'], ['tophat', '🎩', 'Top hat'], ['beret', '🎨', 'Beret'], ['party', '🥳', 'Party hat'], ['gorale', '🏔️', 'Highlander']],
  neck: [['none', '🚫', 'None'], ['bowtie', '🎀', 'Bow tie'], ['tie', '👔', 'Tie'], ['scarf', '🧣', 'Scarf'], ['necklace', '📿', 'Necklace'], ['medal', '🏅', 'Medal']],
  bow: [[false, 'No bow'], [true, '🎀 Bow']]
};
/* A look from EarnVille Town becomes a hall look */
W.lookFromTown = (person, L) => {
  const girl = person === 'girl';
  L = Object.assign(girl ? {skin: '#f2c7a0', shirt: '#e5487f', pants: '#b23f78', hair: '#7a4a22', long: true, bow: true, dress: true}
                         : {skin: '#f2c7a0', shirt: '#2f8fd8', pants: '#2b3a55', hair: '#5a3a22', long: false, bow: false, dress: false}, L || {});
  const hat = L.hat !== undefined ? (L.hat || 'none') : (L.cap ? 'cap' : 'none');
  return {size: 'kid', skin: L.skin, hs: L.long ? 'long' : 'short', hair: L.hair, eyes: girl ? 'lashes' : 'dots', mouth: 'smile', fr: false, fh: 'none',
    top: L.dress ? 'dress' : 'tee', tc: L.shirt, tc2: '#ffffff', bot: girl && L.dress ? 'skirt' : 'pants', bc: L.pants, shoe: L.dress ? L.pants : '#2b2b2b',
    hat, hc: L.cap || (girl ? '#e5487f' : '#2f6fd0'), bow: !!L.bow, neck: 'none', nc: '#d9381e'};
};
W.lookDefault = girl => W.lookFromTown(girl ? 'girl' : 'boy', null);
W.lookRandom = () => {
  const p = a => a[Math.floor(Math.random() * a.length)];
  return {size: Math.random() < .7 ? 'kid' : 'big', skin: p(OPTS.skin), hs: p(OPTS.hs)[0], hair: p(OPTS.hair.slice(0, 8)), eyes: p(OPTS.eyes)[0], mouth: p(OPTS.mouth)[0], fr: Math.random() < .3, fh: 'none',
    top: p(OPTS.top)[0], tc: p(OPTS.cloth), tc2: p(OPTS.cloth), bot: p(OPTS.bot)[0], bc: p(OPTS.cloth), shoe: p(OPTS.shoe), hat: Math.random() < .5 ? 'none' : p(OPTS.hat)[0], hc: p(OPTS.cloth), bow: false, neck: 'none', nc: p(OPTS.cloth)};
};
/* only known values get through (a friend's look comes from the internet) */
const okColor = v => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
W.cleanLook = L => {
  const d = W.lookDefault(false); L = L && typeof L === 'object' ? L : {};
  const pick = (k, list) => list.some(o => (Array.isArray(o) ? o[0] : o) === L[k]) ? L[k] : d[k];
  return {size: pick('size', OPTS.size), skin: okColor(L.skin) ? L.skin : d.skin, hs: pick('hs', OPTS.hs), hair: okColor(L.hair) ? L.hair : d.hair,
    eyes: pick('eyes', OPTS.eyes), mouth: pick('mouth', OPTS.mouth), fr: !!L.fr, fh: pick('fh', OPTS.fh), top: pick('top', OPTS.top), tc: okColor(L.tc) ? L.tc : d.tc,
    tc2: okColor(L.tc2) ? L.tc2 : d.tc2, bot: pick('bot', OPTS.bot), bc: okColor(L.bc) ? L.bc : d.bc, shoe: okColor(L.shoe) ? L.shoe : d.shoe,
    hat: pick('hat', OPTS.hat), hc: okColor(L.hc) ? L.hc : d.hc, bow: !!L.bow, neck: pick('neck', OPTS.neck), nc: okColor(L.nc) ? L.nc : d.nc};
};

function rr(c, x, y, w, h, r){ r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
W.rrect = rr;
const shade = (h, f) => { const n = parseInt(h.slice(1), 16); const r = Math.min(255, ((n >> 16) & 255) * f) | 0, g = Math.min(255, ((n >> 8) & 255) * f) | 0, b = Math.min(255, (n & 255) * f) | 0; return `rgb(${r},${g},${b})`; };
W.shade = shade;

function drawHat(c, cx, cy, r, L, back){
  const st = L.hat, col = L.hc; if (!st || st === 'none') return;
  c.save(); const m = back ? -1 : 1;
  if (st === 'cap') { c.fillStyle = col; c.beginPath(); c.arc(cx, cy - r * .35, r * 1.05, Math.PI, 0); c.fill(); if (!back) c.fillRect(cx, cy - r * .5, r * 1.75, r * .28); else { c.fillStyle = '#ffffff55'; c.fillRect(cx - r * .2, cy - r * .5, r * .4, r * .2); } }
  else if (st === 'sunhat') { c.fillStyle = col; c.beginPath(); c.ellipse(cx, cy - r * .55, r * 1.85, r * .42, 0, 0, 7); c.fill(); c.beginPath(); c.arc(cx, cy - r * .6, r * .95, Math.PI, 0); c.fill(); c.fillStyle = '#ffffff'; c.fillRect(cx - r * .95, cy - r * .9, r * 1.9, r * .28); c.fillStyle = '#f4b400'; c.beginPath(); c.arc(cx + r * .7 * m, cy - r * .78, r * .22, 0, 7); c.fill(); }
  else if (st === 'beanie') { c.fillStyle = col; c.beginPath(); c.arc(cx, cy - r * .3, r * 1.07, Math.PI, 0); c.fill(); c.fillStyle = '#ffffff55'; c.fillRect(cx - r * 1.07, cy - r * .45, r * 2.14, r * .3); c.fillStyle = col; c.beginPath(); c.arc(cx, cy - r * 1.45, r * .32, 0, 7); c.fill(); c.fillStyle = '#ffffff66'; c.beginPath(); c.arc(cx, cy - r * 1.45, r * .32, 0, 7); c.fill(); }
  else if (st === 'headband') { c.strokeStyle = col; c.lineWidth = r * .32; c.lineCap = 'round'; c.beginPath(); c.arc(cx, cy, r * .98, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); c.fillStyle = col; c.beginPath(); c.arc(cx + r * .62, cy - r * .8, r * .3, 0, 7); c.arc(cx + r * .98, cy - r * .62, r * .3, 0, 7); c.fill(); }
  else if (st === 'flowers' || st === 'wreath') {
    if (st === 'wreath') { c.strokeStyle = '#2f8f4b'; c.lineWidth = r * .22; c.beginPath(); c.arc(cx, cy, r * 1.0, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
      const rib = ['#d9381e', '#f4b400', '#2f6fd0', '#1f9a5a', '#e5487f']; c.lineWidth = r * .14; c.lineCap = 'round';
      for (let i = 0; i < 5; i++) { c.strokeStyle = rib[i]; c.beginPath(); c.moveTo(cx - r * .9 * m, cy - r * .2); c.quadraticCurveTo(cx - r * (1.3 + i * .08) * m, cy + r * (.6 + i * .2), cx - r * (1.05 + i * .1) * m, cy + r * (1.3 + i * .25)); c.stroke(); } }
    const cols = st === 'wreath' ? ['#d9381e', '#f4b400', '#2f6fd0', '#ffffff', '#e5487f', '#d9381e', '#8a4fd0'] : ['#e5487f', '#f4b400', '#ffffff', '#8a4fd0', '#ef6c2f'];
    const n = cols.length; for (let i = 0; i < n; i++) { const a = Math.PI * (1.1 + i * .8 / (n - 1)), fx = cx + Math.cos(a) * r, fy = cy + Math.sin(a) * r; c.fillStyle = cols[i]; c.beginPath(); c.arc(fx, fy, r * (st === 'wreath' ? .26 : .3), 0, 7); c.fill(); c.fillStyle = '#f4b400'; c.beginPath(); c.arc(fx, fy, r * .1, 0, 7); c.fill(); } }
  else if (st === 'tiara') { c.fillStyle = '#f4c430'; c.beginPath(); c.moveTo(cx - r * .7, cy - r * .78); for (let i = 0; i <= 4; i++) { const tx = cx - r * .7 + i * r * .35; c.lineTo(tx, cy - r * (i % 2 ? 1.05 : 1.45)); } c.lineTo(cx + r * .7, cy - r * .78); c.closePath(); c.fill(); c.fillStyle = '#e5487f'; c.beginPath(); c.arc(cx, cy - r * 1.2, r * .14, 0, 7); c.fill(); }
  else if (st === 'crown') { c.fillStyle = '#f4c430'; c.beginPath(); c.moveTo(cx - r * .85, cy - r * .7); c.lineTo(cx - r * .95, cy - r * 1.6); c.lineTo(cx - r * .45, cy - r * 1.15); c.lineTo(cx, cy - r * 1.75); c.lineTo(cx + r * .45, cy - r * 1.15); c.lineTo(cx + r * .95, cy - r * 1.6); c.lineTo(cx + r * .85, cy - r * .7); c.closePath(); c.fill(); c.fillStyle = '#d9381e'; c.beginPath(); c.arc(cx, cy - r * .95, r * .15, 0, 7); c.fill(); c.fillStyle = '#2f6fd0'; c.beginPath(); c.arc(cx - r * .5, cy - r * .9, r * .11, 0, 7); c.arc(cx + r * .5, cy - r * .9, r * .11, 0, 7); c.fill(); }
  else if (st === 'cowboy') { c.fillStyle = col; c.beginPath(); c.ellipse(cx, cy - r * .62, r * 2, r * .38, 0, 0, 7); c.fill(); rr(c, cx - r * .85, cy - r * 1.75, r * 1.7, r * 1.2, r * .45); c.fill(); c.fillStyle = shade(col, .7); c.fillRect(cx - r * .85, cy - r * .95, r * 1.7, r * .22); }
  else if (st === 'chef') { c.fillStyle = '#ffffff'; c.fillRect(cx - r * .9, cy - r * 1.1, r * 1.8, r * .55); c.beginPath(); c.arc(cx - r * .5, cy - r * 1.4, r * .6, 0, 7); c.arc(cx + r * .5, cy - r * 1.4, r * .6, 0, 7); c.arc(cx, cy - r * 1.75, r * .7, 0, 7); c.fill(); c.strokeStyle = '#dde3ea'; c.lineWidth = r * .08; c.strokeRect(cx - r * .9, cy - r * 1.1, r * 1.8, r * .55); }
  else if (st === 'tophat') { c.fillStyle = '#1f1f1f'; c.beginPath(); c.ellipse(cx, cy - r * .7, r * 1.45, r * .3, 0, 0, 7); c.fill(); c.fillRect(cx - r * .8, cy - r * 2.1, r * 1.6, r * 1.45); c.fillStyle = col; c.fillRect(cx - r * .8, cy - r * 1.05, r * 1.6, r * .28); }
  else if (st === 'beret') { c.fillStyle = col; c.beginPath(); c.ellipse(cx + r * .15 * m, cy - r * .85, r * 1.2, r * .55, -.15 * m, 0, 7); c.fill(); c.fillRect(cx - r * .05, cy - r * 1.55, r * .12, r * .3); }
  else if (st === 'party') { c.fillStyle = col; c.beginPath(); c.moveTo(cx - r * .7, cy - r * .75); c.lineTo(cx + r * .7, cy - r * .75); c.lineTo(cx + r * .1, cy - r * 2.3); c.closePath(); c.fill(); c.fillStyle = '#ffffffaa'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(cx - r * .2 + i * r * .2, cy - r * (1 + i * .4), r * .12, 0, 7); c.fill(); } c.fillStyle = '#f4b400'; c.beginPath(); c.arc(cx + r * .1, cy - r * 2.3, r * .25, 0, 7); c.fill(); }
  else if (st === 'gorale') { c.fillStyle = '#1f1f1f'; c.beginPath(); c.ellipse(cx, cy - r * .7, r * 1.7, r * .32, 0, 0, 7); c.fill(); rr(c, cx - r * .8, cy - r * 1.45, r * 1.6, r * .85, r * .3); c.fill(); c.fillStyle = '#f5f0e0'; for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(cx - r * .65 + i * r * .26, cy - r * .82, r * .1, r * .07, 0, 0, 7); c.fill(); } c.fillStyle = col; c.fillRect(cx - r * .8, cy - r * .95, r * 1.6, r * .08); }
  c.restore();
}

/* Draw a person standing on (x, feet). o: {s, phase, walking, back, flip, sit, wave, mood} */
W.drawPerson = (c, x, feet, L, o = {}) => {
  const floor = feet;
  if (o.dance && !o.sit) feet -= Math.abs(Math.sin(o.beat || 0)) * 9 * (o.s || 1) * (L.size === 'big' ? 1 : .82);
  const big = L.size === 'big', s = (o.s || 1) * (big ? 1 : .82);
  const back = !!o.back, sit = !!o.sit;
  const dance = !!o.dance && !o.sit, beat = o.beat || 0;
  const sw = dance ? Math.sin(beat * 2) * .9 : o.walking ? Math.sin(o.phase || 0) : 0, bob = dance ? 0 : o.walking ? Math.abs(Math.cos(o.phase || 0)) * .8 * s : 0;
  const leg = (big ? 40 : 34) * s, body = (big ? 44 : 40) * s, head = (big ? 14.5 : 15) * s;
  const hip = sit ? feet - 26 * s : feet - leg - bob, sh = hip - body;
  const hy = sh - head + 2 * s;
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  if (o.flip) { c.translate(x, 0); c.scale(-1, 1); c.translate(-x, 0); }
  // shadow
  if (!sit) { c.fillStyle = '#0000001f'; c.beginPath(); c.ellipse(x, floor + 1, 20 * s, 5.5 * s, 0, 0, 7); c.fill(); }
  if (dance) { c.fillStyle = '#8a4fa3'; c.font = `700 ${14 * s}px sans-serif`; c.textAlign = 'center'; if (Math.sin(beat) > .3) c.fillText('♪', x + 22 * s, feet - (big ? 128 : 110) * s); if (Math.sin(beat + 2) > .3) c.fillText('♫', x - 24 * s, feet - (big ? 120 : 104) * s); }
  // long hair hangs behind (front view)
  const longs = ['long', 'braid'];
  if (!back && longs.includes(L.hs)) { c.fillStyle = L.hair; rr(c, x - head - 3 * s, hy - head - 1 * s, (head + 3 * s) * 2, head + (sh - hy) + (L.hs === 'braid' ? 10 : 22) * s, head); c.fill(); }
  if (!back && L.hs === 'pony') { c.fillStyle = L.hair; c.beginPath(); c.ellipse(x + head * .95, hy + head * .3, head * .38, head * .95, -.3, 0, 7); c.fill(); }
  // legs
  const skirt = L.top === 'dress' || L.bot === 'skirt', shorts = L.bot === 'shorts';
  const legCol = skirt || shorts ? L.skin : L.bc;
  if (sit) {
    if (!back) { c.strokeStyle = legCol; c.lineWidth = 9 * s; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(x + 6 * s * k, hip); c.lineTo(x + 8 * s * k, hip + 6 * s); c.lineTo(x + 8 * s * k, feet - 3 * s); c.stroke(); c.fillStyle = L.shoe; c.beginPath(); c.ellipse(x + 8 * s * k, feet - 1 * s, 6 * s, 3.5 * s, 0, 0, 7); c.fill(); } }
  } else {
    for (const k of [-1, 1]) { const a = (dance ? sw * .55 : sw * .34) * k, fx = x + 6 * s * k + Math.sin(a) * leg, fy = hip + Math.cos(a) * leg;
      c.strokeStyle = legCol; c.lineWidth = (skirt ? 7 : 9) * s; c.beginPath(); c.moveTo(x + 6 * s * k, hip); c.lineTo(fx, fy - 3 * s); c.stroke();
      if (shorts) { c.strokeStyle = L.bc; c.lineWidth = 10 * s; c.beginPath(); c.moveTo(x + 6 * s * k, hip - 2 * s); c.lineTo(x + 6 * s * k + Math.sin(a) * leg * .4, hip + Math.cos(a) * leg * .4); c.stroke(); }
      c.fillStyle = L.shoe; c.beginPath(); c.ellipse(fx + (back ? 0 : 1.5 * s), fy, 6.5 * s, 3.8 * s, 0, 0, 7); c.fill(); }
  }
  // body
  const tc = L.tc, tc2 = L.tc2;
  if (L.top === 'dress') { c.fillStyle = tc; c.beginPath(); c.moveTo(x - 13 * s, sh); c.lineTo(x + 13 * s, sh); c.lineTo(x + 24 * s, hip + 12 * s); c.lineTo(x - 24 * s, hip + 12 * s); c.closePath(); c.fill();
    c.fillStyle = tc2; c.fillRect(x - 22 * s, hip + 8 * s, 44 * s, 3.5 * s); }
  else {
    if (L.bot === 'skirt') { c.fillStyle = L.bc; c.beginPath(); c.moveTo(x - 15 * s, hip - 4 * s); c.lineTo(x + 15 * s, hip - 4 * s); c.lineTo(x + 22 * s, hip + 12 * s); c.lineTo(x - 22 * s, hip + 12 * s); c.closePath(); c.fill(); }
    else { c.fillStyle = shorts ? L.bc : L.bc; rr(c, x - 15 * s, hip - 6 * s, 30 * s, 10 * s, 4 * s); c.fill(); }
    const top = L.top === 'suit' ? '#2b3a55' : L.top === 'vest' ? '#ffffff' : tc;
    c.fillStyle = L.top === 'suit' ? tc : top; rr(c, x - 15 * s, sh, 30 * s, body + 2 * s, 9 * s); c.fill();
    c.save(); rr(c, x - 15 * s, sh, 30 * s, body + 2 * s, 9 * s); c.clip();
    if (L.top === 'stripes') { c.fillStyle = tc2; for (let i = 0; i < 5; i++) c.fillRect(x - 16 * s, sh + 5 * s + i * 8 * s, 32 * s, 3.5 * s); }
    if (L.top === 'hoodie') { c.fillStyle = shade(tc, .82); rr(c, x - 10 * s, sh + body - 16 * s, 20 * s, 11 * s, 4 * s); c.fill(); if (!back) { c.strokeStyle = tc2; c.lineWidth = 1.6 * s; c.beginPath(); c.moveTo(x - 4 * s, sh + 2 * s); c.lineTo(x - 4 * s, sh + 12 * s); c.moveTo(x + 4 * s, sh + 2 * s); c.lineTo(x + 4 * s, sh + 12 * s); c.stroke(); } else { c.fillStyle = shade(tc, .85); c.beginPath(); c.arc(x, sh + 3 * s, 11 * s, 0, Math.PI); c.fill(); } }
    if (L.top === 'vest') { c.fillStyle = tc; if (!back) { c.beginPath(); c.moveTo(x - 15 * s, sh); c.lineTo(x - 3 * s, sh); c.lineTo(x - 3 * s, sh + body + 2 * s); c.lineTo(x - 15 * s, sh + body + 2 * s); c.closePath(); c.moveTo(x + 15 * s, sh); c.lineTo(x + 3 * s, sh); c.lineTo(x + 3 * s, sh + body + 2 * s); c.lineTo(x + 15 * s, sh + body + 2 * s); c.closePath(); c.fill();
        const fl = ['#f4b400', '#ffffff', '#1f9a5a', tc2]; for (const k of [-1, 1]) for (let i = 0; i < 4; i++) { c.fillStyle = fl[i]; c.beginPath(); c.arc(x + k * 9 * s, sh + 7 * s + i * 8.5 * s, 2.3 * s, 0, 7); c.fill(); } }
      else { c.fillRect(x - 15 * s, sh, 30 * s, body + 2 * s); c.fillStyle = tc2; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(x - 8 * s + i * 4 * s, sh + 18 * s + (i % 2) * 4 * s, 2.2 * s, 0, 7); c.fill(); } } }
    if (L.top === 'sweater' && !back) { c.fillStyle = tc2; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? 4 * s : 9 * s; c.lineTo(x + Math.cos(a) * rad, sh + 20 * s + Math.sin(a) * rad); } c.closePath(); c.fill(); }
    if (L.top === 'sweater') { c.fillStyle = shade(tc, .85); c.fillRect(x - 16 * s, sh + body - 4 * s, 32 * s, 6 * s); }
    if (L.top === 'jersey') { c.fillStyle = tc2; c.fillRect(x - 16 * s, sh, 6 * s, body); c.fillRect(x + 10 * s, sh, 6 * s, body); c.font = `900 ${17 * s}px Fredoka, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(back ? '10' : '10', x, sh + 20 * s); }
    if (L.top === 'suit' && !back) { c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(x - 7 * s, sh); c.lineTo(x + 7 * s, sh); c.lineTo(x, sh + 16 * s); c.closePath(); c.fill(); c.fillStyle = '#ffffff55'; c.beginPath(); c.arc(x, sh + 24 * s, 1.6 * s, 0, 7); c.arc(x, sh + 31 * s, 1.6 * s, 0, 7); c.fill(); }
    c.restore();
  }
  // arms
  const armCol = ['hoodie', 'sweater', 'suit', 'jersey'].includes(L.top) ? (L.top === 'jersey' ? L.skin : tc) : L.skin;
  c.strokeStyle = armCol; c.lineWidth = 7 * s;
  if (sit && !back) { c.beginPath(); c.moveTo(x - 14 * s, sh + 6 * s); c.lineTo(x - 15 * s, sh + 22 * s); c.lineTo(x - 6 * s, sh + 30 * s); c.stroke(); c.beginPath(); c.moveTo(x + 14 * s, sh + 6 * s); c.lineTo(x + 15 * s, sh + 22 * s); c.lineTo(x + 6 * s, sh + 30 * s); c.stroke(); }
  else {
    if (dance) {   // both arms up, waving to the music
      const w = Math.sin(beat * 2) * 6 * s;
      c.beginPath(); c.moveTo(x - 14 * s, sh + 6 * s); c.lineTo(x - 24 * s + w, sh - 16 * s); c.stroke();
      c.beginPath(); c.moveTo(x + 14 * s, sh + 6 * s); c.lineTo(x + 24 * s + w, sh - 16 * s); c.stroke();
      c.fillStyle = L.skin; c.beginPath(); c.arc(x - 24 * s + w, sh - 17 * s, 3.6 * s, 0, 7); c.arc(x + 24 * s + w, sh - 17 * s, 3.6 * s, 0, 7); c.fill();
    } else {
    c.beginPath(); c.moveTo(x - 14 * s, sh + 6 * s); c.lineTo(x - 18 * s - sw * 3.5, sh + 30 * s); c.stroke();
    c.beginPath(); c.moveTo(x + 14 * s, sh + 6 * s); if (o.wave) { const w = Math.sin(o.phase * 2) * 5 * s; c.lineTo(x + 22 * s + w, sh - 18 * s); } else c.lineTo(x + 18 * s + sw * 3.5, sh + 30 * s); c.stroke();
    if (armCol !== L.skin) { c.fillStyle = L.skin; c.beginPath(); c.arc(x - 18 * s - sw * 3.5, sh + 31 * s, 3.6 * s, 0, 7); c.arc(o.wave ? x + 22 * s + Math.sin(o.phase * 2) * 5 * s : x + 18 * s + sw * 3.5, o.wave ? sh - 19 * s : sh + 31 * s, 3.6 * s, 0, 7); c.fill(); }
    }
  }
  // neck things
  if (!back) {
    if (L.neck === 'bowtie') { c.fillStyle = L.nc; c.beginPath(); c.moveTo(x, sh + 3 * s); c.lineTo(x - 7 * s, sh - 1 * s); c.lineTo(x - 7 * s, sh + 7 * s); c.closePath(); c.moveTo(x, sh + 3 * s); c.lineTo(x + 7 * s, sh - 1 * s); c.lineTo(x + 7 * s, sh + 7 * s); c.closePath(); c.fill(); }
    if (L.neck === 'tie') { c.fillStyle = L.nc; c.beginPath(); c.moveTo(x - 3 * s, sh + 1 * s); c.lineTo(x + 3 * s, sh + 1 * s); c.lineTo(x + 4 * s, sh + 22 * s); c.lineTo(x, sh + 26 * s); c.lineTo(x - 4 * s, sh + 22 * s); c.closePath(); c.fill(); }
    if (L.neck === 'necklace') { c.strokeStyle = '#f4c430'; c.lineWidth = 1.5 * s; c.beginPath(); c.arc(x, sh - 2 * s, 9 * s, .25 * Math.PI, .75 * Math.PI); c.stroke(); c.fillStyle = L.nc; c.beginPath(); c.arc(x, sh + 7 * s, 2.6 * s, 0, 7); c.fill(); }
    if (L.neck === 'medal') { c.strokeStyle = L.nc; c.lineWidth = 2.5 * s; c.beginPath(); c.moveTo(x - 7 * s, sh); c.lineTo(x, sh + 14 * s); c.lineTo(x + 7 * s, sh); c.stroke(); c.fillStyle = '#f4c430'; c.beginPath(); c.arc(x, sh + 16 * s, 4.5 * s, 0, 7); c.fill(); }
  }
  if (L.neck === 'scarf') { c.fillStyle = L.nc; rr(c, x - 13 * s, sh - 3 * s, 26 * s, 7 * s, 3 * s); c.fill(); c.fillRect(x + (back ? -9 : 4) * s, sh, 6 * s, 16 * s); }
  // head
  c.fillStyle = L.skin; c.beginPath(); c.arc(x, hy, head, 0, 7); c.fill();
  const hs = L.hs, hair = L.hair;
  if (back) {
    if (hs !== 'bald') { c.fillStyle = hair; c.beginPath(); if (hs === 'buzz') { c.globalAlpha = .75; } c.arc(x, hy - 1 * s, head + 1, 0, 7); c.fill(); c.globalAlpha = 1; }
    if (hs === 'long') { rr(c, x - head - 2 * s, hy - 2 * s, (head + 2 * s) * 2, head + 18 * s, 8 * s); c.fill(); }
    if (hs === 'braid') { for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(x, hy + head + i * 6 * s, 4.5 * s, 0, 7); c.fill(); } }
    if (hs === 'pony') { c.beginPath(); c.ellipse(x, hy + head * 1.1, head * .38, head * .8, 0, 0, 7); c.fill(); }
  } else {
    c.fillStyle = hair;
    if (hs === 'short' || hs === 'long' || hs === 'pony' || hs === 'braid' || hs === 'pigtails' || hs === 'bun') { c.beginPath(); c.arc(x, hy - 3 * s, head + 1, Math.PI * 1.05, Math.PI * 1.95); c.fill(); }
    if (hs === 'long') { c.fillRect(x - head - 1, hy - 4 * s, 4 * s, head); c.fillRect(x + head - 3 * s, hy - 4 * s, 4 * s, head); }
    if (hs === 'buzz') { c.globalAlpha = .8; c.beginPath(); c.arc(x, hy - 1 * s, head + .5, Math.PI * 1.1, Math.PI * 1.9); c.fill(); c.globalAlpha = 1; }
    if (hs === 'spiky') { c.beginPath(); c.arc(x, hy - 3 * s, head + 1, Math.PI * 1.05, Math.PI * 1.95); c.fill(); c.beginPath(); for (let i = 0; i < 5; i++) { const bx = x - head * .7 + i * head * .35; c.moveTo(bx - 3.5 * s, hy - head * .7); c.lineTo(bx, hy - head * 1.35 - (i % 2) * 2 * s); c.lineTo(bx + 3.5 * s, hy - head * .7); } c.fill(); }
    if (hs === 'curly' || hs === 'afro') { const R = hs === 'afro' ? 1.35 : 1.05, n = hs === 'afro' ? 9 : 7; for (let i = 0; i < n; i++) { const a = Math.PI * (1 + i / (n - 1)); c.beginPath(); c.arc(x + Math.cos(a) * head * R * .85, hy - 2 * s + Math.sin(a) * head * R * .85, head * (hs === 'afro' ? .55 : .38), 0, 7); c.fill(); } if (hs === 'afro') { c.beginPath(); c.arc(x, hy - head * .5, head * 1.05, Math.PI, 0); c.fill(); } }
    if (hs === 'pigtails') { for (const k of [-1, 1]) { c.beginPath(); c.arc(x + k * head * 1.15, hy + head * .1, head * .42, 0, 7); c.fill(); } }
    if (hs === 'bun') { c.beginPath(); c.arc(x, hy - head * 1.2, head * .45, 0, 7); c.fill(); }
    if (hs === 'braid') { for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(x + head * .85, hy + head * .4 + i * 6 * s, 4.2 * s, 0, 7); c.fill(); } }
    // face
    const ink = '#2b2b2b', eye = L.eyes, ey = hy + .5 * s;
    if (eye === 'big') { c.fillStyle = '#fff'; c.beginPath(); c.arc(x - 5.5 * s, ey, 3.8 * s, 0, 7); c.arc(x + 5.5 * s, ey, 3.8 * s, 0, 7); c.fill(); c.fillStyle = ink; c.beginPath(); c.arc(x - 5 * s, ey + .6 * s, 2.1 * s, 0, 7); c.arc(x + 6 * s, ey + .6 * s, 2.1 * s, 0, 7); c.fill(); }
    else if (eye === 'happy') { c.strokeStyle = ink; c.lineWidth = 1.8 * s; c.beginPath(); c.arc(x - 5 * s, ey + 1.5 * s, 2.6 * s, Math.PI * 1.1, Math.PI * 1.9); c.moveTo(x + 7.6 * s, ey + 1.5 * s); c.arc(x + 5 * s, ey + 1.5 * s, 2.6 * s, Math.PI * 1.9, Math.PI * 1.1, true); c.stroke(); }
    else if (eye === 'wink') { c.fillStyle = ink; c.beginPath(); c.arc(x - 5 * s, ey, 2.1 * s, 0, 7); c.fill(); c.strokeStyle = ink; c.lineWidth = 1.8 * s; c.beginPath(); c.moveTo(x + 2.5 * s, ey); c.lineTo(x + 7.5 * s, ey); c.stroke(); }
    else if (eye === 'shades') { c.fillStyle = '#1b1b1b'; rr(c, x - 10 * s, ey - 3.5 * s, 8.5 * s, 6 * s, 2.5 * s); c.fill(); rr(c, x + 1.5 * s, ey - 3.5 * s, 8.5 * s, 6 * s, 2.5 * s); c.fill(); c.fillRect(x - 2 * s, ey - 2.5 * s, 4 * s, 1.4 * s); c.fillStyle = '#ffffff55'; c.fillRect(x - 8.5 * s, ey - 2.5 * s, 2.5 * s, 1.4 * s); c.fillRect(x + 3 * s, ey - 2.5 * s, 2.5 * s, 1.4 * s); }
    else { c.fillStyle = ink; c.beginPath(); c.arc(x - 5 * s, ey, 2 * s, 0, 7); c.arc(x + 5 * s, ey, 2 * s, 0, 7); c.fill();
      if (eye === 'lashes') { c.strokeStyle = ink; c.lineWidth = 1.1 * s; c.beginPath(); for (const k of [-1, 1]) { c.moveTo(x + k * 5 * s + k * 1.5 * s, ey - 1.5 * s); c.lineTo(x + k * 5 * s + k * 3.5 * s, ey - 3.3 * s); } c.stroke(); }
      if (eye === 'glasses') { c.strokeStyle = '#3b3b3b'; c.lineWidth = 1.4 * s; c.beginPath(); c.arc(x - 5 * s, ey, 4.4 * s, 0, 7); c.moveTo(x + 9.4 * s, ey); c.arc(x + 5 * s, ey, 4.4 * s, 0, 7); c.moveTo(x - .6 * s, ey); c.lineTo(x + .6 * s, ey); c.stroke(); } }
    if (L.fr) { c.fillStyle = '#b5652b88'; for (const [dx, dy] of [[-8, 4], [-6, 5.5], [-9.5, 5.6], [8, 4], [6, 5.5], [9.5, 5.6]]) { c.beginPath(); c.arc(x + dx * s, hy + dy * s, .8 * s, 0, 7); c.fill(); } }
    c.fillStyle = 'rgba(255,110,130,.35)'; c.beginPath(); c.arc(x - 9 * s, hy + 5 * s, 2.4 * s, 0, 7); c.arc(x + 9 * s, hy + 5 * s, 2.4 * s, 0, 7); c.fill();
    if (L.fh === 'beard') { c.fillStyle = hair; c.beginPath(); c.arc(x, hy + 4 * s, head * .95, .05 * Math.PI, .95 * Math.PI); c.fill(); c.fillStyle = L.skin; c.beginPath(); c.ellipse(x, hy + 7.5 * s, 5 * s, 2.6 * s, 0, 0, 7); c.fill(); }
    const m = o.mood || L.mouth; c.strokeStyle = ink; c.lineWidth = 1.8 * s;
    if (o.talk && Math.sin(o.phase * 3) > 0) { c.fillStyle = '#7a2e1e'; c.beginPath(); c.ellipse(x, hy + 7.5 * s, 3.2 * s, 2.6 * s, 0, 0, 7); c.fill(); }
    else if (m === 'grin') { c.fillStyle = '#7a2e1e'; c.beginPath(); c.arc(x, hy + 5 * s, 5.5 * s, 0, Math.PI); c.closePath(); c.fill(); c.fillStyle = '#fff'; c.fillRect(x - 4 * s, hy + 5 * s, 8 * s, 1.8 * s); }
    else if (m === 'o') { c.fillStyle = '#7a2e1e'; c.beginPath(); c.ellipse(x, hy + 7.5 * s, 2.4 * s, 3 * s, 0, 0, 7); c.fill(); }
    else if (m === 'tongue') { c.beginPath(); c.arc(x, hy + 4 * s, 5 * s, Math.PI * .15, Math.PI * .85); c.stroke(); c.fillStyle = '#e5487f'; c.beginPath(); c.arc(x + 1.5 * s, hy + 9.2 * s, 2.4 * s, 0, Math.PI); c.fill(); }
    else if (m === 'sad') { c.beginPath(); c.arc(x, hy + 10 * s, 5 * s, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
    else { c.beginPath(); c.arc(x, hy + 4 * s, 5 * s, Math.PI * .15, Math.PI * .85); c.stroke(); }
    if (L.fh === 'stache' || L.fh === 'beard') { c.fillStyle = hair; c.beginPath(); c.ellipse(x - 3 * s, hy + 5 * s, 3.8 * s, 1.8 * s, .25, 0, 7); c.ellipse(x + 3 * s, hy + 5 * s, 3.8 * s, 1.8 * s, -.25, 0, 7); c.fill(); }
  }
  drawHat(c, x, hy, head, L, back);
  if (L.bow && (!L.hat || L.hat === 'none')) { c.fillStyle = '#f4b400'; c.beginPath(); c.arc(x + head * .7 * (back ? -1 : 1), hy - head * .8, 4.5 * s, 0, 7); c.fill(); }
  c.restore();
  return hy - head - (L.hat && L.hat !== 'none' ? head * .8 : 0);
};
})();
