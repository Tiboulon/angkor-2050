// Petits outils partagés
const $ = (s, z = document) => z.querySelector(s), $$ = (s, z = document) => [...z.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nb = s => String(s).replace(/ ([!?;:%»$])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); // espaces insécables à la française
const ic = (k, c = '') => `<svg class="i ${c}" viewBox="0 0 512 512" aria-hidden="true">${ICO[k] || ''}</svg>`;
const melange = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
const tire = (a, n) => melange(a).slice(0, n);
const attend = ms => new Promise(r => setTimeout(r, ms));
const borne = (x, a, b) => Math.max(a, Math.min(b, x));
const iso = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const lundi = (d = new Date()) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() - (d.getDay() + 6) % 7); return iso(x); };
const graine = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }; // nombre stable tiré d'un texte
const MOIS_KM = ['មករា', 'កុម្ភៈ', 'មីនា', 'មេសា', 'ឧសភា', 'មិថុនា', 'កក្កដា', 'សីហា', 'កញ្ញា', 'តុលា', 'វិច្ឆិកា', 'ធ្នូ'];
const MOIS_FR = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const simple = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/[’']/g, "'").replace(/^(le|la|les|l'|un|une|des)\s*/, '').replace(/[^a-z0-9]/g, '');

// Empreinte SHA-256 (sans dépendance : fonctionne aussi hors connexion)
function sha256(t) {
  const K = [], H = []; let n = 0; const fr = x => ((x - Math.floor(x)) * 4294967296) | 0;
  for (let p = 2; n < 64; p++) { let ok = 1; for (let i = 2; i * i <= p; i++) if (p % i === 0) { ok = 0; break; } if (ok) { if (n < 8) H[n] = fr(Math.pow(p, 1 / 2)); K[n++] = fr(Math.pow(p, 1 / 3)); } }
  const b = [...new TextEncoder().encode(t)], l = b.length * 8; b.push(128); while (b.length % 64 !== 56) b.push(0); for (let i = 7; i >= 0; i--) b.push(Math.floor(l / 2 ** (8 * i)) & 255);
  const r = (x, k) => (x >>> k) | (x << (32 - k));
  for (let o = 0; o < b.length; o += 64) {
    const w = []; for (let i = 0; i < 16; i++) w[i] = (b[o + 4 * i] << 24) | (b[o + 4 * i + 1] << 16) | (b[o + 4 * i + 2] << 8) | b[o + 4 * i + 3];
    for (let i = 16; i < 64; i++) w[i] = (w[i - 16] + (r(w[i - 15], 7) ^ r(w[i - 15], 18) ^ (w[i - 15] >>> 3)) + w[i - 7] + (r(w[i - 2], 17) ^ r(w[i - 2], 19) ^ (w[i - 2] >>> 10))) | 0;
    let [A, B, C, D, E, F, G, I] = H;
    for (let i = 0; i < 64; i++) { const x = (I + (r(E, 6) ^ r(E, 11) ^ r(E, 25)) + ((E & F) ^ (~E & G)) + K[i] + w[i]) | 0, y = ((r(A, 2) ^ r(A, 13) ^ r(A, 22)) + ((A & B) ^ (A & C) ^ (B & C))) | 0; I = G; G = F; F = E; E = (D + x) | 0; D = C; C = B; B = A; A = (x + y) | 0; }
    [A, B, C, D, E, F, G, I].forEach((v, i) => H[i] = (H[i] + v) | 0);
  }
  return H.map(x => (x >>> 0).toString(16).padStart(8, '0')).join('');
}

/* ---- langue ---- */
const LG = { v: 'km' };
const K = () => LG.v === 'km' ? 0 : 1;
const T = k => { const x = TX[k]; if (!x) return k; return x[K()]; };                       // une seule langue
const D = p => `<span lang="${K() ? 'fr' : 'km'}">${nb(p[K()])}</span>`;                      // [khmer, français] -> la langue choisie
const TT = k => `<b lang="${K() ? 'fr' : 'km'}">${nb(TX[k][K()])}</b>`;                       // un bouton
// La règle : l'interface dans une seule langue, celle choisie ; le français du cours toujours dans la même étiquette, dans les deux langues.
const COURS = t => `<span class="cours" lang="fr">${esc(nb(t))}</span>`;
const LECON = u => COURS(`Prêt-à-parler ${u.vol}, unité ${u.num} : ${u.titre}`);
const dateL = s => { const [a, m, j] = s.split('-').map(Number); return K() ? `${j === 1 ? '1er' : j} ${MOIS_FR[m - 1]}` : `ថ្ងៃទី ${j} ${MOIS_KM[m - 1]}`; };

/* ---- unités : texte brut -> objets ---- */
const UNITE = {};
const ADJ = new Set('propre|cher|libre|obligatoire|célèbre|fier|célibataire|sobre|vulgaire|pire|hier|c’est-à-dire'.split('|')), VERBE = new Set(['s’en vouloir', 'en avoir assez de', 'avoir du mal à']);
const FEM = new Set('eau|application|entrée|addition|assiette|armoire|île|équipe|enfance|école|époque|ordonnance|ombre|université|entreprise|expérience|œuvre|exposition|inondation|énergie|autoroute|opportunité|enquête|intelligence artificielle|association|égalité|amitié|habitude|émission|apparence|inégalité|lunettes|frites|chaussures|billes|études|fouilles|bonnes manières'.split('|')); // genre des noms en l’ et les
const genre = fr => { const n = fr.replace(/^(les |l’|le |la |un |une |des )/, ''); if (/^(le |un )/.test(fr)) return 'm'; if (/^(la |une )/.test(fr)) return 'f'; if (/^(les |l’|des )/.test(fr)) return FEM.has(n) ? 'f' : 'm'; if (VERBE.has(fr)) return 'v'; if (ADJ.has(fr)) return 'a'; const t = fr.split(' '); return /(er|ir|re|oir)$/.test(t[0] === 'se' ? t[1] : t[0]) ? 'v' : 'a'; };
function unite(k) {
  if (UNITE[k]) return UNITE[k];
  const d = U[k], L = s => s.trim().split('\n').map(x => x.trim()).filter(Boolean);
  const trou = (x, voix, r) => { const [p, ...f] = x.split('|'), m = p.match(/^([^{]*)\{([^}]+)\}(.*)$/); return { type: 'trou', av: m[1], bon: m[2], ap: /’$/.test(m[2]) ? m[3].trimStart() : m[3], faux: f, voix, regle: r }; };
  const [vol, num] = k.split('-').map(Number);
  return UNITE[k] = {
    k, vol, num, titre: d.t, projet: [d.pk, d.p], pnj: d.n, femme: d.b === 'f',
    mots: L(d.l).map((x, i) => { const [fr, km] = x.split('|'); return { fr, km, i, voix: 'w' + i, id: k + ':' + i, genre: genre(fr) }; }),
    regles: d.g.map((g, i) => ({ i, t: g.t, k: g.k, items: L(g.q).map((x, n) => trou(x, `g${i}_${n}`, i)) })),
    gardien: L(GARDIENS[k]).map((x, n) => trou(x, 'b' + n, n >> 1)),
    phrases: L(d.s).map((x, i) => { const [fr, km] = x.split('|'); return { fr, km, i, voix: 's' + i }; }),
    contexte: d.dk, dialogue: L(d.d).map((x, i) => { const m = x.match(/^([AB])\s*:\s*(.*)$/); return { qui: m[1], t: m[2], voix: 'd' + i }; }),
    questions: L(QUESTIONS[k]).map(x => { const [q, bon, ...faux] = x.split('|'); return { q, bon, faux }; }),
    doc: d.doc, lignes: L(d.r).map(x => trou(x)),
  };
}
const fautes = d => [d.av, d.bon, d.ap].join(/’$/.test(d.bon) ? '' : '');

// Le jeu est-il ouvert depuis l'écran d'accueil ? Sinon, faut-il proposer de l'y mettre ?
const enAppli = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const aInstaller = () => !!SERVEUR.enligne && !enAppli() && !SERVEUR.lire('installe') && (/iPhone|iPad|iPod|Android/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1));
