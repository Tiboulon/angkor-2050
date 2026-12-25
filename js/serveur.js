// Tout ce qui sera partagé passe par ici. Version d'essai : rien ne quitte l'appareil.
// En ligne, js/enligne.js remplace ces fonctions par des appels à la base commune.
const SERVEUR = (() => {
  const mem = {}, P = 'a2050.';
  const lire = k => { try { const v = localStorage.getItem(P + k); if (v != null) return JSON.parse(v); } catch (e) { /* stockage bloqué */ } return mem[k] ?? null; };
  const ecrire = (k, v) => { mem[k] = v; try { localStorage.setItem(P + k, JSON.stringify(v)); } catch (e) { /* stockage bloqué : on garde en mémoire */ } };
  const oter = k => { delete mem[k]; try { localStorage.removeItem(P + k); } catch (e) { /* rien */ } };
  const NOMS = Object.keys(CLASSES);

  async function connexion(code, mdp) { // -> {statut: 'inconnu' | 'nouveau' | 'mdp' | 'ok', id, classe}
    const c = code.trim().toLowerCase().replace(/\s+/g, ''), h = sha256('angkor2050:' + c).slice(0, 12);
    if (typeof CODES === 'undefined' || !(h in CODES)) return { statut: 'inconnu' };
    const classe = NOMS[CODES[h]], compte = lire('compte.' + h);
    if (!compte) return { statut: 'nouveau', id: h, classe };
    return sha256(h + ':' + mdp) === compte.m ? { statut: 'ok', id: h, classe } : { statut: 'mdp', id: h, classe };
  }
  const inscrire = ({ id, classe }, mdp) => { ecrire('compte.' + id, { m: sha256(id + ':' + mdp), classe, le: iso() }); return 'ok'; };
  const charge = id => lire('etat.' + id), sauve = (id, e) => ecrire('etat.' + id, e), efface = id => oter('etat.' + id);
  const session = v => v === undefined ? lire('session') : v === null ? oter('session') : ecrire('session', v);

  // Équipiers fictifs, toujours signalés « exemple » : ils montrent à quoi ressemblera l'écran quand la classe jouera.
  const EX = [['Sreymom', { p: 2, c: 2, ch: 0, h: 5, v: '#7a5bd0', k: 'rouge' }, 'gca'], ['Dara', { p: 3, c: 0, ch: 0, h: 0, v: '#1f7fe0', k: 'bleu' }, 'gci'], ['Bopha', { p: 2, c: 5, ch: '#1f7f86', h: 1, v: '#e8472f', k: 'or' }, 'gee'], ['Visal', { p: 2, c: 0, ch: 1, h: 4, v: '#ffc21f', k: 'vert', l: 1 }, 'gic'], ['Chenda', { p: 1, c: 1, ch: 0, h: 2, v: '#22a06b', k: 'violet' }, 'gar'], ['Rithy', { p: 3, c: 0, ch: 0, h: 6, v: '#e8472f', k: 'nuit' }, 'gru']];
  function equipe(e) { // vue de la classe pour ce joueur
    const s = lundi(), g = graine(e.classe + s), j = (new Date().getDay() + 6) % 7;
    const membres = EX.map(([nom, a, d], i) => { const r = graine(nom + e.classe + s) % 1000 / 1000; return { nom, a, d, ex: true, eau: Math.round((40 + 190 * r) * (.35 + .65 * (j + 1) / 7)), deg: Math.round((70 + 190 * r) * (.35 + .65 * (j + 1) / 7)), et: 6 + Math.round(r * 30) }; });
    const eau = membres.reduce((x, m) => x + m.eau, 0), deg = membres.reduce((x, m) => x + m.deg, 0);
    if (e.eq.sem !== s) e.eq = { sem: s, eau: 0, deg: 0, jour: '', essais: 0, tot: e.eq.tot || 0, gagne: false };
    return { membres, eau: 300 + g % 220 + eau + (e.eq.tot || 0), sem: { eau: eau + e.eq.eau, deg: deg + e.eq.deg }, pv: 120 + 320 * (membres.length + 1) - 60 * 7, boss: Object.keys(PANNES).slice(0, 8)[g % 8] };
  }
  return { connexion, inscrire, charge, sauve, efface, session, equipe, NOMS, lire, ecrire };
})();
