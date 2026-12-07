/* EarnVille Hall: the four table games. Each game is plain data (st) that the players pass around:
   whoever makes a move writes the new st with a higher number n, and everyone at the table draws the newest one.
   A "driver" (the first real person in a seat) also moves the computer players and deals the next hand. */
(() => {
'use strict';
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[ch]);
const rnd = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const BOT_NAMES = ['Babcia Bot', 'Dziadek Bot', 'Robo Rosie', 'Captain Chip', 'Polka Pete', 'Sir Deals-a-lot'];
const SUIT = {s: '♠', h: '♥', d: '♦', c: '♣'}, SUITNAME = {s: 'Spades', h: 'Hearts', d: 'Diamonds', c: 'Clubs'};
const RANKNAME = {T: '10'};
const red = s => s === 'h' || s === 'd';
const cardHTML = (cd, cls = '', attrs = '') => cd ? `<span class="card${red(cd[1]) ? ' red' : ''}${cls ? ' ' + cls : ''}" ${attrs}><b>${RANKNAME[cd[0]] || cd[0]}</b><i>${SUIT[cd[1]]}</i></span>` : `<span class="card back${cls ? ' ' + cls : ''}"></span>`;
const seatName = (st, i) => st.seats[i] ? st.seats[i].name : 'Open seat';
const isBot = (st, i) => !!(st.seats[i] && st.seats[i].bot);
const G = {};

/* ======================= CHESS ======================= */
const CHESS_START = 'rnbqkbnrpppppppp' + '.'.repeat(32) + 'PPPPPPPPRNBQKBNR';
const CG = {k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟'};
const CN = {k: 'King', q: 'Queen', r: 'Rook', b: 'Bishop', n: 'Knight', p: 'Pawn'};
const side = pc => !pc || pc === '.' ? '' : pc === pc.toUpperCase() ? 'w' : 'b';
const opp = s => s === 'w' ? 'b' : 'w';
function attacked(b, sq, by){
  const r = sq >> 3, c = sq & 7, at = (rr, cc) => rr >= 0 && rr < 8 && cc >= 0 && cc < 8 ? b[rr * 8 + cc] : '', own = (p, t) => p && p !== '.' && side(p) === by && p.toLowerCase() === t;
  const pr = by === 'w' ? r + 1 : r - 1;
  if (own(at(pr, c - 1), 'p') || own(at(pr, c + 1), 'p')) return true;
  for (const [dr, dc] of [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]) if (own(at(r + dr, c + dc), 'n')) return true;
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if ((dr || dc) && own(at(r + dr, c + dc), 'k')) return true;
  for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    let rr = r + dr, cc = c + dc;
    while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) { const p = b[rr * 8 + cc]; if (p !== '.') { if (side(p) === by) { const t = p.toLowerCase(); if (t === 'q' || (dr && dc ? t === 'b' : t === 'r')) return true; } break; } rr += dr; cc += dc; }
  }
  return false;
}
const inCheck = (b, s) => attacked(b, b.indexOf(s === 'w' ? 'K' : 'k'), opp(s));
function pseudo(g, sd){
  const b = g.b, out = [], c8 = g.c || '';
  for (let i = 0; i < 64; i++) {
    const pc = b[i]; if (side(pc) !== sd) continue;
    const t = pc.toLowerCase(), r = i >> 3, c = i & 7, add = (j, o) => out.push(Object.assign({f: i, t: j}, o || {}));
    const slide = (dirs, one) => { for (const [dr, dc] of dirs) { let rr = r + dr, cc = c + dc;
      while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) { const j = rr * 8 + cc, q = b[j]; if (q === '.') add(j); else { if (side(q) !== sd) add(j, {x: j}); break; } if (one) break; rr += dr; cc += dc; } } };
    const ALL = [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]];
    if (t === 'p') {
      const d = sd === 'w' ? -1 : 1, r1 = r + d, last = sd === 'w' ? 0 : 7, prom = r1 === last ? {p: 1} : {};
      if (r1 < 0 || r1 > 7) continue;
      if (b[r1 * 8 + c] === '.') { add(r1 * 8 + c, prom); const r2 = r + 2 * d; if (r === (sd === 'w' ? 6 : 1) && b[r2 * 8 + c] === '.') add(r2 * 8 + c, {ep: r1 * 8 + c}); }
      for (const dc of [-1, 1]) { const cc = c + dc; if (cc < 0 || cc > 7) continue; const j = r1 * 8 + cc;
        if (b[j] !== '.' && side(b[j]) !== sd) add(j, Object.assign({x: j}, prom)); else if (j === g.e && b[j] === '.') add(j, {x: r * 8 + cc}); }
    } else if (t === 'n') slide([[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]], true);
    else if (t === 'b') slide(ALL.slice(0, 4));
    else if (t === 'r') slide(ALL.slice(4));
    else if (t === 'q') slide(ALL);
    else if (t === 'k') {
      slide(ALL, true);
      const home = sd === 'w' ? 60 : 4, o = opp(sd), R = sd === 'w' ? 'R' : 'r';
      if (i === home && !attacked(b, i, o)) {
        if (c8.includes(sd === 'w' ? 'K' : 'k') && b[i + 1] === '.' && b[i + 2] === '.' && b[i + 3] === R && !attacked(b, i + 1, o)) add(i + 2, {cs: 1});
        if (c8.includes(sd === 'w' ? 'Q' : 'q') && b[i - 1] === '.' && b[i - 2] === '.' && b[i - 3] === '.' && b[i - 4] === R && !attacked(b, i - 1, o)) add(i - 2, {cs: -1});
      }
    }
  }
  return out;
}
function chessApply(g, m, promo){
  const a = g.b.split(''), sd = side(a[m.f]); let pc = a[m.f];
  if (m.x != null) a[m.x] = '.';
  a[m.f] = '.'; if (m.p) pc = sd === 'w' ? (promo || 'q').toUpperCase() : (promo || 'q').toLowerCase();
  a[m.t] = pc;
  if (m.cs) { const rf = m.cs > 0 ? m.f + 3 : m.f - 4, rt = m.cs > 0 ? m.f + 1 : m.f - 1; a[rt] = a[rf]; a[rf] = '.'; }
  let c = g.c || ''; const drop = s => { c = c.replace(s, ''); };
  if (g.b[m.f] === 'K') { drop('K'); drop('Q'); } if (g.b[m.f] === 'k') { drop('k'); drop('q'); }
  for (const sq of [m.f, m.t]) { if (sq === 63) drop('K'); if (sq === 56) drop('Q'); if (sq === 7) drop('k'); if (sq === 0) drop('q'); }
  return {b: a.join(''), t: opp(sd), c, e: m.ep != null ? m.ep : -1};
}
const chessMoves = (g, sd) => pseudo(g, sd).filter(m => !inCheck(chessApply(g, m).b, sd));
function chessResult(g){
  if (!/[^kK.]/.test(g.b)) return 'd';
  if (chessMoves(g, g.t).length) return '';
  return inCheck(g.b, g.t) ? opp(g.t) : 'd';
}
const VAL = {p: 1, n: 3, b: 3, r: 5, q: 9, k: 0};
function chessBot(g){
  const moves = chessMoves(g, g.t); if (!moves.length) return null;
  let best = null, bestS = -1e9;
  for (const m of moves) {
    const ng = chessApply(g, m), cap = m.x != null ? VAL[g.b[m.x].toLowerCase()] : 0, me = g.b[m.f].toLowerCase();
    let s = cap * 10 + Math.random() * 2;
    if (attacked(ng.b, m.t, ng.t)) s -= VAL[me] * 9;
    if (!chessMoves(ng, ng.t).length) s += inCheck(ng.b, ng.t) ? 1000 : -50;
    else if (inCheck(ng.b, ng.t)) s += 1.5;
    if (m.p) s += 80;
    if (s > bestS) { bestS = s; best = m; }
  }
  return best;
}
G.chess = {
  name: 'Chess', icon: '♟️', min: 2, max: 2, twoP: true, prefer: 'sq', blurb: 'Trap the other king to win.',
  init(seats){ return {g: {b: CHESS_START, t: 'w', c: 'KQkq', e: -1}, last: null, win: ''}; },
  turnSeat(st){ return st.phase !== 'play' ? -1 : st.g.t === 'w' ? 0 : 1; },
  status(st, me){
    if (st.phase === 'wait') return 'Waiting for a second player…';
    if (st.win) return st.win === 'd' ? '🤝 It\'s a tie!' : `🏆 ${esc(seatName(st, st.win === 'w' ? 0 : 1))} wins!`;
    const ts = this.turnSeat(st), chk = inCheck(st.g.b, st.g.t) ? ' Check!' : '';
    return ts === me ? `Your turn (${me === 0 ? 'white' : 'black'}).${chk}` : `${esc(seatName(st, ts))}'s turn.${chk}`;
  },
  view(st, me, ui){
    const flip = me === 1, sel = ui.sel, g = st.g, myS = me === 0 ? 'w' : me === 1 ? 'b' : '';
    const moves = sel != null && myS ? chessMoves(g, myS).filter(m => m.f === sel) : [];
    const kingSq = inCheck(g.b, g.t) ? g.b.indexOf(g.t === 'w' ? 'K' : 'k') : -1;
    let h = '<div class="board chessb">';
    for (let k = 0; k < 64; k++) {
      const i = flip ? 63 - k : k, r = i >> 3, c = i & 7, pc = g.b[i], mv = moves.find(m => m.t === i);
      const cls = ['sq', (r + c) % 2 ? 'dk' : 'lt', sel === i ? 'sel' : '', mv ? (mv.x != null ? 'cap' : 'dot') : '', st.last && st.last.includes(i) ? 'last' : '', i === kingSq ? 'chk' : ''].join(' ');
      h += `<button type="button" class="${cls}" data-sq="${i}" aria-label="${'abcdefgh'[c]}${8 - r}${pc !== '.' ? ' ' + (side(pc) === 'w' ? 'white ' : 'black ') + CN[pc.toLowerCase()] : ''}">${pc !== '.' ? `<span class="pc ${side(pc)}">${CG[pc.toLowerCase()]}︎</span>` : ''}</button>`;
    }
    return h + '</div>';
  },
  click(st, me, ui, el){
    const sq = el.dataset.sq; if (sq == null || st.phase !== 'play' || st.win) return null;
    const i = +sq, myS = me === 0 ? 'w' : 'b';
    if (this.turnSeat(st) !== me) { ui.toast('Wait for your turn!'); return null; }
    if (ui.sel != null) {
      const m = chessMoves(st.g, myS).find(m => m.f === ui.sel && m.t === i);
      if (m) { ui.sel = null; return s => { s.g = chessApply(s.g, m, 'q'); s.last = [m.f, m.t]; s.win = chessResult(s.g); if (s.win) s.phase = 'over'; }; }
    }
    ui.sel = side(st.g.b[i]) === myS ? (ui.sel === i ? null : i) : null; ui.redraw(); return null;
  },
  bot(st, seat){ const m = chessBot(st.g); if (!m) return null; return s => { s.g = chessApply(s.g, m, 'q'); s.last = [m.f, m.t]; s.win = chessResult(s.g); if (s.win) s.phase = 'over'; }; },
  mini(st){ const out = []; for (let i = 0; i < 64; i++) if (st.g.b[i] !== '.' && (i * 7) % 3 === 0) out.push([i & 7, i >> 3, side(st.g.b[i]) === 'w' ? '#fff' : '#222']); return out; }
};

