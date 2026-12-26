// Les écrans calmes : accueil, prologue, personnage, Machine, unité, équipe, carnet, moi
let ECRAN = '', zone;
const MENUS = new Set(['accueil', 'visite', 'installer', 'machine', 'equipe', 'moi', 'personnage', 'specialite', 'aide', 'reglages']); // les seuls écrans où la musique joue
const vue = (nom, h, classe = '') => { // remplace l'écran courant
  SON.lieu(MENUS.has(nom)); ECRAN = nom; zone = $('#app'); zone.innerHTML = `<main class="ecran entre ${classe}" id="ecran">${h}</main>`; const e = $('#ecran'); const t = $('h1,h2', e); if (t) { t.tabIndex = -1; t.focus({ preventScroll: true }); } return e;
};
const barre = (titre, retour, plus = '') => `<div class="barre"><button class="rond" data-va="${retour}" aria-label="${T('retour')}">${ICONES.retour}</button><h1 class="ui" lang="${K() ? 'fr' : 'km'}">${titre}</h1>${plus}</div>`;
const ICONES = {
  retour: '<svg class="i" viewBox="0 0 24 24"><path d="M15 4L7 12l8 8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  suite: '<svg class="i" viewBox="0 0 24 24"><path d="M9 4l8 8-8 8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  croix: '<svg class="i" viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
};
const bLangue = () => `<div class="langue" role="group" aria-label="Langue"><button data-lg="km" lang="km" aria-pressed="${!K()}">ខ្មែរ</button><button data-lg="fr" aria-pressed="${!!K()}">FR</button></div>`;
const NAV = ['machine', 'equipe', 'carnet', 'moi'];
const nav = a => `<nav class="nav">${NAV.map((n, i) => `<button data-va="${n}" ${a === n ? 'aria-current="page"' : ''}>${ic(n)}<span lang="${K() ? 'fr' : 'km'}">${T('nav' + (i + 1))}</span></button>`).join('')}</nav>`;
const cotillons = (n = 40) => `<div class="cotillons" aria-hidden="true">${Array.from({ length: n }, (_, i) => { const a = Math.random() * 6.28, d = 110 + Math.random() * 220; return `<i style="--x:${(Math.cos(a) * d).toFixed(0)}px;--y:${(Math.sin(a) * d * .8 + 60).toFixed(0)}px;--r:${(Math.random() * 900 - 450).toFixed(0)}deg;background:${['#ffc629', '#2fe0cd', '#fff', '#ff5f45', '#9a6bff'][i % 5]};${i % 3 ? '' : 'border-radius:50%;height:9px'}"></i>`; }).join('')}</div>`;

