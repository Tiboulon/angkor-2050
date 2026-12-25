// Version en ligne : remplace les fonctions locales de SERVEUR par la base commune.
// Économie d'appels : une classe = un seul document ; envoi au plus toutes les deux minutes.
if (window.BASE_CONFIG) {
  const L = { ...SERVEUR }, B = ouvreBase(BASE_CONFIG, 'eleve'), PAUSE = BASE_CONFIG.pause || 120e3, VIEUX = BASE_CONFIG.vieux || 600e3;
  const empreinte = c => sha256('angkor2050:' + c.trim().toLowerCase().replace(/\s+/g, '')).slice(0, 12), mail = (h, v) => `${h}.${v}@eleve.invalid`;
  const mieux = (a, b) => !a ? b : !b ? a : (a.raz || 0) !== (b.raz || 0) ? ((a.raz || 0) > (b.raz || 0) ? a : b) : a.xp !== b.xp ? (a.xp > b.xp ? a : b) : (a.maj || 0) >= (b.maj || 0) ? a : b;
  const simpleMot = t => String(t).normalize('NFD').replace(/[\u0300-\u036f\s]/g, '').toLowerCase();
  const visite = id => String(id).startsWith('visite');
  const delai = (p, ms) => Promise.race([p, new Promise((_, r) => setTimeout(() => r({ code: 'network-delai' }), ms))]);
  const semAvant = (s = lundi()) => { const [a, m, j] = s.split('-').map(Number); return iso(new Date(a, m - 1, j - 7)); };
  let lu = null, dernier = 0, minuterie = null, envoi = null, sale = false, equ = {}; // lu : code dont la version en ligne a été relue

  /* ---- fiche publique de l'élève, et lecture prudente de celles des autres ---- */
  const fiche = e => { const k = CLASSES[e.classe].u.find(x => !(e.u[x[0]] || {}).fini) || CLASSES[e.classe].u.at(-1), s = e.jr.find(x => x.q === 'salut'), n = (x, max) => borne(Math.round(x || 0), 0, max);
    return { n: String(e.nom).slice(0, 14), a: e.a, d: e.dep, s: e.eq.sem, e: n(e.eq.eau, 5000), g: n(e.eq.deg, 8000), t: n(e.eq.tot, 3e5), f: CLASSES[e.classe].u.filter(x => (e.u[x[0]] || {}).fini).length, k: k[0], p: ((e.u[k[0]] || {}).e || []).filter(Boolean).length, x: iso(), w: [e.eq.sem, e.eq.av || ''], q: s ? [s.x, s.d] : [] }; };
  const nb0 = (x, max) => borne(Math.round(+x) || 0, 0, max), date = x => /^\d{4}-\d\d-\d\d$/.test(x) ? x : '';
  const propre = f => { const a = f.a || {}; return { nom: String(f.n || '?').slice(0, 14), a: { p: nb0(a.p, DESSIN.PEAU.length - 1), c: nb0(a.c, 6), h: nb0(a.h, DESSIN.CASQUES.length - 1), l: nb0(a.l, 1), ch: a.ch === '#1f7f86' ? a.ch : nb0(a.ch, 1), v: /^#[0-9a-f]{6}$/i.test(a.v) ? a.v : '#e8472f', k: Object.hasOwn(DESSIN.KRAMAS, a.k) ? a.k : 'rouge' },
    d: DEPT.some(x => x[0] === f.d) ? f.d : 'gci', s: date(f.s), e: nb0(f.e, 5000), g: nb0(f.g, 8000), f: nb0(f.f, 12), k: Object.hasOwn(U, f.k) ? f.k : '', p: nb0(f.p, NB), x: date(f.x), w: Array.isArray(f.w) ? f.w.map(date) : [], q: Array.isArray(f.q) && SALUTS[f.q[0]] ? [+f.q[0], date(f.q[1])] : null }; };
  const fiches = d => Object.entries((d && d.m) || {}).map(([uid, f]) => ({ uid, ...propre(f) }));

  /* ---- échanges ---- */
  async function litEquipe(cl) { const d = await B.lire('equipes/' + cl); equ = { cl, t: Date.now(), m: (d && d.m) || {} }; L.ecrire('equipe.' + cl, equ); return equ; }
  async function relit(h) { // garde la meilleure des deux versions, celle de l'appareil ou celle de la base
    const c = await B.lire('codes/' + h); if (!c || c.u !== (B.qui() || {}).uid) throw { code: 'libere' };
    const d = await B.lire('parties/' + h), ici = L.charge(h); let la = null; try { la = d && JSON.parse(d.j); } catch (e) { /* illisible : on garde l'appareil */ }
    const m = mieux(ici, la); if (m) { m.classe = c.c; L.sauve(h, m); } lu = h; sale = !!m && m === ici && (!la || ici.xp !== la.xp || (ici.maj || 0) > (la.maj || 0));
    if (E && E.id === h && m && m !== ici) { for (const k of Object.keys(E)) delete E[k]; Object.assign(E, m); }
    try { await litEquipe(c.c); } catch (e) { equ = L.lire('equipe.' + c.c) || {}; } return c.c;
  }
  async function envoie() {
    if (!E || visite(E.id) || !sale) return; if (envoi) return envoi; clearTimeout(minuterie); minuterie = null; const e = E;
    envoi = (async () => { try { if (lu !== e.id) await relit(e.id); const q = B.qui(); if (!q || E !== e) return; dernier = Date.now(); sale = false; const f = fiche(e); await B.lot([['set', 'parties/' + e.id, { j: JSON.stringify(e), maj: B.maintenant() }], ['maj', 'equipes/' + e.classe, { ['m.' + q.uid]: f }]]); if (equ.m) equ.m[q.uid] = f; }
      catch (x) { sale = true; if (x && x.code === 'libere') dehors(); } finally { envoi = null; if (sale) prevoit(); } })(); return envoi;
  }
  const prevoit = () => { if (!minuterie) minuterie = setTimeout(() => { minuterie = null; envoie(); }, Math.max(1500, PAUSE - (Date.now() - dernier))); };
  function dehors() { lu = null; sale = false; L.session(null); B.sort().catch(() => { }); E = null; va('accueil'); } // code libéré par la coordination

  Object.assign(SERVEUR, {
    enligne: true,
    async connexion(code, mdp) {
      const h = empreinte(code); let c; try { c = await delai(B.lire('codes/' + h), 15e3); } catch (e) { return { statut: 'reseau' }; }
      if (!c) return { statut: 'inconnu' }; const r = { id: h, classe: c.c, v: c.v }; if (!c.u) return { statut: 'nouveau', ...r };
      try { await delai(B.entre(mail(h, c.v), mdp), 15e3); await delai(relit(h), 15e3); return { statut: 'ok', ...r }; }
      catch (e) { const k = String(e && e.code); return { statut: /network|unavailable/.test(k) ? 'reseau' : /too-many/.test(k) ? 'attends' : 'mdp', ...r }; }
    },
    async inscrire(r, mdp, mot) {
      try { await delai(B.cree(mail(r.id, r.v), mdp), 15e3); } catch (e) { const k = String(e && e.code); return /network/.test(k) ? 'reseau' : /too-many/.test(k) ? 'attends' : 'pris'; }
      const uid = B.qui().uid;
      try { await B.lot([['set', 'eleves/' + uid, { h: r.id, c: r.classe, mot: simpleMot(mot) }], ['maj', 'codes/' + r.id, { u: uid }]]); }
      catch (e) { await Promise.resolve(B.supprime()).catch(() => { }); return /permission/.test(String(e && e.code)) ? 'motfaux' : 'reseau'; } // le compte à moitié créé est retiré
      try { await relit(r.id); } catch (e) { /* on relira au premier envoi */ } return 'ok';
    },
    async reprend(s) { // au démarrage : la session de l'appareil est-elle encore bonne ?
      if (!s || !s.id || visite(s.id)) return; await B.pret(); const q = B.qui(); if (!q || !q.mail.startsWith(s.id + '.')) return L.session(null);
      equ = L.lire('equipe.' + s.classe) || {}; try { s.classe = await delai(relit(s.id), 5000); } catch (e) { if (e && (e.code === 'libere' || /permission/.test(e.code))) { L.session(null); await B.sort(); } }
    },
    sauve(id, e) { if (e.raz === undefined) e.raz = L.lire('raz.' + id) || 0; e.maj = Date.now(); L.sauve(id, e); if (!visite(id)) { sale = true; prevoit(); } },
    efface(id) { const e = L.charge(id); L.ecrire('raz.' + id, ((e && e.raz) || 0) + 1); L.efface(id); },
    session(v) { if (v === null) { const fin = sale ? envoie() : null; Promise.resolve(fin).finally(() => { lu = null; B.sort().catch(() => { }); }); } return L.session(v); },
    equipe(e) {
      if (e.visite) return L.equipe(e); const s = lundi(), q = B.qui(), av = semAvant();
      if (e.eq.sem !== s) e.eq = { sem: s, av: e.eq.sem, eau: 0, deg: 0, jour: '', essais: 0, tot: e.eq.tot || 0, gagne: false };
      const T = equ.cl === e.classe ? fiches(equ) : [], n = T.filter(f => f.w.includes(av)).length, f = borne(n || 7, 3, 30) / 7; // objectifs réglés sur les joueurs de la semaine passée : fixes toute la semaine
      PALIERS.splice(0, 5, ...[250, 600, 1000, 1500, 2200].map(x => Math.round(x * f / 10) * 10));
      const membres = T.filter(m => !q || m.uid !== q.uid).map(m => ({ nom: m.nom, a: m.a, d: m.d, eau: m.s === s ? m.e : 0, deg: m.s === s ? m.g : 0, x: m.x, q: m.q })), som = k => membres.reduce((t, m) => t + m[k], 0), pv = Math.round(1940 * f / 10) * 10, sem = { eau: som('eau') + e.eq.eau, deg: som('deg') + e.eq.deg };
      if (sem.deg >= pv && e.eq.deg > 0 && !e.eq.gagne) { e.eq.gagne = true; e.bo += 60; e.jr.unshift({ q: 'raid', x: 0, d: iso() }); } // toute l'équipe est récompensée, pas seulement le dernier coup
      if (Date.now() - (equ.t || 0) > VIEUX && !equ.enCours && q) { equ.enCours = 1; litEquipe(e.classe).then(() => { if (E && ['equipe', 'machine'].includes(DERNIER[0]) && ['equipe', 'machine'].includes(ECRAN)) va(...DERNIER); }).catch(() => { equ = { ...equ, cl: e.classe, t: Date.now(), enCours: 0 }; }); }
      return { membres, eau: sem.eau, sem, pv, boss: Object.keys(PANNES).slice(0, 8)[graine(e.classe + s) % 8] };
    },
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && sale && Date.now() - dernier > 20e3) envoie(); });

  /* ================= coordination ================= */
  let C = null; const coord = () => C || (C = ouvreBase(BASE_CONFIG, 'coord')), cache = {};
  const MOTS = 'canal lotus moulin turbine piston radar cuivre granit levier poulie ressort tunnel barrage chantier compas moteur navire palmier riviere soleil temple tambour volcan wagon'.split(' ');
  const invente = () => { const x = crypto.getRandomValues(new Uint32Array(2)); return MOTS[x[0] % MOTS.length] + (100 + x[1] % 900); };
  const message = t => { const p = $('#msg'); if (p) p.textContent = t; };
  const texteErr = e => /permission/.test(String(e && e.code)) ? 'Ce compte n’a pas accès à la coordination.' : /popup/.test(String(e && e.code)) ? 'La fenêtre Google s’est fermée. Réessaie.' : 'La base ne répond pas. Vérifie la connexion.';
  const equipesDe = async cl => cache[cl] && Date.now() - cache[cl].t < 60e3 ? cache[cl].f : (cache[cl] = { t: Date.now(), f: fiches(await coord().lire('equipes/' + cl)) }).f;
  // les erreurs ne sont jamais dans la fiche d'équipe : la coordination les lit dans chaque progression
  const erreursDe = async (c, F, u) => { const x = cache['r' + c]; if (x && Date.now() - x.t < 300e3) return x.r; const r = (await Promise.all(F.map(async f => { try { const l = await coord().lire('eleves/' + f.uid), p = l && await coord().lire('parties/' + l.h), e = p && JSON.parse(p.j).err; return e && u.regles.map(g => nb0(e[u.k + ':' + g.i], 99)); } catch (z) { return null; } }))).filter(a => a && a.some(Boolean)); cache['r' + c] = { t: Date.now(), r }; return r; };
  const quand = d => !d ? 'jamais' : d === iso() ? 'aujourd’hui' : jourFr(d), actif = f => f.x >= lundi();

  async function libere(h, c) { const L2 = [['set', 'codes/' + h, { c: c.c, v: c.v + 1, u: '' }]]; if (c.u) { const eq = await coord().lire('equipes/' + c.c), m = { ...(eq || {}).m }; delete m[c.u]; L2.push(['suppr', 'eleves/' + c.u], ['set', 'equipes/' + c.c, { m }]); } await coord().lot(L2); delete cache[c.c]; }
  async function importe(D) { // empreinte -> numéro de classe ; ne touche jamais aux comptes déjà ouverts, sauf changement de classe
    const N = SERVEUR.NOMS, H = Object.entries(D); if (!H.length || !H.every(([h, i]) => /^[0-9a-f]{12}$/.test(h) && N[i])) throw { code: 'fichier' };
    const [codes, mots, eq] = await Promise.all(['codes', 'mots', 'equipes'].map(x => coord().liste(x))), W = [], quitte = new Set();
    for (const [h, i] of H) { const c = codes[h]; if (!c) W.push(['set', 'codes/' + h, { c: N[i], v: 0, u: '' }]); else if (c.c !== N[i]) { W.push(['maj', 'codes/' + h, { c: N[i] }]); if (c.u) { W.push(['maj', 'eleves/' + c.u, { c: N[i] }]); if (eq[c.c] && eq[c.c].m[c.u]) { delete eq[c.c].m[c.u]; quitte.add(c.c); } } } }
    for (const c of quitte) W.push(['set', 'equipes/' + c, { m: eq[c].m }]);
    for (const c of N) { if (!mots[c]) W.push(['set', 'mots/' + c, { m: invente() }]); if (!eq[c]) W.push(['set', 'equipes/' + c, { m: {} }]); } await coord().lot(W); return W.length;
  }
  ECRANS.suivi = async ({ y = 'I1', c = '', o = '' } = {}) => {
    if (LG.av === undefined) LG.av = LG.v; LG.v = 'fr'; const B2 = coord(); await B2.pret(); const q = B2.qui();
    if (!q) { const e = vue('suivi', `${barre('Coordination', 'accueil')}<div class="page"><p>Cette page est réservée au coordinateur.</p><button class="btn" id="g">Se connecter avec Google</button><p class="err" id="msg" role="alert"></p></div>`);
      $('#g', e).onclick = async () => { try { await B2.google(); try { await B2.lire('mots/I1 A'); } catch (z) { await B2.sort(); throw z; } va('suivi'); /* les règles de la base décident, pas la page */ } catch (x) { message(texteErr(x)); } }; return; }
    if (o === 'eleve') { const e = vue('suivi', `${barre('Retrouver un élève', 'suivi')}<div class="page"><form id="f" class="page" style="padding:0"><div class="champ"><label for="cd">Code étudiant</label><input id="cd" autocapitalize="none" autocomplete="off" spellcheck="false" maxlength="12"></div><button class="btn">Chercher</button></form><p class="err" id="msg" role="alert"></p><div id="res"></div></div>`);
      $('#f', e).onsubmit = async ev => { ev.preventDefault(); message(''); $('#res').innerHTML = ''; try { const h = empreinte($('#cd').value), k = await B2.lire('codes/' + h); if (!k) return message('Ce code n’est pas dans la base.'); const f = k.u && (await equipesDe(k.c)).find(x => x.uid === k.u);
        $('#res').innerHTML = `<section class="bloc"><h2 class="ui" lang="fr">Classe ${esc(k.c)}</h2><p>${!k.u ? 'Cet élève ne s’est pas encore inscrit.' : f ? `<b>${esc(f.nom)}</b><br>${f.f} unité${f.f > 1 ? 's' : ''} finie${f.f > 1 ? 's' : ''}, vu ${quand(f.x)}` : 'Inscrit, pas encore de progression.'}</p>${k.u ? '<button class="btn sobre" id="li">Mot de passe oublié</button><p class="note">L’élève se réinscrit avec son code et le mot de la classe. Sa progression est gardée.</p>' : ''}</section>`;
        const b = $('#li'); if (b) b.onclick = async () => { b.disabled = true; try { await libere(h, k); $('#res').innerHTML = ''; message('C’est fait : l’élève peut choisir un nouveau mot de passe.'); } catch (x) { b.disabled = false; message(texteErr(x)); } }; } catch (x) { message(texteErr(x)); } }; return; }
    if (o === 'base') { const e = vue('suivi', `${barre('Codes étudiants', 'suivi')}<div class="page"><p>Choisis le fichier <b>codes-angkor.json</b>. Il ne contient aucun nom. Les élèves déjà inscrits gardent leur compte.</p><input type="file" id="fi" accept=".json,application/json"><p class="err" id="msg" role="alert"></p></div>`);
      $('#fi', e).onchange = async ev => { const x = ev.target.files[0]; if (!x) return; message('Envoi en cours…'); try { const n = await importe(JSON.parse(await x.text())); message(n ? `C’est prêt : ${n} éléments ajoutés ou corrigés.` : 'Tout était déjà à jour.'); } catch (z) { message(z.code === 'fichier' || z instanceof SyntaxError ? 'Ce n’est pas le bon fichier.' : texteErr(z)); } }; return; }
    try {
      if (!c) { const N = SERVEUR.NOMS.filter(x => x.startsWith(y)), F = await Promise.all(N.map(equipesDe)); if (LG.av === undefined) return;
        const e = vue('suivi', `${barre('Coordination', 'accueil')}<div class="page"><div class="onglets o4" role="tablist">${['I1', 'I2', 'I3', 'I4'].map(a => `<button role="tab" aria-selected="${a === y}" data-y="${a}"><b class="num">${a}</b></button>`).join('')}</div><table class="tsuivi"><caption>Élèves actifs cette semaine, sur l’effectif</caption><thead class="sr"><tr><th>Classe</th><th>Unité</th><th>Actifs</th></tr></thead><tbody>${N.map((x, i) => { const u = unite(CLASSES[x].u[uniteDu(x)][0]), a = F[i].filter(actif).length, n = CLASSES[x].n; return `<tr data-c="${x}"><th scope="row"><button data-c="${x}">${x.slice(3)}</button></th><td><b>PAP ${u.vol}, unité ${u.num}</b><small>${F[i].length} inscrit${F[i].length > 1 ? 's' : ''}</small></td><td><div class="ligne" style="gap:8px"><div class="trk"><i style="width:${Math.min(100, a / n * 100)}%"></i></div><b class="num">${a}/${n}</b></div></td></tr>`; }).join('')}</tbody></table>
          <button class="btn" data-o="eleve">Retrouver un élève</button><button class="btn sobre" id="csv">Exporter le tableau</button><button class="btn sobre" data-o="base">Codes étudiants</button><button class="lien" id="so">Se déconnecter</button><p class="err" id="msg" role="alert"></p></div>`);
        e.addEventListener('click', ev => { const a = ev.target.closest('[data-y]'), b = ev.target.closest('[data-c]'), d = ev.target.closest('[data-o]'); if (a) va('suivi', { y: a.dataset.y }); else if (d) va('suivi', { o: d.dataset.o }); else if (b) va('suivi', { y, c: b.dataset.c }); });
        $('#so', e).onclick = async () => { await B2.sort(); va('accueil'); };
        $('#csv', e).onclick = async () => { try { const A = await Promise.all(SERVEUR.NOMS.map(equipesDe)), t = s => '"' + String(s).replace(/^[=+\-@\t]/, "'$&").replace(/"/g, '""') + '"', l = [['Classe', 'Pseudo', 'Unités finies', 'Unité en cours', 'Étapes sur 8', 'Eau cette semaine', 'Dernier jour'], ...A.flatMap((F, i) => F.map(f => [SERVEUR.NOMS[i], f.nom, f.f, f.k, f.p, f.s === lundi() ? f.e : 0, f.x]))]; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + l.map(r => r.map(t).join(';')).join('\r\n')], { type: 'text/csv' })); a.download = `angkor-suivi-${iso()}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); } catch (x) { message(texteErr(x)); } }; return; }
      const F = (await equipesDe(c)).sort((a, b) => b.f - a.f || b.p - a.p), mot = (await B2.lire('mots/' + c) || {}).m || 'à créer', i = uniteDu(c), [k, dep] = CLASSES[c].u[i], u = unite(k), S = SEANCES[c.slice(0, 2)].filter(x => x >= iso()).slice(0, 5), R = await erreursDe(c, F, u), som = u.regles.map((r, j) => [r, R.reduce((t, f) => t + f[j], 0)]).sort((a, b) => b[1] - a[1]);
      const e = vue('suivi', `${barre(`${c}, ${F.length} inscrit${F.length > 1 ? 's' : ''} sur ${CLASSES[c].n}`, 'suivi')}<div class="page"><p><b>Prêt-à-parler ${u.vol}, unité ${u.num} : ${esc(nb(u.titre))}</b><br><small>${dep <= iso() ? 'depuis le' : 'à partir du'} ${jourFr(dep)}</small></p>
        <section class="bloc"><h2 class="ui" lang="fr">Mot de la classe</h2><p style="font-size:26px"><b class="num">${esc(mot)}</b></p><p class="note">Demandé une seule fois, à l’inscription. À donner en classe.</p></section>
        <section class="bloc"><h2 class="ui" lang="fr">Mots de la séance</h2><table class="tmots"><tbody>${S.map(x => `<tr><td>${jourFr(x)}</td><th scope="row">${esc(motSeance(c, x).fr)}</th></tr>`).join('')}</tbody></table></section>
        <section class="bloc"><h2 class="ui" lang="fr">À revoir en classe</h2><p class="note">Erreurs faites dans cette unité par ${R.length} élève${R.length > 1 ? 's' : ''}</p>${R.length ? som.map(([r, n]) => `<div class="err1"><span>${esc(nb(r.t))}</span><b class="num">${n}</b><div class="trk"><i style="width:${n / Math.max(1, som[0][1]) * 100}%"></i></div></div>`).join('') : ''}</section>
        <section class="bloc"><h2 class="ui" lang="fr">Élèves</h2>${F.length ? `<table class="tmots"><tbody>${F.map(f => `<tr><td><b>${esc(f.nom)}</b><br><small>vu ${quand(f.x)}</small></td><th scope="row">${f.k ? `PAP ${f.k.replace('-', ', unité ')}` : ''}<br><small>${f.p} étape${f.p > 1 ? 's' : ''} sur 8</small></th></tr>`).join('')}</tbody></table>` : '<p class="note">Personne ne s’est encore inscrit.</p>'}</section></div>`);
      $('.barre .rond', e).onclick = ev => { ev.stopPropagation(); va('suivi', { y }); };
    } catch (x) { const e = vue('suivi', `${barre('Coordination', 'accueil')}<div class="page"><p class="err">${texteErr(x)}</p><button class="btn" data-va="suivi">Réessayer</button></div>`); void e; }
  };
}