/* ======================= CHECKERS ======================= */
const CK_START = (() => { let b = ''; for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) b += (r + c) % 2 ? (r < 3 ? 'b' : r > 4 ? 'r' : '.') : ' '; return b; })();
const ckOwn = (pc, sd) => pc !== '.' && pc !== ' ' && pc.toLowerCase() === sd;
function ckMoves(b, sd, from){
  const out = [], caps = [];
  for (let i = 0; i < 64; i++) {
    if (from != null && i !== from) continue;
    const pc = b[i]; if (!ckOwn(pc, sd)) continue;
    const r = i >> 3, c = i & 7, king = pc === pc.toUpperCase(), dirs = king ? [-1, 1] : [sd === 'r' ? -1 : 1];
    for (const dr of dirs) for (const dc of [-1, 1]) {
      const r1 = r + dr, c1 = c + dc; if (r1 < 0 || r1 > 7 || c1 < 0 || c1 > 7) continue;
      const j = r1 * 8 + c1;
      if (b[j] === '.') { if (from == null) out.push([i, j]); continue; }
      if (!ckOwn(b[j], sd)) { const r2 = r1 + dr, c2 = c1 + dc; if (r2 >= 0 && r2 <= 7 && c2 >= 0 && c2 <= 7 && b[r2 * 8 + c2] === '.') caps.push([i, r2 * 8 + c2, j]); }
    }
  }
  return caps.length ? caps : out;
}
function ckApply(s, mv){
  const a = s.b.split(''); let pc = a[mv[0]]; a[mv[0]] = '.'; if (mv[2] != null) a[mv[2]] = '.';
  const r = mv[1] >> 3, crowned = (pc === 'r' && r === 0) || (pc === 'b' && r === 7); if (crowned) pc = pc.toUpperCase();
  a[mv[1]] = pc; s.b = a.join(''); s.last = [mv[0], mv[1]];
  const more = mv[2] != null && !crowned ? ckMoves(s.b, s.turn, mv[1]).filter(m => m[2] != null) : [];
  if (more.length) s.chain = mv[1]; else { s.chain = null; s.turn = s.turn === 'r' ? 'b' : 'r'; }
  const other = s.turn;
  if (!s.chain && !ckMoves(s.b, other).length) { s.win = other === 'r' ? 'b' : 'r'; s.phase = 'over'; }
}
G.checkers = {
  name: 'Checkers', icon: '🔴', min: 2, max: 2, twoP: true, prefer: 'sq', blurb: 'Jump over pieces to win them.',
  init(){ return {b: CK_START, turn: 'r', chain: null, last: null, win: ''}; },
  turnSeat(st){ return st.phase !== 'play' ? -1 : st.turn === 'r' ? 0 : 1; },
  status(st, me){
    if (st.phase === 'wait') return 'Waiting for a second player…';
    if (st.win) return `🏆 ${esc(seatName(st, st.win === 'r' ? 0 : 1))} wins!`;
    const ts = this.turnSeat(st);
    return ts === me ? (st.chain != null ? 'Keep jumping!' : `Your turn (${me === 0 ? 'red' : 'black'}).`) : `${esc(seatName(st, ts))}'s turn.`;
  },
  view(st, me, ui){
    const flip = me === 1, sel = ui.sel, myS = me === 0 ? 'r' : me === 1 ? 'b' : '';
    const legal = myS && this.turnSeat(st) === me ? ckMoves(st.b, myS, st.chain) : [];
    const targets = sel != null ? legal.filter(m => m[0] === sel) : [];
    let h = '<div class="board ckb">';
    for (let k = 0; k < 64; k++) {
      const i = flip ? 63 - k : k, r = i >> 3, c = i & 7, pc = st.b[i], t = targets.find(m => m[1] === i), can = legal.some(m => m[0] === i);
      const cls = ['sq', (r + c) % 2 ? 'dk' : 'lt', sel === i ? 'sel' : '', t ? 'dot' : '', can && sel == null ? 'can' : '', st.last && st.last.includes(i) ? 'last' : ''].join(' ');
      h += `<button type="button" class="${cls}" data-sq="${i}">${ckOwn(pc, 'r') || ckOwn(pc, 'b') ? `<span class="ck ${pc.toLowerCase()}">${pc === pc.toUpperCase() ? '👑' : ''}</span>` : ''}</button>`;
    }
    return h + '</div>';
  },
  click(st, me, ui, el){
    const sq = el.dataset.sq; if (sq == null || st.phase !== 'play' || st.win) return null;
    const i = +sq, myS = me === 0 ? 'r' : 'b';
    if (this.turnSeat(st) !== me) { ui.toast('Wait for your turn!'); return null; }
    const legal = ckMoves(st.b, myS, st.chain);
    if (ui.sel != null) { const m = legal.find(m => m[0] === ui.sel && m[1] === i); if (m) { ui.sel = null; return s => { ckApply(s, m); if (s.chain != null) ui.sel = s.chain; }; } }
    if (legal.some(m => m[0] === i)) ui.sel = ui.sel === i ? null : i;
    else if (ckOwn(st.b[i], myS)) ui.toast(legal.some(m => m[2] != null) ? 'You have to jump when you can!' : 'That piece can\'t move.');
    ui.redraw(); return null;
  },
  bot(st){
    const legal = ckMoves(st.b, st.turn, st.chain); if (!legal.length) return null;
    const m = legal.slice().sort((a, b) => (b[2] != null) - (a[2] != null) || Math.random() - .5)[0];
    return s => ckApply(s, m);
  },
  mini(st){ const out = []; for (let i = 0; i < 64; i++) { const pc = st.b[i]; if (ckOwn(pc, 'r') || ckOwn(pc, 'b')) out.push([i & 7, i >> 3, pc.toLowerCase() === 'r' ? '#d9381e' : '#222']); } return out; }
};