const TROUPE = [{ p: 1, c: 1, ch: 0, h: 1, v: '#1f7fe0', k: 'vert' }, { p: 2, c: 0, ch: 0, h: 0, v: '#e8472f', k: 'rouge' }, { p: 3, c: 2, ch: 0, h: 5, v: '#7a5bd0', k: 'or' }];
const affiche = () => `<div class="affiche"><div class="haut">${bLangue()}</div><div class="marque"><h1 lang="km">អង្គរ ២០៥០</h1><div class="fr" lang="fr">Angkor 2050</div></div><div class="troupe" aria-hidden="true">${DESSIN.drone('joie')}${TROUPE.map((a, i) => `<span>${DESSIN.perso(a, i === 1 ? 'rire' : 'content')}</span>`).join('')}</div></div>`;
const ECRANS = {
  /* ---------------- connexion ---------------- */
  accueil({ form, fini } = {}) { // d'abord jouer, le code vient après
    if (!form) { const e = vue('accueil', `${affiche()}
      <div class="feuille form"><button class="btn" id="es">${TT('essaie')}</button><p class="note centre">${D(TX.essaien)}</p><button class="btn sobre" id="ja">${TT('jaicode')}</button><ul class="rassure">${[['calendrier', 'ras1', 'vert'], ['coeur', 'ras2', 'corail'], ['livre', 'ras3', 'ciel']].map(([i, t, c]) => `<li><span style="background:var(--${c})">${ic(i)}</span>${D(TX[t])}</li>`).join('')}</ul></div>`, 'accueil');
      $('#ja', e).onclick = () => { SON.fx.clic(); va(aInstaller() ? 'installer' : 'accueil', { form: 1 }); };
      $('#es', e).onclick = () => { SON.fx.porte(); E = PARTIE.neuve('visite-essai', 'I1 A'); E.essai = 1; E.lang = LG.v; SON.on = true; va('tuto'); }; return; }
    const e = vue('accueil', `${affiche()}
      <form class="feuille form" id="f">${fini ? `<p class="centre"><b>${D(TX.essaifin)}</b></p>` : ''}<div class="champ"><label for="code">${D(TX.code)}</label><input id="code" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="e20261234" maxlength="12"></div>
      <div class="champ"><label for="mdp">${D(TX.mdp)}</label><input id="mdp" type="password" autocomplete="current-password" maxlength="60"><small id="mn" hidden>${D(TX.mdpnote)}</small></div><div class="champ" id="mc" hidden><label for="mot">${D(TX.motclasse)}</label><input id="mot" autocapitalize="none" autocomplete="off" spellcheck="false" maxlength="20"><small>${D(TX.motclassen)}</small></div><p class="err" id="err" role="alert"></p>
      <button class="btn">${TT('entrer')}</button><div class="deux"><button type="button" class="lien" data-va="visite">${D(TX.visite)}</button><button type="button" class="lien" data-va="suivi">${D(TX.coord)}</button></div></form>`, 'accueil');
    let neuf = null, occupe = false;
    $('#f', e).onsubmit = async ev => {
      ev.preventDefault(); if (occupe) return; occupe = true; const bt = $('.btn', e); bt.style.opacity = .55; try { await envoi(); } finally { occupe = false; bt.style.opacity = ''; }
    };
    const envoi = async () => {
      const code = $('#code').value, mdp = $('#mdp').value, err = $('#err'); err.textContent = '';
      if (neuf) { if (mdp.length < 6) return err.textContent = T('mdpcourt'); const s = await SERVEUR.inscrire(neuf, mdp, $('#mot').value); return s === 'ok' ? entre(neuf.id, neuf.classe) : err.textContent = T(s); }
      const r = await SERVEUR.connexion(code, mdp);
      if (r.statut === 'inconnu') return err.textContent = T('codeinconnu');
      if (r.statut === 'mdp') return err.textContent = T('mdpfaux') + (SERVEUR.enligne ? ' ' + T('mdpoublie') : '');
      if (r.statut === 'reseau' || r.statut === 'attends') return err.textContent = T(r.statut);
      if (r.statut === 'nouveau') { neuf = r; SON.fx.juste(); $('#mn').hidden = false; $('#mc').hidden = !SERVEUR.enligne; err.innerHTML = `<span style="color:var(--vert2)"><b>${esc(r.classe)}</b> · ${esc(T('premiere'))}</span>`; $('#code').readOnly = true; $('#mdp').value = ''; $('#mdp').autocomplete = 'new-password'; return $('#mdp').focus(); }
      entre(r.id, r.classe);
    };
  },
  visite() {
    const L = { I1: 'Prêt-à-parler 1', I2: 'Prêt-à-parler 1 → 2', I3: 'Prêt-à-parler 2 → 3', I4: 'Prêt-à-parler 2 → 4' };
    vue('visite', `${barre(T('choisisclasse'), 'accueil', bLangue())}<div class="page">${['I1', 'I2', 'I3', 'I4'].map(y => `<div class="an"><b>${y}</b>${COURS(L[y])}</div><div class="grc">${SERVEUR.NOMS.filter(c => c.startsWith(y)).map(c => `<button data-classe="${c}" aria-label="${c}">${c.slice(3)}</button>`).join('')}</div>`).join('')}<p class="note">${D(TX.visitenote)}</p></div>`)
      .onclick = ev => { const b = ev.target.closest('[data-classe]'); if (b) entre('visite-' + b.dataset.classe.replace(' ', ''), b.dataset.classe); };
  },
  /* ---------------- prologue ---------------- */
  prologue({ i = 0, suite = 'machine' } = {}) {
    const [g, km, fr] = HIST.prologue[i], n = HIST.prologue.length;
    const G = Object.values(PNJ), gens = G.slice(0, 3).map((p, j) => `<div style="left:${[3, 34, 65][j]}%;bottom:31%;width:32%">${DESSIN.perso(p[5], j === 1 ? 'rire' : 'content')}</div>`).join('') + '<div class="pupitre"></div>' + G.slice(3).map((p, j) => `<div style="left:${[-6, 29, 64][j]}%;bottom:-7%;width:42%">${DESSIN.perso(p[5], j === 1 ? 'content' : 'rire')}</div>`).join('');
    const img = {
      jour: `<img class="fd zoom" src="img/jour.webp" alt="" style="object-position:50% 50%">`,
      machine: `<img class="fd" src="img/salle3.webp" alt=""><div style="width:150%;left:-25%;top:12%" class="tournel">${DESSIN.roue(unites().map((u, j) => ({ salle: salle(j), etat: 'fait', num: j + 1 })))}</div>`,
      equipe: `<img class="fd" src="img/salle9.webp" alt="">${gens}`,
      nuit: `<img class="fd zoom" src="img/nuit.webp" alt="">${[[12, 70, 0], [30, 80, .8], [54, 72, .3], [74, 82, 1.2], [84, 62, .5], [43, 88, 1.7]].map(([x, y, d]) => `<span class="yeuxn" style="left:${x}%;top:${y}%;animation-delay:${d}s"><i></i><i></i></span>`).join('')}<div style="width:62%;left:19%;bottom:-3%">${DESSIN.panne('court', 2)}</div>`,
      toi: `<img class="fd zoom" src="img/salle1.webp" alt=""><div style="width:60%;left:20%;bottom:-2%">${DESSIN.perso(E.a, 'rire')}</div><div style="width:27%;right:3%;top:9%">${DESSIN.drone('joie')}</div>`,
    }[g];
    const e = vue('prologue', `<div class="img">${img}</div><div class="txt feuille"><p>${D([km, fr])}</p><div class="points" aria-hidden="true">${HIST.prologue.map((_, j) => `<i class="${j === i ? 'on' : ''}"></i>`).join('')}</div><button class="btn" id="s">${TT(i < n - 1 ? 'continuer' : 'commencer')}</button>${i < n - 1 ? `<button class="lien" id="p">${D(TX.passer)}</button>` : ''}</div>`, 'pro');
    if (g === 'nuit') SON.fx.perdu(); if (g === 'toi') SON.fx.pouvoir();
    const fin = () => { const deja = E.vu.pro; E.vu.pro = 1; PARTIE.sauve(); va(deja || E.vu.tuto ? suite : 'tuto'); };
    $('#s', e).onclick = () => { SON.fx.carte(); i < n - 1 ? va('prologue', { i: i + 1, suite }) : fin(); }; if ($('#p', e)) $('#p', e).onclick = fin;
  },
  /* ---------------- personnage ---------------- */
  personnage({ suite } = {}) {
    const a = E.a; const dessine = () => $('#pt').innerHTML = DESSIN.perso(a, 'rire') + DESSIN.drone('joie');
    const e = vue('personnage', `${barre(T('avatar'), E.vu.av ? 'moi' : 'accueil', bLangue())}<div class="portrait" id="pt"></div><div class="page" style="padding-top:16px">
      <div class="champ"><label for="nom">${D(TX.pseudo)}</label><input id="nom" maxlength="14" autocomplete="off" value="${esc(E.nom)}" placeholder="Bopha"><small>${D(TX.pseudon)}</small></div>
      ${[['peau', 'p', DESSIN.PEAU.map(x => x[0])], ['casquec', 'h', DESSIN.CASQUES], ['krama', 'k', Object.keys(DESSIN.KRAMAS)]].map(([t, k, l]) => `<div class="reg"><h3>${D(TX[t])}</h3><div class="palette" data-k="${k}">${l.map((c, i) => `<button data-v="${k === 'k' ? c : i}" aria-pressed="${(k === 'k' ? c : i) === a[k]}" aria-label="${T(t)} ${i + 1}" style="background:${k === 'k' ? `repeating-linear-gradient(0deg,${DESSIN.KRAMAS[c][0]}99 0 6px,transparent 6px 12px),repeating-linear-gradient(90deg,${DESSIN.KRAMAS[c][0]}99 0 6px,transparent 6px 12px),${DESSIN.KRAMAS[c][1]}` : c}"></button>`).join('')}</div></div>`).join('')}
      <div class="reg"><h3>${D(TX.coiffure)}</h3><div class="palette" data-k="c">${[0, 6, 1, 2, 4, 3, 5].map(i => `<button class="tete" data-v="${i}" aria-pressed="${i === a.c}" aria-label="${T('coiffure')} ${i + 1}">${DESSIN.perso({ ...a, c: i, h: null, ch: i === 5 ? '#1f7f86' : a.ch })}</button>`).join('')}</div></div>
      <div class="reg"><h3>${D(TX.lunettes)}</h3><div class="palette" data-k="l">${[0, 1].map(i => `<button class="tete" data-v="${i}" aria-pressed="${i === (a.l || 0)}" aria-label="${T('lunettes')} ${i}">${DESSIN.perso({ ...a, l: i, h: null })}</button>`).join('')}</div></div>
      <button class="btn" id="ok">${TT('continuer')}</button></div>`);
    dessine();
    e.onclick = ev => { const b = ev.target.closest('[data-v]'); if (!b) return; const k = b.parentNode.dataset.k; a[k] = k === 'k' ? b.dataset.v : +b.dataset.v; if (k === 'c') a.ch = a.c === 5 ? '#1f7f86' : 0; $$('[data-v]', b.parentNode).forEach(x => x.setAttribute('aria-pressed', x === b)); SON.fx.clic(); dessine(); };
    $('#ok', e).onclick = () => { E.nom = $('#nom').value.trim().slice(0, 14) || 'Bopha'; E.vu.av = 1; PARTIE.sauve(); SON.fx.juste(); va(suite || (E.vu.pro ? 'moi' : 'prologue')); };
  },
  specialite() {
    const premier = !E.vu.dep; E.vu.dep = 1; PARTIE.sauve(); let d = E.dep; const e = vue('specialite', `${barre(T('departement'), premier ? 'machine' : 'moi', bLangue())}<div class="page"><p class="note">${D(TX.depnote)}</p><div class="deps">${DEPT.map(x => `<button data-d="${x[0]}" aria-pressed="${x[0] === d}">${ic(x[0])}<span><b>${D([x[1], x[2]])}</b><small>${D([DEPT_KM[x[0]], x[3]])}</small><small>${D([x[4], x[5]])}</small></span></button>`).join('')}</div><div class="collant" style="margin:0 -16px -26px"><button class="btn" id="ok">${TT('continuer')}</button></div></div>`);
    e.onclick = ev => { const b = ev.target.closest('[data-d]'); if (!b) return; d = b.dataset.d; $$('[data-d]', e).forEach(x => x.setAttribute('aria-pressed', x === b)); SON.fx.pouvoir(); };
    $('#ok', e).onclick = () => { E.dep = d; PARTIE.sauve(); va(premier ? 'machine' : 'moi'); };
  },
  /* ---------------- la Machine ---------------- */
  machine({ i = enCours(), calme } = {}) {
    if (!E.vu.dep && !E.visite && pasFaits() >= 2) return va('specialite'); // choix proposé après deux étapes, pas au premier lancement
    const l = unites(), n = l.length; let tour = i; const eq = SERVEUR.equipe(E), pal = paliers(eq), nv = niveau();
    const sec = l.map((u, j) => ({ salle: salle(j), num: j + 1, etat: finie(j) ? 'fait' : ouverte(j) ? 'ouvert' : 'ferme' }));
    const e = vue('machine', `<div class="tete-h"><button class="carteJ" data-va="moi" aria-label="${T('nav4')}"><span class="vis">${DESSIN.perso(E.a)}</span><span><b>${esc(E.nom)} · ${nv.n}</b><div class="trk"><i style="width:${nv.p * 100}%"></i></div></span></button><span class="bourse">${ic('boulon')}<span>${E.bo}</span></span><span class="pousse">${bLangue()}</span></div>
      <div class="scene" id="sc"><div class="ville"><img src="img/nuit.webp" alt=""><img class="j" src="img/jour.webp" alt="" style="opacity:${(.74 + .26 * nbFinies() / n).toFixed(2)}">${decorBaray(pal.fait)}</div><div class="sousv">${Array.from({ length: 9 }, (_, b) => `<i style="left:${6 + b * 11}%;--t:${5 + b * 7 % 5}s;animation-delay:${-b * 1.3}s;--s:${.5 + b * 3 % 7 / 8}"></i>`).join('')}</div><div class="rayon"></div>
        <svg class="vagues" viewBox="0 0 1200 26" preserveAspectRatio="none" aria-hidden="true"><path d="M0 12Q37.500 0 75 12T150 12T225 12T300 12T375 12T450 12T525 12T600 12T675 12T750 12T825 12T900 12T975 12T1050 12T1125 12T1200 12V26H0Z" fill="#35d3e6"/><path d="M0 12Q37.500 0 75 12T150 12T225 12T300 12T375 12T450 12T525 12T600 12T675 12T750 12T825 12T900 12T975 12T1050 12T1125 12T1200 12" fill="none" stroke="#fff" stroke-width="3.500"/></svg>
        <div class="zoner" id="zr">${DESSIN.roue(sec)}</div><svg class="repere" viewBox="0 0 60 44" aria-hidden="true"><path d="M30 42L6 12C14 2 46 2 54 12Z" fill="url(#gLaiton)" stroke="#0a1d24" stroke-width="4" stroke-linejoin="round"/><circle cx="30" cy="15" r="6" fill="#6df0de" stroke="#0a1d24" stroke-width="3"/></svg>
        <button class="rond fl g" id="g" aria-label="${T('precedent')}">${ICONES.retour}</button><button class="rond fl d" id="d" aria-label="${T('suivant')}">${ICONES.suite}</button>
        <button class="jauge" data-va="equipe" aria-label="${T('baray')}"><span class="cuve"><i style="height:${pal.p * 100}%"></i>${ic('eau')}</span><small>${eq.sem.eau}</small></button>
        <div class="outilsH gch"><button data-va="aide"><span class="med" style="--c:var(--ciel)">${ic('livre')}</span><small lang="${K() ? 'fr' : 'km'}">${T('regle2')}</small></button></div><div class="outilsH">${[['ronde', 'ronde2', E.ronde !== iso(), 'ronde', 'violet'], ['raid', 'raid2', E.eq.jour !== iso() || E.eq.essais < 3, 'raid', 'corail'], ['parole', 'mot2', E.mot !== iso(), 'mot', 'vert']].filter(x => libre(x[3])).map(([k, t, p, v, c]) => `<button data-va="${v}"><span class="med ${p ? 'pt' : ''}" style="--c:var(--${c})">${ic(k)}</span><small lang="${K() ? 'fr' : 'km'}">${T(t)}</small></button>`).join('')}</div></div>
      <div class="ficheU"><div class="plaque" id="fu"></div></div>${nav('machine')}`, 'hub');
    const pose = (anim) => {
      const j = ((tour % n) + n) % n, [k, date] = l[j], u = unite(k), c = chapitre(j), et = etape(k), op = ouverte(j);
      $('.groue', e).style.transform = `rotate(${(-tour * 360 / n).toFixed(3)}deg)`; $('.rayon', e).style.opacity = finie(j) ? 1 : op ? .55 : .1;
      $('#fu').innerHTML = `<div class="${anim ? 'entre' : ''}"><h2 class="moul" lang="${K() ? 'fr' : 'km'}">${c.l[K()]}</h2>${LECON(u)}</div>
        <div class="pas" aria-label="${et}/${NB}">${ETAPES.map((t, x) => `<i class="t-${t} ${x < et ? 'on' : x === et && op ? 'ici' : ''}"></i>`).join('')}</div>${op ? `<button class="btn ${finie(j) ? 'sobre' : ''}" id="go">${TT(finie(j) ? 'revoir' : et ? 'reprendre' : 'descendre')}</button>` : `<p class="note centre" style="min-height:62px;display:grid;place-content:center">${D([`${TX.bientot[0]} ឬ${dateL2(date, 0)}`, `${TX.bientot[1]}, ou le ${dateL2(date, 1)}`])}</p>`}`;
      if (op) $('#go').onclick = () => { SON.fx.porte(); va('unite', { i: j }); };
    };
    pose(); const bouge = s => { tour += s; SON.fx.roue(); pose(1); };
    $('#g').onclick = () => bouge(-1); $('#d').onclick = () => bouge(1);
    const z = $('#zr'); let x0 = null; // glisser pour tourner, toucher un vitrail pour l'amener en haut
    z.onpointerdown = ev => { x0 = ev.clientX; try { z.setPointerCapture(ev.pointerId); } catch (x) { /* rien */ } }; z.onpointercancel = () => x0 = null;
    z.onpointerup = ev => { if (x0 === null) return; const dx = ev.clientX - x0, r = z.getBoundingClientRect(); x0 = null; if (Math.abs(dx) > 34) return bouge(dx < 0 ? 1 : -1); const a = Math.atan2(ev.clientX - (r.left + r.width / 2), r.top + r.height / 2 - ev.clientY), q = Math.round(a / (2 * Math.PI / n)); if (q) bouge(q); else if ($('#go')) $('#go').click(); };
    SON.charge(l[((tour % n) + n) % n][0]); const nv1 = !calme && nouveau(); if (nv1) setTimeout(() => { if (ECRAN === 'machine') annonce(nv1); }, 650);
  },
  /* ---------------- une unité ---------------- */
  unite({ i = enCours(), neuf = -1 } = {}) {
    const [k] = unites()[i], u = unite(k), c = chapitre(i), p = PNJ[u.pnj], et = etape(k), s = suivi(k).e, X = [34, 27, 70, 73, 30, 70, 30, 50], Y = X.map((_, j) => 104 + j * 112), H = Y[7] + 190;
    const nomE = j => [TX.n1, TX.n2, TX.n3, TX.n1, TX.n2, TX.n5, TX.n2, TX.n7][j], motsD = d => u.mots.slice(d, d + 2).map(m => m.fr).join(', ') + '…', sous = [motsD(0), u.regles[0].t, u.projet[1], motsD(9), u.regles[1].t, u.doc, u.regles[2].t, u.titre]; // chaque étape : son nom, puis le français qu'on y travaille
    const cad = j => j > et ? E.visite ? '' : `<i class="cad">${ic('cadenas')}</i>` : j === et ? `<i class="depart" lang="${K() ? 'fr' : 'km'}">${T('ici')}</i>` : '';
    const e = vue('unite', `<div class="jourU"><div class="ligne"><button class="rond" data-va="machine" aria-label="${T('retour')}">${ICONES.retour}</button><h1 class="moul" lang="${K() ? 'fr' : 'km'}">${c.l[K()]}</h1></div>
      <div class="pnjU">${DESSIN.perso(p[5], 'rire')}<div class="bulle g"><b lang="${K() ? 'fr' : 'km'}">${nb(u.projet[K()])}</b><small>${esc(p[0])} · ${p[1]}</small></div></div></div>
      <div class="puits" style="height:${H}px;background-image:url(img/salle${salle(i)}.webp)"><svg class="tuyau" id="tu" aria-hidden="true"></svg>
      ${ETAPES.map((t, j) => `<button class="noeud t-${t} ${j < et ? 'fait' : j === et ? 'ici' : E.visite ? '' : 'ferme'} ${X[j] > 50 ? 'gche' : ''}" style="--w:${X[j] > 50 ? X[j] : 100 - X[j]};--x:${X[j]}%;--y:${Y[j] + (j === 7 ? 34 : 0)}px" data-j="${j}" ${j > et && !E.visite ? 'disabled' : ''}>${t === 'boss' ? DESSIN.panne(c.p, 3) : `<span class="med ${j === neuf ? 'pop' : ''}">${ic({ mots: 'mots', combat: 'combat', mission: 'mission', doc: 'doc' }[t])}${cad(j)}</span>`}${t === 'boss' ? cad(j) : ''}<span class="lab"><b>${D(nomE(j))}</b>${COURS(sous[j])}${j < et ? `<span class="et">${[1, 2, 3].map(x => ic('etoile', s[j] >= x ? 'on' : '')).join('')}</span>` : ''}</span></button>`).join('')}</div>`, 'unite');
    const trace = () => { const t = $('#tu'); if (!t) return; const w = t.clientWidth, P = X.map((x, j) => [x / 100 * w, Y[j] + (j === 7 ? 34 : 0)]), d = (a, b) => P.slice(a, b + 1).map((q, j, l) => j ? `C${l[j - 1][0]} ${(l[j - 1][1] + q[1]) / 2 + 12} ${q[0]} ${(l[j - 1][1] + q[1]) / 2 - 12} ${q[0]} ${q[1]}` : `M${q[0]} ${q[1]}`).join(''), haut = `M${w / 2} -12C${w / 2} 40 ${P[0][0]} 40 ${P[0][0]} ${Y[0]}`; t.innerHTML = `<g fill="none" stroke-linecap="round"><path d="${haut}${d(0, 7)}" stroke="#06294a" stroke-opacity=".35" stroke-width="30" transform="translate(0 6)"/><path d="${haut}${d(0, 7)}" stroke="#06436f" stroke-width="26"/><path d="${haut}${d(0, 7)}" stroke="#4aa3d6" stroke-width="4" stroke-dasharray="2 15"/><path d="${haut}${et ? d(0, Math.min(et, 7)) : ''}" stroke="#2fe0cd" stroke-width="16"/><path d="${haut}${et ? d(0, Math.min(et, 7)) : ''}" stroke="#fff" stroke-width="4" transform="translate(-3 0)"/></g>`; };
    trace(); window.onresize = trace; SON.charge(k);
    const cible = $(`[data-j="${Math.min(et, 7)}"]`, e); if (cible && et > 1) e.scrollTop = Math.max(0, cible.offsetTop + 212 - e.clientHeight * .55);
    if (!suivi(k).vu) { suivi(k).vu = 1; PARTIE.sauve(); recit(c.i, c, i); }
    e.addEventListener('click', ev => { const b = ev.target.closest('[data-j]'); if (!b) return; SON.fx.clic(); joue(i, +b.dataset.j); });
  },
};
const dateL2 = (s, fr) => { const [, m, j] = s.split('-').map(Number); return fr ? `${j === 1 ? '1er' : j} ${MOIS_FR[m - 1]}` : `ថ្ងៃទី ${j} ខែ${MOIS_KM[m - 1]}`; };

