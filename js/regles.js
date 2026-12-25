// Règles du jeu : partie, niveaux, progression, équipement, mémoire des mots
const ETAPES = ['mots', 'combat', 'mission', 'mots', 'combat', 'doc', 'combat', 'boss'];
const NB = ETAPES.length, GRAM = { 1: 0, 4: 1, 6: 2 }; // point de grammaire travaillé dans chaque combat
let E = null; // la partie en cours

const PARTIE = {
  neuve: (id, classe) => ({ v: 1, id, classe, visite: id.startsWith('visite'), nom: '', a: { p: 2, c: 0, ch: 0, h: 0, v: '#e8472f', k: 'rouge', l: 0 }, dep: 'gci', xp: 0, bo: 0, lv: { casque: 0, gants: 0, cle: 0, lampe: 0, bottes: 0, gourde: 0 }, mods: [], u: {}, m: {}, err: {}, ronde: '', eq: { sem: lundi(), eau: 0, deg: 0, jour: '', essais: 0, tot: 0 }, mot: '', lang: 'km', son: true, mus: false, vu: {}, jr: [], pal: 0 }),
  sauve() { if (E) SERVEUR.sauve(E.id, E); },
};
const classe = () => CLASSES[E.classe];
const unites = () => classe().u;                                   // [[unité, date], …]
const nbU = () => unites().length;
const chapitre = i => HIST.chapitres[i === nbU() - 1 ? 9 : i];     // la dernière unité mène toujours au Cœur de la Machine
const salle = i => i === nbU() - 1 ? 10 : i + 1;
const suivi = k => E.u[k] || (E.u[k] = { e: Array(NB).fill(0), fini: false });
const etape = k => { const n = suivi(k).e.findIndex(x => !x); return n < 0 ? NB : n; };
const finie = i => !!unites()[i] && suivi(unites()[i][0]).fini;
const nbFinies = () => unites().filter((_, i) => finie(i)).length;
const ouverte = i => E.visite || i === 0 || finie(i - 1) || unites()[i][1] <= iso();
const enCours = () => { const i = unites().findIndex((_, x) => !finie(x)); return i < 0 ? nbU() - 1 : i; };
const classeEst = () => { let r = 0; unites().forEach((u, i) => { if (u[1] <= iso()) r = i; }); return r; };
const etoilesDe = k => suivi(k).e.reduce((a, b) => a + b, 0);

const seuil = n => 80 + 20 * n;                                     // expérience pour passer du niveau n au suivant
function niveau(xp = E.xp) { let n = 1, r = xp; while (r >= seuil(n)) { r -= seuil(n); n++; } return { n, r, s: seuil(n), p: r / seuil(n) }; }
const grade = () => { const f = nbFinies() >= nbU() ? 99 : nbFinies(); return [...GRADES].reverse().find(g => f >= g[0]); };
const dept = () => DEPT.find(d => d[0] === E.dep) || DEPT[0];
const mod = k => E.mods.includes(k);
const PRIX = [30, 60, 100, 150, 220];                               // boulons pour monter une pièce d'équipement
const coeursMax = () => 4 + Math.floor(E.lv.casque / 2) + (mod('gilet') ? 1 : 0);
const force = () => 1 + .08 * E.lv.gants;
const energieDepart = () => (E.lv.cle >= 2 ? 1 : 0) + (E.lv.cle >= 4 ? 1 : 0) + (mod('cafe') ? 1 : 0);

function gagne({ xp = 0, bo = 0, eau = 0 }) { // applique les bonus et renvoie ce qui a vraiment été gagné
  const av = niveau().n, g = { xp: Math.round(xp * (1 + .1 * E.lv.lampe + (E.pal >= 3 ? .1 : 0))), bo: Math.round(bo * (1 + .1 * E.lv.bottes + (mod('poche') ? .25 : 0))), eau: Math.round(eau * (1 + .1 * E.lv.gourde + (mod('esprit') ? .25 : 0))) };
  SERVEUR.equipe(E); E.xp += g.xp; E.bo += g.bo; E.eq.eau += g.eau; E.eq.tot += g.eau; g.niv = niveau().n > av ? niveau().n : 0; PARTIE.sauve(); return g;
}
function valide(k, i, et) { // une étape est terminée
  const s = suivi(k), neuf = !s.e[i]; s.e[i] = Math.max(s.e[i], et); if (i === NB - 1 && !s.fini) { s.fini = true; journal('gardien', chapitre(unites().findIndex(u => u[0] === k)).l); } PARTIE.sauve(); return neuf;
}
const journal = (quoi, x) => { E.jr.unshift({ q: quoi, x, d: iso() }); E.jr.length = Math.min(E.jr.length, 12); };