/* ======================= EUCHRE ======================= */
const ER = '9TJQKA';
const sameColor = s => ({s: 'c', c: 's', h: 'd', d: 'h'})[s];
const effSuit = (cd, tr) => tr && cd[0] === 'J' && cd[1] === sameColor(tr) ? tr : cd[1];
function eRank(cd, tr, led){
  const s = effSuit(cd, tr);
  if (tr && s === tr) { if (cd[0] === 'J') return cd[1] === tr ? 200 : 190; return 100 + ER.indexOf(cd[0]); }
  if (s === led) return 10 + ER.indexOf(cd[0]);
  return 0;
}
const eLegal = (hand, st) => { if (!st.trick.length) return hand; const led = effSuit(st.trick[0].c, st.trump), f = hand.filter(cd => effSuit(cd, st.trump) === led); return f.length ? f : hand; };
function eDeal(st){
  const deck = shuffle([...'shdc'].flatMap(s => [...ER].map(r => r + s)));
  st.hands = [0, 1, 2, 3].map(i => deck.slice(i * 5, i * 5 + 5).join(','));
  st.up = deck[20]; st.kitty = deck.slice(21).join(',');
  st.trump = null; st.maker = -1; st.phase = 'bid1'; st.turn = (st.dealer + 1) % 4; st.passes = 0;
  st.trick = []; st.tricks = [0, 0]; st.lastTrick = null; st.note = `${seatName(st, st.dealer)} dealt. Turned up: ${SUIT[st.up[1]]}`;
}
const handOf = (st, i) => st.hands[i] ? st.hands[i].split(',').filter(Boolean) : [];
const setHand = (st, i, h) => { st.hands[i] = h.join(','); };
function eStrength(hand, tr){ let s = 0; for (const cd of hand) { if (cd[0] === 'J' && cd[1] === tr) s += 3; else if (cd[0] === 'J' && cd[1] === sameColor(tr)) s += 2.5; else if (cd[1] === tr) s += 1 + ER.indexOf(cd[0]) * .15; else if (cd[0] === 'A') s += .7; } return s; }
function eAfterTrick(s){
  if (s.trick.length < 4) { s.turn = (s.turn + 1) % 4; return; }
  const led = effSuit(s.trick[0].c, s.trump); let best = s.trick[0];
  for (const t of s.trick) if (eRank(t.c, s.trump, led) > eRank(best.c, s.trump, led)) best = t;
  s.tricks[best.s % 2]++; s.lastTrick = {cards: s.trick.slice(), w: best.s}; s.trick = []; s.turn = best.s;
  s.note = `${seatName(s, best.s)} took the trick.`;
  if (s.tricks[0] + s.tricks[1] === 5) {
    const mk = s.maker % 2, mt = s.tricks[mk];
    if (mt >= 3) { s.score[mk] += mt === 5 ? 2 : 1; s.note = mt === 5 ? `Team ${mk + 1} took all 5 tricks! +2` : `Team ${mk + 1} made it! +1`; }
    else { s.score[1 - mk] += 2; s.note = `Euchred! Team ${2 - mk} gets +2`; }
    if (s.score[0] >= 10 || s.score[1] >= 10) { s.phase = 'over'; s.win = s.score[0] >= 10 ? 0 : 1; }
    else { s.phase = 'handover'; s.turn = -1; s.handAt = Date.now(); }
  }
}
G.euchre = {
  name: 'Euchre', icon: '🃏', min: 4, max: 4, prefer: 'sq', bots: true, blurb: '4 players, 2 teams. First team to 10 points wins.',
  init(){ const st = {dealer: rnd(4), score: [0, 0], hands: ['', '', '', ''], trick: [], tricks: [0, 0], turn: -1}; return st; },
  start(st){ eDeal(st); },
  turnSeat(st){ return ['bid1', 'bid2', 'discard', 'play'].includes(st.phase) ? st.turn : -1; },
  team(st, i){ return `Team ${i % 2 + 1}`; },
  status(st, me){
    if (st.phase === 'wait') return 'Waiting for 4 players. Empty seats can be computer players.';
    if (st.phase === 'over') return `🏆 Team ${st.win + 1} wins the game! (${seatName(st, st.win)} & ${seatName(st, st.win + 2)})`;
    if (st.phase === 'handover') return esc(st.note) + ' Next hand coming…';
    const ts = st.turn, you = ts === me;
    const who = you ? 'You' : esc(seatName(st, ts));
    if (st.phase === 'bid1') return `${who}: order up ${SUIT[st.up[1]]} ${SUITNAME[st.up[1]]} or pass?`;
    if (st.phase === 'bid2') return `${who}: pick trump or pass?${ts === st.dealer ? ' (The dealer has to pick.)' : ''}`;
    if (st.phase === 'discard') return `${who}: ${you ? 'pick a card to throw away' : 'is throwing away a card'}.`;
    return you ? 'Your turn: play a card.' : `${who}'s turn.`;
  },
  view(st, me, ui){
    const tr = st.trump, seatAt = k => (Math.max(me, 0) + k) % 4;   // 0 = you (bottom), 1 = left, 2 = across, 3 = right
    const nameTag = i => `<div class="enm${st.turn === i && this.turnSeat(st) === i ? ' turn' : ''}${i % 2 ? ' t2' : ' t1'}">${esc(seatName(st, i))}${i === st.dealer ? ' <small>dealer</small>' : ''}${i === st.maker ? ' <small>called it</small>' : ''}</div>`;
    const played = i => { const t = st.trick.find(t => t.s === i); return t ? cardHTML(t.c, 'played') : ''; };
    const backs = i => { const n = handOf(st, i).length; return `<div class="backs">${'<span class="card back mini"></span>'.repeat(n)}</div>`; };
    let h = `<div class="etable">
      <div class="escore"><span class="t1">Team 1: <b>${st.score[0]}</b></span><span class="t2">Team 2: <b>${st.score[1]}</b></span>${tr ? `<span>Trump: <b class="${red(tr) ? 'redt' : ''}">${SUIT[tr]} ${SUITNAME[tr]}</b></span>` : ''}${st.phase === 'play' ? `<span>Tricks ${st.tricks[0]}–${st.tricks[1]}</span>` : ''}</div>
      <div class="epos top">${nameTag(seatAt(2))}${backs(seatAt(2))}</div>
      <div class="epos left">${nameTag(seatAt(1))}${backs(seatAt(1))}</div>
      <div class="epos right">${nameTag(seatAt(3))}${backs(seatAt(3))}</div>
      <div class="ecenter">
        ${['bid1', 'bid2'].includes(st.phase) || (st.phase === 'discard') ? `<div class="eup">${st.phase === 'bid1' || st.phase === 'discard' ? cardHTML(st.up) : '<span class="card back"></span>'}<small>${st.phase === 'bid2' ? 'turned down' : 'turned up'}</small></div>` : ''}
        <div class="etrick"><div class="p2">${played(seatAt(2))}</div><div class="p1">${played(seatAt(1))}</div><div class="p3">${played(seatAt(3))}</div><div class="p0">${played(seatAt(0))}</div></div>
      </div>
      <div class="epos bottom">${nameTag(seatAt(0))}</div></div>`;
    if (me >= 0) {
      const hand = handOf(st, me), myTurn = this.turnSeat(st) === me, legal = st.phase === 'play' && myTurn ? eLegal(hand, st) : st.phase === 'discard' && myTurn ? hand : [];
      const sorted = hand.slice().sort((a, b) => { const sa = effSuit(a, tr), sb = effSuit(b, tr); if (sa !== sb) return (sa === tr) - (sb === tr) || 'shdc'.indexOf(sa) - 'shdc'.indexOf(sb); return eRank(a, tr, sa) - eRank(b, tr, sb); });
      h += `<div class="hand">${sorted.map(cd => cardHTML(cd, legal.includes(cd) ? 'can' : (legal.length ? 'dim' : ''), `data-card="${cd}"`)).join('')}</div>`;
      if (myTurn && st.phase === 'bid1') h += `<div class="acts"><button type="button" class="go" data-act="order">${me === st.dealer ? 'Pick it up' : 'Order it up'} ${SUIT[st.up[1]]}</button><button type="button" data-act="pass">Pass</button></div>`;
      if (myTurn && st.phase === 'bid2') h += `<div class="acts">${[...'shdc'].filter(s => s !== st.up[1]).map(s => `<button type="button" class="go${red(s) ? ' redt' : ''}" data-act="call:${s}">${SUIT[s]} ${SUITNAME[s]}</button>`).join('')}${me !== st.dealer ? '<button type="button" data-act="pass">Pass</button>' : ''}</div>`;
    }
    if (st.lastTrick && st.phase === 'play' && !st.trick.length) h += `<div class="elast">Last trick: ${st.lastTrick.cards.map(t => cardHTML(t.c, 'mini')).join('')} → ${esc(seatName(st, st.lastTrick.w))}</div>`;
    return h;
  },
  act(st, me, a){
    if (this.turnSeat(st) !== me) return null;
    return s => this.doAct(s, me, a);
  },
  doAct(s, me, a){
    if (s.phase === 'bid1') {
      if (a === 'order') { s.trump = s.up[1]; s.maker = me; const h = handOf(s, s.dealer); h.push(s.up); setHand(s, s.dealer, h); s.phase = 'discard'; s.turn = s.dealer; s.note = `${seatName(s, me)} ordered up ${SUIT[s.trump]}.`; }
      else { s.passes++; s.note = `${seatName(s, me)} passed.`; if (s.passes >= 4) { s.phase = 'bid2'; s.passes = 0; } s.turn = (s.turn + 1) % 4; }
    } else if (s.phase === 'bid2') {
      if (a.startsWith('call:')) { s.trump = a.slice(5); s.maker = me; s.phase = 'play'; s.turn = (s.dealer + 1) % 4; s.note = `${seatName(s, me)} picked ${SUIT[s.trump]} ${SUITNAME[s.trump]}.`; }
      else if (me !== s.dealer) { s.turn = (s.turn + 1) % 4; s.note = `${seatName(s, me)} passed.`; }
    } else if (s.phase === 'discard' && a.startsWith('card:')) {
      const cd = a.slice(5), h = handOf(s, me).filter(x => x !== cd); setHand(s, me, h); s.phase = 'play'; s.turn = (s.dealer + 1) % 4;
    } else if (s.phase === 'play' && a.startsWith('card:')) {
      const cd = a.slice(5), h = handOf(s, me); if (!eLegal(h, s).includes(cd)) return;
      setHand(s, me, h.filter(x => x !== cd)); s.trick.push({s: me, c: cd}); eAfterTrick(s);
    }
  },
  click(st, me, ui, el){
    const cd = el.dataset.card, a = el.dataset.act;
    if (a) return this.act(st, me, a);
    if (cd) { if (this.turnSeat(st) !== me) { ui.toast('Wait for your turn!'); return null; }
      if (st.phase === 'play' && !eLegal(handOf(st, me), st).includes(cd)) { ui.toast('You have to follow the suit that was led!'); return null; }
      if (st.phase === 'play' || st.phase === 'discard') return this.act(st, me, 'card:' + cd); }
    return null;
  },
  bot(st, i){
    const h = handOf(st, i);
    if (st.phase === 'bid1') { const s = eStrength(h.concat(i === st.dealer ? [st.up] : []), st.up[1]); return x => this.doAct(x, i, s >= 4.2 ? 'order' : 'pass'); }
    if (st.phase === 'bid2') { let best = null, bs = 0; for (const su of 'shdc') if (su !== st.up[1]) { const s = eStrength(h, su); if (s > bs) { bs = s; best = su; } } return x => this.doAct(x, i, bs >= 4 || i === st.dealer ? 'call:' + best : 'pass'); }
    if (st.phase === 'discard') { const tr = st.trump; const c = h.slice().sort((a, b) => eRank(a, tr, effSuit(a, tr)) + (effSuit(a, tr) === tr ? 100 : 0) - eRank(b, tr, effSuit(b, tr)) - (effSuit(b, tr) === tr ? 100 : 0))[0]; return x => this.doAct(x, i, 'card:' + c); }
    if (st.phase === 'play') {
      const legal = eLegal(h, st), tr = st.trump;
      let pick;
      if (!st.trick.length) pick = legal.slice().sort((a, b) => eRank(b, tr, effSuit(b, tr)) - eRank(a, tr, effSuit(a, tr)))[0];
      else {
        const led = effSuit(st.trick[0].c, tr); let win = st.trick[0]; for (const t of st.trick) if (eRank(t.c, tr, led) > eRank(win.c, tr, led)) win = t;
        const byRank = legal.slice().sort((a, b) => eRank(a, tr, led) - eRank(b, tr, led));
        if (win.s % 2 === i % 2) pick = byRank[0];
        else pick = byRank.find(cd => eRank(cd, tr, led) > eRank(win.c, tr, led)) || byRank[0];
      }
      return x => this.doAct(x, i, 'card:' + pick);
    }
    return null;
  },
  between(st){ if (st.phase === 'handover' && Date.now() - (st.handAt || 0) > 3500) return s => { s.dealer = (s.dealer + 1) % 4; eDeal(s); }; return null; },
  mini(st){ return null; }, info(st){ return {trick: st.trick.length}; }
};