/* une page d'histoire qui se pose par-dessus */
function recit(t, c, i, bouton = 'continuer') {
  return new Promise(ok => { const d = document.createElement('div'); d.className = 'recit entre'; d.innerHTML = `<div class="rimg" style="background-image:url(img/salle${salle(i)}.webp)"><div class="rp">${DESSIN.panne(c.p, 2)}</div></div><div class="plaque pile"><h2 class="moul" lang="${K() ? 'fr' : 'km'}">${c.l[K()]}</h2><p>${D(t)}</p><button class="btn">${TT(bouton)}</button></div>`; $('#app').append(d); $('.btn', d).focus({ preventScroll: true }); $('.btn', d).onclick = () => { SON.fx.carte(); d.remove(); ok(); }; });
}
/* avant un combat : la règle, puis deux exemples */
function briefing(u, g, c, i) {
  return new Promise(ok => { const r = u.regles[g], d = document.createElement('div'); d.className = 'recit entre'; d.innerHTML = `<div class="rimg" style="background-image:url(img/salle${salle(i)}.webp)"><div class="rp">${DESSIN.panne(c.p, g)}</div></div><div class="plaque pile"><div>${COURS(r.t)}</div><div class="regle"><p lang="km">${r.k}</p><p class="exr" lang="fr">${r.items.slice(0, 2).map(x => phraseT(x, x.bon)).join('<br>')}</p></div><button class="btn">${TT('attaque')}</button></div>`; $('#app').append(d); $('.btn', d).focus({ preventScroll: true }); $('.btn', d).onclick = () => { SON.fx.carte(); d.remove(); ok(); }; });
}
/* un outil vient de s'ouvrir */
function annonce(k) {
  const r = REGLES.find(x => x[0] === k), d = document.createElement('div'); d.className = 'voile2 entre'; E.vu['n_' + k] = 1; PARTIE.sauve(); SON.fx.pouvoir();
  d.innerHTML = `<div class="plaque pile" role="dialog" aria-modal="true"><div class="ligne"><span style="width:78px;flex:none">${DESSIN.drone('joie')}</span><div><span class="nouv">${D(TX.ouvre)}</span><h2 class="ui" lang="${K() ? 'fr' : 'km'}" style="font-size:22px">${r[2][K()]}</h2></div><span class="medaillon p pousse">${ic(r[1])}</span></div><p>${D(r[3])}</p><button class="btn">${TT('compris')}</button></div>`;
  $('#app').append(d); $('.btn', d).focus({ preventScroll: true }); $('.btn', d).onclick = () => { d.remove(); if (ECRAN === 'machine') { ECRANS.machine({ calme: 1 }); $('#ecran').classList.remove('entre'); } };
}
/* récompenses collectives : le baray se remplit, la ville s'anime */
const PALIERS = [250, 600, 1000, 1500, 2200];
function paliers(eq) { const n = PALIERS.filter(x => eq.sem.eau >= x).length, a = PALIERS[n - 1] || 0, b = PALIERS[n] || PALIERS[4]; E.pal = n; return { fait: n, suivant: b, p: n >= 5 ? 1 : borne((eq.sem.eau - a) / (b - a), .04, 1) }; }
const decorBaray = n => `<svg viewBox="0 0 390 200" preserveAspectRatio="xMidYMax slice" style="position:absolute;inset:0;width:100%;height:100%" aria-hidden="true">
  ${n > 0 ? [[60, 150], [120, 166], [262, 160], [330, 148], [200, 172]].map(([x, y], i) => `<g class="fl0" style="animation-delay:${-i * .7}s"><path d="M${x - 8} ${y}h16l-3 -13h-10z" fill="#ffb84a"/><path d="M${x - 11} ${y}h22l-4 5h-14z" fill="#ff8fa8"/><circle cx="${x}" cy="${y - 7}" r="16" fill="#ffd98a" opacity=".28"/></g>`).join('') : ''}
  ${n > 1 ? `<g class="fl0"><path d="M150 152q40 13 84 0l-10 13h-62z" fill="#e8472f"/><path d="M190 152v-32" stroke="#5a3a22" stroke-width="3"/><path d="M191 121q22 6 24 24h-24z" fill="#fff4d8"/><path d="M191 131h22v5h-22z" fill="#2aa5f0"/></g>` : ''}
  ${n > 2 ? [40, 96, 300, 352].map(x => `<g><path d="M${x} 180q2 -30 0 -44" stroke="#5a3a22" stroke-width="4" fill="none"/><circle cx="${x}" cy="126" r="17" fill="#ff8fa8"/><circle cx="${x - 11}" cy="134" r="11" fill="#ffb7c6"/><circle cx="${x + 11}" cy="133" r="12" fill="#ff7a98"/></g>`).join('') : ''}
  ${n > 3 ? `<g fill="none" stroke="#ffe28a" stroke-width="2.500"><path d="M0 74Q98 104 195 70T390 78"/></g>${Array.from({ length: 13 }, (_, i) => `<circle cx="${15 + i * 30}" cy="${[84, 89, 90, 86, 79, 73, 71, 71, 74, 79, 82, 83, 80][i]}" r="4.500" fill="${['#ff6b4a', '#ffe28a', '#6df0de'][i % 3]}"/>`).join('')}` : ''}
  ${n > 4 ? [[90, 40, '#ffe28a'], [290, 34, '#ff8fa8'], [196, 22, '#6df0de']].map(([x, y, c], j) => `<g class="art" style="transform-origin:${x}px ${y}px;animation-delay:${j * .8}s">${Array.from({ length: 12 }, (_, i) => `<path d="M${x} ${y - 7}V${y - 23}" stroke="${c}" stroke-width="3" stroke-linecap="round" transform="rotate(${i * 30} ${x} ${y})"/>`).join('')}</g>`).join('') : ''}</svg>`;