/* ---- mémoire des mots : cinq boîtes, de plus en plus espacées ---- */
const ECART = [0, 1, 3, 7, 16, 35];
const motDe = id => { const [k, i] = id.split(':'); return U[k] && unite(k).mots[+i]; };
function note(id, ok) { if (!motDe(id || '')) return; const m = E.m[id] || [0, '']; const b = ok ? Math.min(5, m[0] + 1) : Math.max(1, m[0] - 1), d = new Date(); d.setDate(d.getDate() + (ok ? ECART[b] : 0)); E.m[id] = [b, iso(d)]; }

const aRevoir = () => Object.entries(E.m).filter(([id, m]) => m[1] <= iso() && motDe(id)).sort((a, b) => a[1][0] - b[1][0] || (a[1][1] < b[1][1] ? -1 : 1)).map(([id]) => id);
const motsVus = () => Object.keys(E.m).filter(motDe);

/* ---- fabrique de questions ---- */
const type = g => g === 'm' || g === 'f' ? 'n' : g;
function autres(m, u, n = 2) { const l = u.mots.filter(x => x.i !== m.i && x.km !== m.km), p = l.filter(x => type(x.genre) === type(m.genre)); return [...melange(p), ...melange(l.filter(x => !p.includes(x)))].slice(0, n); }
const qMot = (m, u, t = tire(['fr', 'km', 'ecoute'], 1)[0], n = 2) => { const a = autres(m, u, n); return { type: t, mot: m, u: u.k, voix: m.voix, bon: t === 'fr' ? m.fr : m.km, faux: a.map(x => t === 'fr' ? x.fr : x.km) }; };
const qTrou = (x, u) => ({ ...x, u: u.k });
const qOrdre = (p, u) => { const fin = (p.fr.match(/\s*[.!?…]+$/) || [''])[0], j = p.fr.slice(0, p.fr.length - fin.length).split(/\s+/).reduce((a, w) => { if (/^[?!;:»]$/.test(w) && a.length) a[a.length - 1] += '\u00a0' + w; else if (w === '«') a.push('«\u00a0'); else if (a.length && a[a.length - 1] === '«\u00a0') a[a.length - 1] += w; else a.push(w); return a; }, []); return { type: 'ordre', u: u.k, voix: p.voix, km: p.km, fr: p.fr, jetons: j, fin }; };
function pourCombat(u, g) { // six phrases du point de grammaire, trois mots, une ou deux phrases à construire
  const r = u.regles[g], m = tire(g === 0 ? u.mots.slice(0, 9) : u.mots, 3), t = melange(['fr', 'ecoute', 'km']), a = melange(r.items).map(x => qTrou(x, u)), b = m.map((x, i) => qMot(x, u, t[i])), c = [[0], [1, 2], [3]][g].map(i => qOrdre(u.phrases[i], u));
  return [a[0], a[1], b[0], a[2], c[0], a[3], b[1], a[4], ...(c[1] ? [c[1]] : []), b[2], a[5]];
}
function pourGardien(u) { // questions nouvelles + phrases jamais construites + mots de toute l'unité
  const g = melange(u.gardien).map(x => qTrou(x, u)), p = melange(u.phrases.slice(4)).map(x => qOrdre(x, u)), m = tire(u.mots, 5).map((x, i) => qMot(x, u, i % 2 ? 'fr' : 'ecoute'));
  return { suite: [g[0], m[0], g[1], m[1], g[2], p[0], g[3], m[2], g[4], p[1], g[5], m[3], m[4]], briseurs: [p[2], p[3], ...tire(u.mots, 2).map(x => qMot(x, u, 'ecoute'))] };
}
/* ---- mot de la séance : le même pour toute la classe, change à chaque cours ---- */
function motSeance(cl, date) {
  const l = CLASSES[cl].u, k = (l.filter(x => x[1] <= date).pop() || l[0])[0], m = unite(k).mots.filter(x => type(x.genre) === 'n' && simple(x.fr).length < 13 && !/ /.test(x.fr.replace(/^(le|la|les) /, '')));
  const i = Math.max(0, SEANCES[cl.slice(0, 2)].filter(d => d <= date).length - 1); return m[(i + graine(cl) % 97) % m.length];
}

/* ---- les outils s'ouvrent peu à peu ; chacun est annoncé une fois ---- */
const SEUILS = { ronde: 1, mot: 1, baray: 2, atelier: 2, raid: 3 };
const pasFaits = () => Object.values(E.u).reduce((a, x) => a + x.e.filter(Boolean).length, 0);
const libre = k => E.visite || pasFaits() >= (SEUILS[k] || 0);
const nouveau = () => E.visite ? null : Object.keys(SEUILS).find(k => libre(k) && !E.vu['n_' + k]);