/* ======================= TEXAS HOLD'EM ======================= */
const PR = '23456789TJQKA';
function score5(cs){   // bigger is better: [category, ...tiebreak ranks]
  const r = cs.map(c => PR.indexOf(c[0])).sort((a, b) => b - a), su = cs.map(c => c[1]);
  const flush = su.every(s => s === su[0]);
  let uniq = [...new Set(r)], straight = 0;
  if (uniq.length === 5) { if (r[0] - r[4] === 4) straight = r[0]; else if (r[0] === 12 && r[1] === 3) straight = 3; }
  const cnt = {}; for (const x of r) cnt[x] = (cnt[x] || 0) + 1;
  const groups = Object.entries(cnt).map(([k, v]) => [v, +k]).sort((a, b) => b[0] - a[0] || b[1] - a[1]);
  const g = groups.map(x => x[1]);
  if (straight && flush) return [8, straight];
  if (groups[0][0] === 4) return [7, ...g];
  if (groups[0][0] === 3 && groups[1][0] === 2) return [6, ...g];
  if (flush) return [5, ...r];
  if (straight) return [4, straight];
  if (groups[0][0] === 3) return [3, ...g];
  if (groups[0][0] === 2 && groups[1][0] === 2) return [2, ...g];
  if (groups[0][0] === 2) return [1, ...g];
  return [0, ...r];
}
const cmp = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) { const d = (a[i] || 0) - (b[i] || 0); if (d) return d; } return 0; };
function best7(cs){   // the best 5-card hand out of 5, 6 or 7 cards
  let best = null; const n = cs.length;
  const pick = (start, chosen) => { if (chosen.length === 5) { const sc = score5(chosen); if (!best || cmp(sc, best) > 0) best = sc; return; } for (let i = start; i <= n - (5 - chosen.length); i++) pick(i + 1, chosen.concat([cs[i]])); };
  pick(0, []); return best;
}
const HANDNAME = ['High card', 'Pair', 'Two pairs', 'Three of a kind', 'Straight', 'Flush', 'Full house', 'Four of a kind', 'Straight flush'];
const BB = 20, START = 1000;
const hp = (st, i) => st.cards[i] ? st.cards[i].split(',') : [];
const inHand = (st, i) => !!st.cards[i] && !st.folded[i];
const canAct = (st, i) => inHand(st, i) && st.chips[i] > 0;
function hNext(st, i){ const n = st.seats.length; for (let k = 1; k <= n; k++) { const j = (i + k) % n; if (canAct(st, j)) return j; } return -1; }
function hDeal(s){
  const n = s.seats.length;
  for (let i = 0; i < n; i++) { if (s.seats[i] && s.seats[i].leaving) s.seats[i] = null; if (!s.seats[i]) s.chips[i] = 0; else if (s.seats[i].fresh) { s.chips[i] = START; delete s.seats[i].fresh; } }
  const live = [...Array(n).keys()].filter(i => s.seats[i] && s.chips[i] > 0);
  if (live.length < 2) { s.phase = 'wait'; s.note = 'Waiting for at least 2 players with chips.'; return; }
  const deck = shuffle([...'shdc'].flatMap(su => [...PR].map(r => r + su)));
  s.deck = deck.join(','); s.board = ''; s.cards = Array(n).fill(''); s.folded = Array(n).fill(false); s.bet = Array(n).fill(0); s.put = Array(n).fill(0); s.acted = Array(n).fill(false); s.win = null; s.shown = null;
  let k = 0; for (const i of live) { s.cards[i] = deck[k] + ',' + deck[k + 1]; k += 2; } s.deck = deck.slice(k).join(',');
  let d = s.dealer; do { d = (d + 1) % n; } while (!live.includes(d)); s.dealer = d;
  const nextLive = i => { do { i = (i + 1) % n; } while (!live.includes(i)); return i; };
  const sb = live.length === 2 ? d : nextLive(d), bb = nextLive(sb);
  const post = (i, amt) => { const a = Math.min(amt, s.chips[i]); s.chips[i] -= a; s.bet[i] += a; s.put[i] += a; };
  post(sb, BB / 2); post(bb, BB); s.curBet = BB; s.minRaise = BB; s.phase = 'pre'; s.hand = (s.hand || 0) + 1;
  s.turn = hNext(s, bb); s.note = `Hand ${s.hand}. ${seatName(s, sb)} and ${seatName(s, bb)} put in the blinds.`;
  if (s.turn < 0 || hDone(s)) hAdvance(s);
}
function hDone(s){   // betting round over?
  const live = s.seats.map((_, i) => i).filter(i => inHand(s, i));
  if (live.length <= 1) return true;
  const acting = live.filter(i => s.chips[i] > 0);
  if (!acting.length) return true;
  if (acting.length === 1 && s.bet[acting[0]] >= s.curBet) return true;
  return acting.every(i => s.acted[i] && s.bet[i] === s.curBet);
}
function hAdvance(s){
  const live = s.seats.map((_, i) => i).filter(i => inHand(s, i));
  if (live.length === 1) { const w = live[0], pot = s.put.reduce((a, b) => a + b, 0); s.chips[w] += pot; s.win = [{s: w, amt: pot}]; s.phase = 'show'; s.showAt = Date.now(); s.note = `${seatName(s, w)} wins ${pot} chips!`; s.turn = -1; return; }
  const deck = s.deck.split(','), board = s.board ? s.board.split(',') : [];
  if (s.phase === 'river') return hShowdown(s);
  const take = s.phase === 'pre' ? 3 : 1; board.push(...deck.splice(0, take)); s.board = board.join(','); s.deck = deck.join(',');
  s.phase = {pre: 'flop', flop: 'turn', turn: 'river'}[s.phase];
  s.bet = s.bet.map(() => 0); s.acted = s.acted.map(() => false); s.curBet = 0; s.minRaise = BB;
  s.turn = hNext(s, s.dealer);
  if (s.turn < 0 || live.filter(i => s.chips[i] > 0).length <= 1) { s.turn = -1; s.runout = true; }   // everyone is all in: just deal the rest
}
function hShowdown(s){
  const n = s.seats.length, live = [...Array(n).keys()].filter(i => inHand(s, i)), board = s.board.split(',');
  const sc = {}; for (const i of live) sc[i] = best7(hp(s, i).concat(board));
  const levels = [...new Set(s.put.filter(x => x > 0))].sort((a, b) => a - b);
  let prev = 0; const won = {};
  for (const lv of levels) {
    const pot = s.put.reduce((t, p) => t + Math.max(0, Math.min(p, lv) - prev), 0);
    const elig = live.filter(i => s.put[i] >= lv);
    if (elig.length && pot) { let best = null; for (const i of elig) if (!best || cmp(sc[i], sc[best[0]]) > 0) best = [i]; else if (cmp(sc[i], sc[best[0]]) === 0) best.push(i);
      const share = Math.floor(pot / best.length); best.forEach((i, k) => { won[i] = (won[i] || 0) + share + (k === 0 ? pot - share * best.length : 0); }); }
    prev = lv;
  }
  for (const [i, a] of Object.entries(won)) s.chips[i] += a;
  s.win = Object.entries(won).map(([i, a]) => ({s: +i, amt: a, h: HANDNAME[sc[i][0]]}));
  s.shown = live; s.phase = 'show'; s.showAt = Date.now(); s.turn = -1; s.runout = false;
  s.note = s.win.map(w => `${seatName(s, w.s)} wins ${w.amt} with ${w.h}`).join(' · ');
}
function hAct(s, i, a, amt){
  if (s.turn !== i) return;
  const toCall = s.curBet - s.bet[i];
  const put = x => { x = Math.min(x, s.chips[i]); s.chips[i] -= x; s.bet[i] += x; s.put[i] += x; };
  if (a === 'fold') { s.folded[i] = true; s.note = `${seatName(s, i)} folded.`; }
  else if (a === 'call') { put(toCall); s.note = toCall > 0 ? `${seatName(s, i)} called ${toCall}.` : `${seatName(s, i)} checked.`; }
  else if (a === 'raise' || a === 'allin') {
    const target = a === 'allin' ? s.bet[i] + s.chips[i] : Math.max(amt, s.curBet + s.minRaise);
    const before = s.curBet; put(target - s.bet[i]);
    if (s.bet[i] > before) { if (s.bet[i] - before >= s.minRaise) s.minRaise = s.bet[i] - before; s.curBet = s.bet[i]; s.acted = s.acted.map((v, j) => j === i ? v : false); }
    s.note = s.chips[i] === 0 ? `${seatName(s, i)} is ALL IN!` : `${seatName(s, i)} raised to ${s.bet[i]}.`;
  }
  s.acted[i] = true;
  if (hDone(s)) hAdvance(s); else s.turn = hNext(s, i);
}
function hBotStrength(s, i){
  const h = hp(s, i), board = s.board ? s.board.split(',') : [];
  if (!board.length) { const a = PR.indexOf(h[0][0]), b = PR.indexOf(h[1][0]); let v = (a + b) / 24; if (a === b) v += .45; if (h[0][1] === h[1][1]) v += .08; return Math.min(1, v); }
  const sc = best7(h.concat(board)); return Math.min(1, sc[0] / 5 + (sc[1] || 0) / 60);
}
G.holdem = {
  name: "Texas Hold'em", icon: '🎰', min: 2, max: 6, prefer: 'round', bots: true, chips: true, blurb: 'Everyone starts with 1,000 chips. Best hand wins the pot!',
  init(seats){ const n = seats; return {chips: Array(n).fill(START), cards: Array(n).fill(''), folded: Array(n).fill(false), bet: Array(n).fill(0), put: Array(n).fill(0), acted: Array(n).fill(false), board: '', deck: '', dealer: rnd(n), turn: -1, curBet: 0, minRaise: BB, hand: 0}; },
  start(st){ for (let i = 0; i < st.seats.length; i++) if (st.seats[i]) { st.chips[i] = START; delete st.seats[i].fresh; } hDeal(st); },
  turnSeat(st){ return ['pre', 'flop', 'turn', 'river'].includes(st.phase) ? st.turn : -1; },
  status(st, me){
    if (st.phase === 'wait') return st.hand ? esc(st.note || 'Waiting for players…') : 'Waiting for players. Start when everyone is sitting down.';
    if (st.phase === 'show') return '🏆 ' + esc(st.note);
    const ts = st.turn; if (ts < 0) return 'Dealing…';
    const toCall = st.curBet - st.bet[ts];
    return ts === me ? `Your turn. ${toCall > 0 ? `${toCall} to call.` : 'You can check.'}` : `${esc(seatName(st, ts))} is thinking…`;
  },
  view(st, me, ui){
    const n = st.seats.length, board = st.board ? st.board.split(',') : [], pot = st.put.reduce((a, b) => a + b, 0);
    let h = `<div class="ptable"><div class="pboard">${[0, 1, 2, 3, 4].map(k => board[k] ? cardHTML(board[k]) : '<span class="card slot"></span>').join('')}</div><div class="ppot">Pot: <b>${pot}</b></div></div><div class="pseats">`;
    for (let k = 0; k < n; k++) {
      const i = (Math.max(me, 0) + k) % n, s = st.seats[i]; if (!s) continue;
      const showCards = i === me || (st.shown && st.shown.includes(i));
      const won = st.win && st.win.find(w => w.s === i);
      h += `<div class="pseat${st.turn === i && this.turnSeat(st) === i ? ' turn' : ''}${st.folded[i] ? ' folded' : ''}${won ? ' won' : ''}${i === me ? ' me' : ''}">
        <div class="pn">${esc(s.name)}${i === st.dealer ? ' <span class="dbtn">D</span>' : ''}</div>
        <div class="pc">${st.cards[i] ? (showCards ? hp(st, i).map(cd => cardHTML(cd, 'mini')).join('') : '<span class="card back mini"></span><span class="card back mini"></span>') : '<small>sitting out</small>'}</div>
        <div class="pch">🪙 ${st.chips[i]}${st.bet[i] ? ` <span class="pbet">bet ${st.bet[i]}</span>` : ''}${st.folded[i] ? ' <small>folded</small>' : ''}${won ? ` <b class="pwon">+${won.amt}</b>` : ''}</div></div>`;
    }
    h += '</div>';
    if (me >= 0 && this.turnSeat(st) === me) {
      const toCall = st.curBet - st.bet[me], chips = st.chips[me], minTo = st.curBet + st.minRaise, maxTo = st.bet[me] + chips;
      const r = Math.min(maxTo, Math.max(minTo, ui.raise || minTo));
      h += `<div class="acts poker"><button type="button" data-act="fold">Fold</button><button type="button" class="go" data-act="call">${toCall > 0 ? `Call ${Math.min(toCall, chips)}` : 'Check'}</button>`;
      if (maxTo > st.curBet) h += maxTo > minTo ? `<span class="rz"><button type="button" data-rz="-1">−</button><b>${r}</b><button type="button" data-rz="1">+</button></span><button type="button" class="go raise" data-act="raise">${st.curBet ? `Raise to ${r}` : `Bet ${r}`}</button><button type="button" class="allin" data-act="allin">All in (${maxTo})</button>` : `<button type="button" class="allin" data-act="allin">All in (${maxTo})</button>`;
      h += '</div>';
    }
    if (me >= 0 && st.seats[me] && st.chips[me] <= 0 && ['wait', 'show'].includes(st.phase)) h += '<div class="acts"><button type="button" class="go" data-act="rebuy">🪙 Get 1,000 more chips</button></div>';
    return h;
  },
  click(st, me, ui, el){
    if (el.dataset.rz) { const minTo = st.curBet + st.minRaise, maxTo = st.bet[me] + st.chips[me]; ui.raise = Math.min(maxTo, Math.max(minTo, (ui.raise || minTo) + (+el.dataset.rz) * (st.curBet >= 200 ? 50 : 20))); ui.redraw(); return null; }
    const a = el.dataset.act; if (!a) return null;
    if (a === 'rebuy') return s => { s.chips[me] = START; s.note = `${seatName(s, me)} got 1,000 more chips.`; };
    if (this.turnSeat(st) !== me) return null;
    const amt = ui.raise; ui.raise = 0;
    return s => hAct(s, me, a, Math.max(amt || 0, s.curBet + s.minRaise));
  },
  bot(st, i){
    const v = hBotStrength(st, i), toCall = st.curBet - st.bet[i], r = Math.random();
    let a = 'call', amt = 0;
    if (toCall > 0 && v < .35 && toCall > BB && r > .2) a = 'fold';
    else if (v > .7 && r > .4) { a = 'raise'; amt = st.curBet + Math.max(st.minRaise, BB * (2 + rnd(3))); }
    else if (toCall > st.chips[i] * .5 && v < .6) a = 'fold';
    return s => hAct(s, i, a, amt);
  },
  between(st){
    if (st.runout && st.phase !== 'show') return s => { hAdvance(s); };
    if (st.phase === 'show' && Date.now() - (st.showAt || 0) > 5000) return s => { if (s.seats.some((x, i) => x && x.bot && s.chips[i] <= 0)) s.seats.forEach((x, i) => { if (x && x.bot && s.chips[i] <= 0) s.chips[i] = START; }); hDeal(s); };
    return null;
  },
  info(st){ return {board: st.board ? st.board.split(',').length : 0}; }
};

