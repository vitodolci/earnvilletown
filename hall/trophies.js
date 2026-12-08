/* Dolski Hall trophies: who won the most of each game this week.
   Used by both Dolski Hall and EarnVille Town, so a win counts wherever it happens.

   Each hall keeps a weekly tally per player at live/<hall's family>/towns/trophies/players/<player's town>
   (the same place the hall's live players are kept, so the hall's family and its friends can see it,
   and only the winner can add to their own tally). The week starts Monday; old weeks are simply ignored. */
(() => {
'use strict';
const T = window.EVTrophy = {};
T.KINDS = ['chess', 'checkers', 'tictac', 'euchre', 'holdem'];
T.NAMES = {chess: 'Chess', checkers: 'Checkers', tictac: 'Tic-Tac-Toe', euchre: 'Euchre', holdem: "Texas Hold'em"};
T.ICONS = {chess: '♟️', checkers: '🔴', tictac: '❌', euchre: '🃏', holdem: '🎰'};
T.WHAT = {holdem: 'pots won'};   // every other game counts games won
/* this week's Monday, as YYYY-MM-DD in the player's own time zone */
T.week = (d = new Date()) => { const m = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7)); return m.getFullYear() + '-' + String(m.getMonth() + 1).padStart(2, '0') + '-' + String(m.getDate()).padStart(2, '0'); };
const db = () => firebase.firestore();
const ref = (host, kid) => db().doc('live/' + host + '/towns/trophies/players/' + kid);
/* Count a win. kid: the winner's town id, name: their name, hosts: every hall it counts for. Each win is counted once (key). */
T.record = async (kind, kid, name, hosts, key) => {
  if (!T.KINDS.includes(kind) || !kid || !firebase.auth || !firebase.auth().currentUser) return;
  const uid = firebase.auth().currentUser.uid, seenKey = 'evtrophy-seen';
  try { const seen = JSON.parse(localStorage.getItem(seenKey) || '[]'); if (key) { if (seen.includes(key)) return; seen.push(key); localStorage.setItem(seenKey, JSON.stringify(seen.slice(-200))); } } catch (e) {}
  const wk = T.week();
  for (const host of [...new Set(hosts.filter(Boolean))]) {
    try {
      await db().runTransaction(async tx => {
        const r = ref(host, kid), snap = await tx.get(r), old = snap.exists ? snap.data() : {};
        const sc = old.score && old.score.wk === wk ? old.score : {wk, w: {}};
        sc.w[kind] = (sc.w[kind] || 0) + 1;
        tx.set(r, {uid, name: String(name || 'Player').slice(0, 40), role: 'trophy', score: sc, at: Date.now()});
      });
    } catch (e) { console.warn('trophy', host, e && e.code); }
  }
};
/* this week's tallies in one hall: [{kid, name, w: {chess: 3, ...}}] */
T.listen = (host, cb) => db().collection('live/' + host + '/towns/trophies/players').onSnapshot(s => {
  const wk = T.week();
  cb(s.docs.map(d => ({kid: d.id, d: d.data()})).filter(x => x.d.score && x.d.score.wk === wk && x.d.score.w).map(x => ({kid: x.kid, name: x.d.name, w: x.d.score.w})));
}, e => console.warn('trophies', e && e.code));
/* the leaders for one game: top players, most wins first */
T.top = (list, kind, n = 3) => list.filter(p => (p.w[kind] || 0) > 0).sort((a, b) => b.w[kind] - a.w[kind] || String(a.name).localeCompare(String(b.name))).slice(0, n).map(p => ({name: p.name, n: p.w[kind]}));
})();