/* ======================= shared table rules ======================= */
window.GAMES = G;
window.GAME_KINDS = ['chess', 'checkers', 'euchre', 'holdem'];
window.BOT_NAMES = BOT_NAMES;
window.cardHTML = cardHTML;
/* how many game seats a table gives this game, and which chair each one uses */
window.gameSeats = (kind, table) => {
  const n = table.seats.length, gm = G[kind];
  if (gm.max === 2) return n === 6 ? [0, 3] : [0, 2];
  if (kind === 'euchre') return n === 6 ? [0, 1, 3, 4] : [0, 1, 2, 3];
  return [...Array(Math.min(n, gm.max)).keys()];
};
/* can someone sit down in this game now? returns the seat number or -1 */
window.openSeat = st => {
  const gm = G[st.kind];
  if (st.phase === 'over') return -1;
  for (let i = 0; i < st.seats.length; i++) if (!st.seats[i]) { if (gm.max === 2 && st.phase !== 'wait') return -1; return i; }
  if (gm.bots) for (let i = 0; i < st.seats.length; i++) if (st.seats[i] && st.seats[i].bot) return i;   // a person can take a computer player's seat
  return -1;
};
window.newGame = (kind, table, me, gid) => {
  const gm = G[kind], chairs = window.gameSeats(kind, table);
  const st = Object.assign(gm.init(chairs.length), {kind, gid, table: table.id, chairs, seats: chairs.map(() => null), phase: 'wait', host: me.pid, made: Date.now()});
  st.seats[0] = {pid: me.pid, name: me.name};
  return st;
};
window.startGame = (st, withBots) => {
  const gm = G[st.kind];
  if (withBots) { let k = 0; st.seats = st.seats.map(s => s || {bot: true, name: BOT_NAMES[k++ % BOT_NAMES.length]}); }
  if (st.seats.filter(Boolean).length < gm.min) return false;
  st.phase = 'play';
  if (gm.start) gm.start(st);
  return true;
};
/* a person gets up from the table */
window.leaveGame = (s, seat) => {
  const nm = s.seats[seat] ? s.seats[seat].name : 'Someone';
  if (s.phase === 'wait' || s.phase === 'over') s.seats[seat] = null;
  else if (s.kind === 'euchre') s.seats[seat] = {bot: true, name: 'Bot for ' + nm};
  else if (s.kind === 'holdem') { if (s.cards[seat] && !s.folded[seat]) { if (s.turn === seat && ['pre', 'flop', 'turn', 'river'].includes(s.phase)) hAct(s, seat, 'fold'); else s.folded[seat] = true; } s.seats[seat] = Object.assign({}, s.seats[seat], {leaving: true});
    if (['pre', 'flop', 'turn', 'river'].includes(s.phase) && hDone(s)) hAdvance(s); }
  else { s.win = s.kind === 'chess' ? (seat === 0 ? 'b' : 'w') : (seat === 0 ? 'b' : 'r'); s.phase = 'over'; }
  s.note = `${nm} left the table.`;
};
window.esc = esc;
})();
