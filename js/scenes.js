// Les moments de jeu : mots, combats, missions, documents, gardien, raid, ronde
let SORTIE = null; // appelé quand on quitte une scène en cours
let QC = null;     // question affichée

function plateau(contenu, cls = '') {
  const e = vue('jeu', `<div class="tp"><button class="rond" id="x" aria-label="${T('quitter')}">${ICONES.croix}</button><div class="trk" id="avt"><i style="width:0"></i></div><button class="rond" id="sn" aria-label="${T('son')}">${ic(SON.on ? 'son' : 'muet')}</button></div>${contenu}`, 'plateau ' + cls);
  $('#sn').onclick = () => { SON.on = !SON.on; E.son = SON.on; PARTIE.sauve(); $('#sn').innerHTML = ic(SON.on ? 'son' : 'muet'); };
  $('#x').onclick = async () => { if (await demande(T('quitterq'), T('quitterd'), 'sortir', 'rester')) { SON.taire(); SORTIE && SORTIE(); } };
  return e;
}
const avance = p => { const i = $('#avt i'); if (i) i.style.width = borne(p, 0, 1) * 100 + '%'; };
function demande(t, s, oui, non) { return new Promise(ok => { const d = document.createElement('div'); d.className = 'voile2 entre'; d.innerHTML = `<div class="plaque pile" role="dialog" aria-modal="true"><h2 class="ui" lang="${K() ? 'fr' : 'km'}" style="font-size:22px">${t}</h2><p class="note">${s}</p><button class="btn" id="n">${TT(non)}</button><button class="btn sobre" id="o">${TT(oui)}</button></div>`; $('#app').append(d); $('#n', d).focus(); const f = v => { d.remove(); ok(v); }; $('#n', d).onclick = () => f(false); $('#o', d).onclick = () => f(true); }); }
// Lance une scène et renvoie son résultat, ou null si l'élève sort
const scene = f => new Promise(ok => { let fini = false; const rend = v => { if (fini) return; fini = true; SORTIE = null; SON.taire(); ok(v); }; SORTIE = () => rend(null); f(() => fini).then(rend).catch(e => { console.error(e); rend(null); }); });

/* ---- une question, dans la zone z ---- */
const mfr = m => { const x = m.fr.match(/^(le |la |l’|les |un |une )(.*)$/); return x ? `<span class="art ${m.genre}">${x[1].trim()}</span>${/’$/.test(x[1]) ? '' : ' '}${esc(x[2])}` : esc(nb(m.fr)); };
const phraseT = (q, mot) => `${esc(nb(q.av))}<u class="${mot ? 'plein' : ''}">${mot ? esc(mot) : '<i>…</i>'}</u>${/’$/.test(q.bon) ? '' : ''}${esc(nb(q.ap))}`;
function question(q, z, o = {}) {
  QC = q; let rep; const p = new Promise(r => rep = r), S = { q, z, p }; const dit = () => SON.dire(q.u, q.voix);
  if (q.type === 'ordre') {
    const pieces = melange(q.jetons.map((t, i) => ({ t, i }))), pose = [];
    z.innerHTML = `<p class="consigne">${D(TX.construis)}</p><p class="enonce" lang="km">${q.km}</p><div class="rail" id="ra"></div><div class="pieces" id="pi"></div><button class="btn eau" id="ve" disabled>${TT('verifier')}</button>`;
    const dessine = () => { $('#ra', z).innerHTML = pose.map(x => `<button data-r="${x.i}">${esc(x.t)}</button>`).join('') + (pose.length === q.jetons.length ? `<span>${q.fin}</span>` : ''); $('#pi', z).innerHTML = pieces.map(x => `<button data-p="${x.i}" ${pose.includes(x) ? 'disabled' : ''}>${esc(x.t)}</button>`).join(''); $('#ve', z).disabled = pose.length < q.jetons.length; };
    dessine(); S.aide = () => { pose.length = 0; q.jetons.slice(0, 2).forEach(t => pose.push(pieces.find(x => x.t === t && !pose.includes(x)))); dessine(); };
    z.onclick = ev => {
      const a = ev.target.closest('[data-p]'), b = ev.target.closest('[data-r]'); if (S.fini) return;
      if (a) { pose.push(pieces.find(x => x.i === +a.dataset.p)); SON.fx.clic(); dessine(); } else if (b) { pose.splice(pose.findIndex(x => x.i === +b.dataset.r), 1); SON.fx.clic(); dessine(); }
      else if (ev.target.closest('#ve')) { const ok = pose.map(x => x.t).join(' ') === q.jetons.join(' '); $('#ra', z).classList.add(ok ? 'bon' : 'nul'); if (!ok && S.essai) { S.essai = 0; $('#ra', z).classList.remove('nul'); $('#ra', z).classList.add('sec2'); setTimeout(() => $('#ra', z).classList.remove('sec2'), 350); return SON.fx.faux(); } S.fini = 1; if (ok) dit().then(() => { }); rep({ ok }); }
    };
    return S;
  }
  const lang = q.type === 'km' || q.type === 'ecoute' ? 'km' : 'fr', ops = o.ordre || melange([q.bon, ...q.faux]), large = lang === 'fr' && ops.every(x => x.length <= 11), m = q.mot;
  z.innerHTML = (q.type === 'trou' ? `<p class="enonce" lang="fr">${phraseT(q)}</p>`
    : q.type === 'fr' ? `<p class="consigne">${D(TX.traduis)}</p><p class="enonce gros" lang="km">${m.km}</p>`
      : q.type === 'km' ? `<p class="consigne">${D(TX.comprends)}</p><p class="enonce gros" lang="fr"><button class="hp" id="hp" aria-label="${T('ecouter')}">${ic('son')}</button><span>${mfr(m)}</span></p>`
        : `<p class="consigne">${D(TX.ecoute)}</p><button class="onde" id="hp" aria-label="${T('ecouter')}">${ic('son')}${[40, 75, 100, 60, 85, 45, 70, 95, 55, 80, 35].map(h => `<b style="--h:${h}%"></b>`).join('')}</button>`)
    + `<div class="choix ${large ? 'c3' : ''}">${ops.map(x => `<button class="opt" lang="${lang}">${esc(nb(x))}</button>`).join('')}</div>`;
  const B = $$('.opt', z); S.aide = () => { const f = B.filter((b, i) => ops[i] !== q.bon && !b.disabled); if (f.length > 1) { f[0].disabled = true; f[0].classList.add('gris'); } };
  const joue = () => { const h = $('#hp', z); h && h.classList.add('joue'); dit().then(() => { h && h.classList.remove('joue'); if (q.type === 'ecoute' && !SON.pret(q.u) && !$('.secours', z) && $('.onde', z)) $('.onde', z).insertAdjacentHTML('afterend', `<p class="centre note secours" lang="fr">${esc(m.fr)}</p>`); }); }; // sans voix, le mot s'affiche
  if ($('#hp', z)) { $('#hp', z).onclick = joue; if (q.type === 'ecoute' || o.lit) setTimeout(joue, 260); }
  B.forEach((b, i) => b.onclick = () => {
    if (S.fini) return; const ok = ops[i] === q.bon;
    if (!ok && S.essai) { S.essai = 0; b.disabled = true; b.classList.add('gris', 'sec2'); return SON.fx.faux(); }
    S.fini = 1; B.forEach((x, j) => { x.disabled = true; if (ops[j] === q.bon) x.classList.add('bon'); else if (x === b) x.classList.add('nul', 'sec2'); else x.classList.add('gris'); });
    if (q.type === 'trou' && ok) $('.enonce', z).innerHTML = phraseT(q, q.bon);
    S.voix = ok ? dit() : Promise.resolve(); rep({ ok, b });
  });
  return S;
}
// Feuille de correction : la bonne réponse, puis la règle en khmer
function correction(q, u, z) {
  return new Promise(ok => {
    const r = q.type === 'trou' ? u.regles[q.regle] : null, d = document.createElement('div'); d.className = 'corr';
    d.innerHTML = `<div class="ligne"><span class="cd">${DESSIN.drone('ok')}</span><div><b class="ui" lang="${K() ? 'fr' : 'km'}">${T('faux')}</b><p class="juste" lang="fr">${q.type === 'trou' ? phraseT(q, q.bon) : q.type === 'ordre' ? esc(nb(q.fr)) : mfr(q.mot)}</p></div><button class="rond" id="hp2" aria-label="${T('ecouter')}">${ic('son')}</button></div>${r ? `<div class="regle"><b lang="fr">${esc(nb(r.t))}</b><p lang="km">${r.k}</p></div>` : `<div class="regle"><p lang="km">${q.type === 'ordre' ? q.km : q.mot.km}</p></div>`}<button class="btn" id="cs">${TT('continuer')}</button>`;
    z.append(d); const dit = () => SON.dire(q.u, q.voix); setTimeout(dit, 450); $('#hp2', d).onclick = dit; $('#cs', d).focus({ preventScroll: true }); $('#cs', d).onclick = () => { SON.taire(); d.classList.add('part'); setTimeout(() => { d.remove(); ok(); }, 180); };
  });
}
const etoiles = (faux, a = 1, b = 4) => faux <= a ? 3 : faux <= b ? 2 : 1;

const SCENES = {
  /* ---------------- les mots : écouter, reconnaître, assembler ---------------- */
  mots: (u, demi) => scene(async parti => {
    const L = u.mots.slice(demi * 9, demi * 9 + 9), total = 3 * 4 + 1; let pas = 0, faux = 0, juste = 0;
    const e = plateau(`<div class="etabli" style="background-image:url(img/salle${salle(Math.max(0, unites().findIndex(x => x[0] === u.k)))}.webp)"><div class="lampes" id="lp">${L.map((_, i) => `<i data-n="${i}"></i>`).join('')}</div>${DESSIN.drone()}</div><div class="corpsS" id="z"></div>`, 'mots'), z = $('#z', e), lampe = m => { const x = $(`#lp [data-n="${L.indexOf(m)}"]`); x && x.classList.add('on'); };
    for (let r = 0; r < 3; r++) {
      const trio = L.slice(r * 3, r * 3 + 3);
      z.innerHTML = `<p class="consigne">${D(TX.repete)}</p><div class="fiches">${trio.map((m, i) => `<button class="fiche g-${m.genre}" data-i="${i}"><span class="hp">${ic('son')}</span><b lang="fr">${mfr(m)}</b><span lang="km">${m.km}</span></button>`).join('')}</div><button class="btn" id="ok">${TT('continuer')}</button>`;
      const F = $$('.fiche', z); let stop = false; const dit = async i => { F.forEach((f, j) => f.classList.toggle('dit', i === j)); await SON.dire(u.k, trio[i].voix); F[i].classList.remove('dit'); };
      F.forEach((f, i) => f.onclick = () => { stop = true; dit(i); }); (async () => { await attend(380); for (let i = 0; i < 3 && !stop && !parti() && z.contains(F[0]); i++) { await dit(i); await attend(260); } })();
      await new Promise(ok => $('#ok', z).onclick = () => { stop = true; ok(); }); SON.taire(); SON.fx.carte(); avance(++pas / total); if (parti()) return null;
      const deja = L.slice(0, r * 3), qs = melange([...trio.map((m, i) => qMot(m, u, ['ecoute', 'fr', 'km'][(i + r) % 3])), ...(r ? tire(deja, 1).map(m => qMot(m, u, 'fr')) : [])]).slice(0, 4);
      for (const q of qs) { const S = question(q, z, { lit: q.type === 'km' }), a = await S.p; if (parti()) return null; note(q.mot.id, a.ok); if (a.ok) { juste++; lampe(q.mot); SON.fx.juste(juste); await Promise.race([S.voix, attend(1500)]); await attend(260); } else { faux++; SON.fx.faux(); await correction(q, u, e); } avance((pas += 3 / qs.length) / total); if (parti()) return null; }
    }
    // assemblage final : six paires
    const P = tire(L, 6), G = melange(P), Dd = melange(P); let sel = null, reste = 6;
    z.innerHTML = `<p class="consigne">${D(TX.associe)}</p><div class="paires"><div>${G.map(m => `<button data-c="f" data-i="${m.i}" lang="fr">${mfr(m)}</button>`).join('')}</div><div>${Dd.map(m => `<button data-c="k" data-i="${m.i}" lang="km">${m.km}</button>`).join('')}</div></div>`;
    await new Promise(ok => z.onclick = ev => {
      const b = ev.target.closest('[data-c]'); if (!b || b.disabled) return; if (b.dataset.c === 'f') SON.dire(u.k, 'w' + b.dataset.i);
      if (!sel || sel.dataset.c === b.dataset.c) { sel && sel.classList.remove('sel'); sel = b; b.classList.add('sel'); return SON.fx.clic(); }
      if (sel.dataset.i === b.dataset.i) { [sel, b].forEach(x => { x.classList.remove('sel'); x.classList.add('uni'); x.disabled = true; }); juste++; SON.fx.juste(6 - reste); if (!--reste) setTimeout(ok, 420); } else { faux++; [sel, b].forEach(x => { x.classList.add('sec2'); setTimeout(() => x.classList.remove('sec2'), 340); }); sel.classList.remove('sel'); SON.fx.faux(); }
      sel = null;
    }); z.onclick = null;
    avance(1); return { et: etoiles(faux, 2, 6), juste, faux, xp: 30, bo: 7, eau: 6 + juste };
  }),

  /* ---------------- combat ---------------- */
  combat: ({ u, c, i, rang, suite, briseurs = [], boss = false, tuto = false, reprise = null }) => scene(async parti => {
    const nomP = PANNES[c.p], PV = boss ? 2400 : tuto ? 420 : 1500, d = dept(); let pv = reprise ? borne(reprise.pv, PV * .3, PV) : PV, vmax = coeursMax() + (reprise ? 1 : 0), vie = vmax, en = tuto ? 0 : Math.min(3, energieDepart()), base = mod('acier') ? 2 : 0, serie = base, faux = reprise ? reprise.faux : 0, juste = 0, meilleure = 0;
    const F = { bouclier: 0, double: 0, acide: 0, bo2: 0, tient: 0, calme: mod('calme') ? 1 : 0, vague: 0 }; let file = [...suite], cass = [...briseurs], seuils = boss ? [.66, .33].filter(x => pv / PV > x) : [], mur = false;
    const e = plateau(`<div class="arene" id="ar" style="background-image:url(img/salle${tuto ? 1 : salle(i)}.webp)"><div class="pvb"><div class="ligne"><b lang="${K() ? 'fr' : 'km'}">${boss && !K() ? 'មេ' : ''}${nomP[K()]}</b>${K() ? '' : `<small lang="fr">${nomP[1]}</small>`}<span class="num pousse" id="pvn">${Math.round(pv)}</span></div><div class="trk pv"><i id="pvi" style="width:${pv / PV * 100}%"></i></div></div>
      <div class="monstre ${boss ? 'grand' : ''}" id="mo" style="--c:${nomP[2]}">${DESSIN.panne(c.p, rang)}</div><div class="moiA" id="ma">${DESSIN.perso(E.a)}</div><div class="combo" id="co" aria-live="polite"></div></div>
      <div class="poste"><div class="etatJ"><span class="coeurs" id="cq"></span><button class="pouv" id="po"><span>${ic(d[0])}</span><small lang="${K() ? 'fr' : 'km'}">${d[K() ? 2 : 1]}</small></button></div><div id="z" class="corpsC"></div></div>`, 'combat' + (boss ? ' boss' : ''));
    const mo = $('#mo', e), z = $('#z', e), ar = $('#ar', e); let S = null;
    const vies = () => $('#cq').innerHTML = Array.from({ length: vmax }, (_, k) => ic('coeur', k < vie ? '' : 'vide')).join('');
    const energie = () => { const p = $('#po'); p.style.setProperty('--p', en / 3); p.classList.toggle('pret', en >= 3); p.disabled = en < 3; $('.astuce', e)?.remove(); if (en >= 3 && !E.vu.pouv) $('.etatJ', e).insertAdjacentHTML('beforeend', `<p class="astuce pop">${D(TX.tut3)}</p>`); p.setAttribute('aria-label', `${T('pouvoir')} ${en}/3`); };
    const chiffre = (t, cl = '') => { const b = document.createElement('b'); b.className = 'dg ' + cl; b.textContent = t; b.style.left = 44 + Math.random() * 16 + '%'; ar.append(b); setTimeout(() => b.remove(), 950); };
    const blesse = (n, cl) => { n = Math.round(n); pv = Math.max(0, pv - n); chiffre('−' + n, cl); $('#pvi').style.width = pv / PV * 100 + '%'; $('#pvn').textContent = pv; mo.classList.remove('touche'); void mo.offsetWidth; mo.classList.add('touche'); };
    const message = (t, cl = '') => { const m = document.createElement('div'); m.className = 'annonce ' + cl; m.innerHTML = t; ar.append(m); setTimeout(() => m.remove(), 1500); };
    const combo = () => { const c0 = $('#co'); c0.innerHTML = serie >= 3 ? `<b class="pop">×${serie >= 6 ? 2 : '1,5'}</b><small>${T('serie')} ${serie}</small>` : ''; };
    const lance = async cl => { const j = document.createElement('span'); j.className = 'jet ' + (cl || ''); j.innerHTML = ic(d[0]); ar.append(j); await attend(250); j.remove(); };
    vies(); energie();
    if (boss) { ar.insertAdjacentHTML('beforeend', `<div class="entreeB"><b class="moul" lang="${K() ? 'fr' : 'km'}">${K() ? 'Le gardien' : 'មេប៉ាន'}</b><span lang="fr">${nomP[1]}</span></div>`); SON.fx.porte(); SON.dire('jeu', 'r_gardien'); await attend(1900); $('.entreeB', e)?.remove(); if (parti()) return null; }
    $('#po').onclick = async () => {
      if (en < 3 || !S || S.fini) return; en = 0; E.vu.pouv = 1; energie(); SON.fx.pouvoir(); $('#ma').classList.add('brille'); setTimeout(() => $('#ma')?.classList.remove('brille'), 700); message(`${ic(d[0])}<span>${D([d[4], d[5]])}</span>`, 'pv');
      const f = { mur: () => F.bouclier = 1, double: () => F.double = 1, retire: () => S.aide && S.aide(), soin: () => { vie = Math.min(vmax, vie + 1); vies(); }, acide: () => F.acide = 3, vague: () => { blesse(170 * force(), 'eau'); F.vague += 8; SON.fx.eau(); }, regle: () => { const r = S.q.type === 'trou' ? u.regles[S.q.regle] : null; $('.indice', z)?.remove(); z.insertAdjacentHTML('beforeend', `<p class="indice" lang="km">${r ? r.k : S.q.type === 'ordre' ? 'ពាក្យដំបូង៖ ' + S.q.jetons[0] : S.q.mot.fr + ' = ' + S.q.mot.km}</p>`); blesse(80 * force()); }, boulons: () => { F.bo2 = 1; blesse(90 * force()); }, essai: () => S.essai = 1, passe: () => { S.fini = 1; S.saute && S.saute(); }, serie: () => F.tient = 1 }[d[6]]; f && f();
    };
    const total = PV; let tours = 0;
    while (pv > 0 && vie > 0) {
      if (seuils.length && pv / PV <= seuils[0]) { seuils.shift(); mur = true; mo.insertAdjacentHTML('beforeend', '<div class="murB"></div>'); SON.fx.porte(); message(D(TX.bouclier)); await attend(900); if (parti()) return null; }
      if (!file.length) file = boss ? melange([...suite]).slice(0, 5) : pourCombat(u, rang).slice(0, 5);
      const q = mur && cass.length ? cass.shift() : file.shift(); e.classList.toggle('long', q.type === 'ordre'); S = question(q, z); const saut = new Promise(r => S.saute = () => r({ saut: 1 }));
      const a = await Promise.race([S.p, saut]); tours++; if (parti()) return null; if (a.saut) { await attend(300); continue; }
      if (q.mot) note(q.mot.id, a.ok);
      if (a.ok) {
        juste++; serie++; meilleure = Math.max(meilleure, serie); en = Math.min(3, en + 1); energie(); combo(); SON.fx.juste(serie);
        await lance(serie >= 6 ? 'fort' : ''); if (parti()) return null;
        let k = 100 * force() * (serie >= 6 ? 2 : serie >= 3 ? 1.5 : 1) * (.93 + Math.random() * .14); if (F.double) { k *= 2; F.double = 0; } if (mod('oreille') && q.type === 'ecoute') k *= 1.5; if (mod('marteau') && q.type === 'ordre') k *= 1.5; if (mod('souffle') && vie === 1) k *= 1.5;
        if (mur) { mur = false; $('.murB', mo)?.classList.add('casse'); setTimeout(() => $('.murB', mo)?.remove(), 500); SON.fx.verre(); message(D(TX.brise), 'ok'); k += 60; }
        blesse(k, k > 180 ? 'crit' : ''); k > 180 ? SON.fx.critique() : SON.fx.coup(); if (F.acide) { F.acide--; await attend(200); blesse(60, 'acide'); }
        await Promise.race([S.voix || attend(1300), attend(2600)]); await attend(380);
      } else {
        faux++; if (F.tient) F.tient = 0; else serie = base; combo(); if (q.type === 'trou') E.err[q.u + ':' + q.regle] = (E.err[q.u + ':' + q.regle] || 0) + 1;
        await attend(260); mo.classList.add('attaque'); setTimeout(() => mo.classList.remove('attaque'), 620); await attend(240); if (parti()) return null;
        if (F.bouclier || F.calme) { if (F.bouclier) F.bouclier = 0; else F.calme = 0; SON.fx.verre(); message(`${ic('gci')}<span>${D(['ការពារបាន!', 'Protégé !'])}</span>`, 'ok'); } else { vie--; vies(); SON.fx.aie(); ar.classList.add('secoue'); $('#ma').innerHTML = DESSIN.perso(E.a, 'aie'); setTimeout(() => { ar.classList.remove('secoue'); const m = $('#ma'); if (m) m.innerHTML = DESSIN.perso(E.a); }, 700); try { navigator.vibrate && navigator.vibrate(60); } catch (x) { /* rien */ } }
        if (mur) { pv = Math.min(PV, pv + 80); $('#pvi').style.width = pv / PV * 100 + '%'; $('#pvn').textContent = pv; }
        if (vie > 0) { await correction(q, u, e); if (parti()) return null; } if (!mur && q.type !== 'ecoute') file.splice(Math.min(3, file.length), 0, q.type === 'trou' ? q : q);
      }
      avance(1 - pv / total);
    }
    if (pv <= 0) { mo.classList.add('ko'); SON.fx.critique(); z.innerHTML = ''; ar.insertAdjacentHTML('beforeend', cotillons(34)); await attend(420); SON.fx.gagne(); SON.dire('jeu', boss ? 'r_bravo' : 'r_reparee'); await attend(1300); return { et: etoiles(faux), juste, faux, meilleure, xp: boss ? 110 : tuto ? 20 : 45, bo: (boss ? 40 : tuto ? 10 : 12) * (F.bo2 ? 2 : 1), eau: (boss ? 25 : 5) + juste + F.vague }; }
    SON.fx.perdu(); return { perdu: true, juste, faux, eau: juste, pv };
  }),

  /* ---------------- mission : lire les questions, écouter, répondre ---------------- */
  mission: u => scene(async parti => {
    const p = PNJ[u.pnj], b = u.femme ? { p: 2, c: 2, ch: 0, h: 1, v: '#1f7fe0', k: 'vert' } : { p: 3, c: 0, ch: 0, h: 0, v: '#e8472f', k: 'bleu' }, Q = u.questions.map(q => ({ ...q, ops: melange([q.bon, ...q.faux]) })); let conf = 3, faites = 0, faux = 0, ecoutes = 0, ouvert = false, lecture = false, tour = 0;
    const e = plateau(`<div class="telecom"><div class="gens"><div id="pa">${DESSIN.perso(p[5])}</div><div class="fil"><b>${esc(p[0])}</b><small lang="fr">${p[2]}, ${p[1]}</small><div class="onde2" id="on">${Array.from({ length: 16 }, (_, i) => `<b style="--h:${30 + (i * 37) % 70}%"></b>`).join('')}</div></div><div id="pb">${DESSIN.perso(b)}</div></div><p class="ctx">${K() ? '' : u.contexte}${K() ? esc(u.projet[1]) + '.' : ''}</p><div class="deux" id="ap" hidden><button class="lien" id="re">${D(TX.reecoute)}</button><button class="lien" id="tx">${D(TX.texte)}</button></div><div class="bulles" id="bu" hidden></div></div>
      <div class="corpsS" id="z"><div class="ligne"><p class="consigne" id="cs">${D(TX.lisq)}</p><span class="conf pousse" id="cf" aria-label="${T('confiance')}"></span></div>${Q.map((q, i) => `<section class="qc" data-q="${i}"><p lang="fr">${esc(nb(q.q))}</p><div class="choix ${q.ops.every(x => x.length <= 12) ? 'c3' : ''}">${q.ops.map(o => `<button class="opt" lang="fr" disabled>${esc(nb(o))}</button>`).join('')}</div></section>`).join('')}<button class="btn eau" id="ec">${TT('pretecoute')}</button></div>`, 'mission');
    const jauge = () => $('#cf').innerHTML = [1, 2, 3].map(x => ic('etoile', x <= conf ? 'on' : '')).join(''); jauge();
    const lit = async () => {
      if (lecture) return; lecture = true; const t = ++tour; ecoutes++; $('#ec').hidden = true; $('#on').classList.add('joue'); $('#cs').innerHTML = D(TX.ecouteq); $$('.qc:not(.ok) .opt', e).forEach(x => { if (!x.classList.contains('gris')) x.disabled = false; });
      const bu = $('#bu'); bu.innerHTML = u.dialogue.map((d, i) => `<p class="${d.qui === 'A' ? 'a' : 'b'}" data-l="${i}" lang="fr">${esc(nb(d.t))}</p>`).join('');
      for (let i = 0; i < u.dialogue.length; i++) { if (parti() || !lecture || t !== tour) return; const d = u.dialogue[i], A = d.qui === 'A', q = $(A ? '#pa' : '#pb'); if (!q) return; q.innerHTML = DESSIN.perso(A ? p[5] : b, 'parle'); q.classList.add('dit'); $$('#bu p').forEach((x, j) => x.classList.toggle('dit', i === j)); const v = await SON.dire(u.k, d.voix); if (!v && !SON.pret(u.k) && $('#bu')) { $('#bu').hidden = false; await attend(500 + d.t.length * 45); } if (parti() || !q.isConnected) return; q.innerHTML = DESSIN.perso(A ? p[5] : b); q.classList.remove('dit'); if (t !== tour || !lecture) return; await attend(230); }
      if (t !== tour || !lecture) return;
      lecture = false; $('#on').classList.remove('joue'); $('#ap').hidden = false; $$('#bu p').forEach(x => x.classList.remove('dit'));
    };
    PAUSE = () => { if (!lecture || !$('#ec')) return; lecture = false; tour++; $('#on').classList.remove('joue'); $('#ap').hidden = true; $('#ec').hidden = false; }; // page quittée pendant l'écoute : on réécoutera depuis le début
    $('#ec').onclick = () => { SON.fx.clic(); e.scrollTo({ top: 0, behavior: 'smooth' }); lit(); }; $('#re').onclick = () => { $('#ap').hidden = true; lit(); };
    $('#tx').onclick = () => { ouvert = !ouvert; $('#bu').hidden = !ouvert; $('#tx').innerHTML = D(ouvert ? TX.cacher : TX.texte); }; $('#bu').onclick = ev => { const l = ev.target.closest('[data-l]'); if (l && !lecture) SON.dire(u.k, 'd' + l.dataset.l); };
    await new Promise(ok => $$('.qc', e).forEach((s, i) => $$('.opt', s).forEach((o, j) => o.onclick = () => {
      if (s.classList.contains('ok')) return; if (Q[i].ops[j] === Q[i].bon) { o.classList.add('bon'); s.classList.add('ok'); $$('.opt', s).forEach(x => { x.disabled = true; if (x !== o) x.classList.add('gris'); }); SON.fx.juste(faites); avance(++faites / 3); if (faites === 3) setTimeout(ok, 900); }
      else { o.classList.add('gris', 'sec2'); o.disabled = true; faux++; conf = Math.max(1, conf - 1); jauge(); SON.fx.faux(); }
    }))); lecture = false; PAUSE = null; SON.taire();
    return { et: conf, juste: 3, faux, xp: 40, bo: 10, eau: 12, mission: true, pnj: p };
  }),

  /* ---------------- document : la production de l'unité ---------------- */
  doc: u => scene(async parti => {
    const L = u.lignes, p = PNJ[u.pnj]; let faux = 0;
    const e = plateau(`<div class="bureau"><p class="consigne">${D(TX.complete)}</p><article class="papier" id="pp"><header><b lang="fr">${esc(nb(u.doc))}</b><small lang="fr">${esc(nb(u.projet[1]))}</small></header>${L.map((l, i) => `<p lang="fr" data-l="${i}">${phraseT(l)}</p>`).join('')}<footer lang="fr">${esc(E.nom)}, ${E.classe}</footer></article></div><div class="corpsC bas" id="z"></div>`, 'doc'), z = $('#z');
    for (let i = 0; i < L.length; i++) {
      $$('#pp p').forEach((x, j) => x.classList.toggle('ici', i === j)); $(`#pp [data-l="${i}"]`).scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      const ops = melange([L[i].bon, ...L[i].faux]); z.innerHTML = `<div class="choix ${ops.every(x => x.length <= 11) ? 'c3' : ''}">${ops.map(o => `<button class="opt" lang="fr">${esc(o)}</button>`).join('')}</div>`;
      await new Promise(ok => $$('.opt', z).forEach((b, j) => b.onclick = () => { if (ops[j] === L[i].bon) { b.classList.add('bon'); $$('.opt', z).forEach(x => x.disabled = true); $(`#pp [data-l="${i}"]`).innerHTML = phraseT(L[i], L[i].bon); SON.fx.juste(i); avance((i + 1) / (L.length + 1)); setTimeout(ok, 620); } else { faux++; b.disabled = true; b.classList.add('gris', 'sec2'); SON.fx.faux(); } })); if (parti()) return null;
    }
    $$('#pp p').forEach(x => x.classList.remove('ici')); $('.consigne', e).innerHTML = D(TX.docpret); z.innerHTML = `<button class="btn" id="en">${TT('envoyer')}</button>`; $('#en').focus({ preventScroll: true });
    await new Promise(ok => $('#en').onclick = ok); SON.fx.envoi(); $('#pp').classList.add('part'); avance(1); await attend(850); if (parti()) return null;
    return { et: etoiles(faux, 0, 2), juste: L.length, faux, xp: 45, bo: 12, eau: 14, doc: true, pnj: p };
  }),

  /* ---------------- boss de la semaine : soixante secondes ---------------- */
  raid: () => scene(async parti => {
    const eq = SERVEUR.equipe(E), kP = eq.boss, P = PANNES[kP], src = unites().filter((_, i) => i <= Math.max(enCours(), 0)).map(x => unite(x[0])); let pv = Math.max(0, eq.pv - eq.sem.deg), fait = 0, juste = 0, serie = 0, temps = 60;
    await Promise.all(src.slice(-2).map(u => SON.charge(u.k)));
    const e = plateau(`<div class="arene" id="ar" style="background-image:url(img/salle${1 + graine(E.eq.sem) % 9}.webp)"><div class="pvb"><div class="ligne"><b lang="${K() ? 'fr' : 'km'}">${P[K()]}</b><span class="num pousse" id="pvn">${pv}</span></div><div class="trk pv"><i id="pvi" style="width:${pv / eq.pv * 100}%"></i></div></div><div class="monstre grand" id="mo" style="--c:${P[2]}">${DESSIN.panne(kP, 3)}</div>
      <div class="file">${eq.membres.slice(0, 4).map(m => `<span>${DESSIN.perso(m.a)}</span>`).join('')}<span class="toi">${DESSIN.perso(E.a, 'rire')}</span></div><div class="combo" id="co"></div><div class="chrono"><b class="num" id="ch">60</b></div></div><div class="corpsC" id="z"></div>`, 'raid'), z = $('#z'), ar = $('#ar');
    z.innerHTML = `<p class="centre" style="font-size:19px">${D(TX.raidt)}</p><button class="btn" id="go">${TT('attaque')}</button>`; await new Promise(ok => $('#go').onclick = ok); if (parti()) return null; SON.fx.porte();
    const t0 = Date.now(), tic = setInterval(() => { temps = Math.max(0, 60 - (Date.now() - t0) / 1000); const c = $('#ch'); if (c) { c.textContent = Math.ceil(temps); avance(1 - temps / 60); c.parentNode.classList.toggle('fin', temps < 10); } }, 200);
    while (temps > 0 && pv > 0) {
      const u = src[Math.random() * src.length | 0], q = Math.random() < .5 ? qTrou(tire(u.regles[Math.random() * 3 | 0].items, 1)[0], u) : qMot(tire(u.mots, 1)[0], u, Math.random() < .5 ? 'fr' : 'km'); const S = question({ ...q, voix: 'zz' }, z);
      const a = await Promise.race([S.p, new Promise(r => { const v = setInterval(() => { if (temps <= 0 || parti()) { clearInterval(v); r({ fin: 1 }); } if (S.fini) clearInterval(v); }, 150); })]); if (parti()) { clearInterval(tic); return null; } if (a.fin) break;
      if (q.mot) note(q.mot.id, a.ok);
      if (a.ok) { juste++; serie++; const k = Math.min(pv, Math.round(12 * force() * (serie >= 6 ? 2 : serie >= 3 ? 1.5 : 1))); fait += k; pv -= k; $('#pvi').style.width = pv / eq.pv * 100 + '%'; $('#pvn').textContent = pv; const b = document.createElement('b'); b.className = 'dg' + (k > 20 ? ' crit' : ''); b.textContent = '−' + k; b.style.left = 42 + Math.random() * 18 + '%'; ar.append(b); setTimeout(() => b.remove(), 900); $('#mo').classList.remove('touche'); void $('#mo').offsetWidth; $('#mo').classList.add('touche'); SON.fx.juste(serie); SON.fx.coup(.7); await attend(300); } else { serie = 0; SON.fx.faux(); await attend(850); }
      $('#co').innerHTML = serie >= 3 ? `<b class="pop">×${serie >= 6 ? 2 : '1,5'}</b>` : ''; if (parti()) { clearInterval(tic); return null; }
    }
    clearInterval(tic); return { raid: true, deg: fait, juste, vaincu: pv <= 0, eau: Math.round(juste * 1.5) };
  }),

  /* ---------------- ronde du jour : dix mots à revoir ---------------- */
  ronde: () => scene(async parti => {
    const dus = aRevoir(), ids = [...dus.slice(0, 10), ...tire(motsVus().filter(x => !dus.includes(x)), 10)].slice(0, 10); let juste = 0, faux = 0;
    const e = plateau(`<div class="guet"><div class="ciel2"></div><div class="lant" id="la">${ids.map((_, i) => `<i data-n="${i}">${ic('lanterne')}</i>`).join('')}</div>${DESSIN.drone()}</div><div class="corpsS" id="z"></div>`, 'ronde'), z = $('#z');
    for (let n = 0; n < ids.length; n++) { const m = motDe(ids[n]), u = unite(ids[n].split(':')[0]); await SON.charge(u.k); if (parti()) return null; const b = (E.m[ids[n]] || [0])[0], q = qMot(m, u, b < 2 ? 'km' : b < 4 ? tire(['fr', 'ecoute'], 1)[0] : 'fr', 3), S = question(q, z, { lit: q.type === 'km' }), a = await S.p; if (parti()) return null; note(m.id, a.ok); if (a.ok) { juste++; $(`#la [data-n="${n}"]`).classList.add('on'); SON.fx.juste(n); await Promise.race([S.voix, attend(1400)]); await attend(200); } else { faux++; SON.fx.faux(); await correction(q, u, e); } avance((n + 1) / ids.length); }
    return { ronde: true, juste, faux, xp: 15 + juste, bo: 5 + (faux ? 0 : 5), eau: 5 + juste };
  }),
};

/* ---------------- enchaînement d'une étape ---------------- */
async function joue(i, j, reprise = null) {
  const [k] = unites()[i], u = unite(k), c = chapitre(i), t = ETAPES[j]; E.lu = [i, j]; await Promise.race([SON.charge(k), attend(2500)]); SON.charge('jeu'); let r;
  if (t === 'mots') r = await SCENES.mots(u, j ? 1 : 0);
  if (t === 'combat' && !reprise) await briefing(u, GRAM[j], c, i);
  if (t === 'combat') r = await SCENES.combat({ u, c, i, rang: GRAM[j], suite: pourCombat(u, GRAM[j]), reprise });
  if (t === 'mission') r = await SCENES.mission(u);
  if (t === 'doc') r = await SCENES.doc(u);
  if (t === 'boss') { if (!reprise) await recit(TX.avantboss, c, i, 'attaque'); const g = pourGardien(u); r = await SCENES.combat({ u, c, i, rang: 3, suite: g.suite, briseurs: g.briseurs, boss: true, reprise }); }
  if (!r) return va('unite', { i });
  if (r.perdu) return repli(i, j, r);
  const neuf = valide(k, j, r.et), f = neuf ? 1 : .4, g = gagne({ xp: r.xp * f * (.8 + .1 * r.et), bo: r.bo * f, eau: r.eau * (neuf ? 1 : .6) });
  await bilan(r, g, t); if (t === 'boss' && neuf) return apresGardien(i, c, k); va('unite', { i, neuf: j + 1 });
}
function bilan(r, g, t) {
  return new Promise(ok => {
    const titre = t === 'mission' ? D(['បេសកកម្មជោគជ័យ!', 'Mission accomplie !']) : t === 'doc' ? D(TX.envoye) : t === 'mots' || t === 'ronde' ? D(TX.termine) : D(TX.victoire), nv = niveau();
    const e = vue('bilan', `<div class="lueur"></div>${cotillons()}<div class="bil"><div class="etg">${[1, 2, 3].map(x => `<span data-e="${x}">${ic('etoile')}</span>`).join('')}</div><h1 class="moul" lang="${K() ? 'fr' : 'km'}">${titre}</h1>
      ${r.pnj ? `<div class="merci"><span>${DESSIN.perso(r.pnj[5], 'rire')}</span><p class="bulle g" lang="fr">${nb(tire(r.doc ? ['Merci {} ! C’est clair et bien écrit.', 'Bravo {}, ton document est parfait !', 'Super travail, {} ! Je l’envoie à l’équipe.'] : ['Merci {} ! Tu nous aides beaucoup.', 'Parfait ! Grâce à toi, on peut continuer.', 'Bien joué, {} ! Tu as tout compris.'], 1)[0]).replace('{}', esc(E.nom))}</p></div>` : `<div class="heros">${DESSIN.perso(E.a, 'rire')}</div>`}
      <div class="plaque gains"><div><span>${ic('etoile')}</span><p>${D(TX.xp)}</p><b class="num">+${g.xp}</b></div><div class="trk"><i id="xp" style="width:${Math.max(0, (nv.r - g.xp) / nv.s * 100)}%"></i></div><div><span>${ic('boulon')}</span><p>${D(TX.boulons)}</p><b class="num">+${g.bo}</b></div><div><span style="color:#8fdcff">${ic('eau')}</span><p>${D(TX.eau)}</p><b class="num">+${g.eau}</b></div></div>
      ${g.niv ? `<p class="nivp pop">${D(TX.niveauplus)} <b class="num">${g.niv}</b></p>` : ''}<button class="btn" id="ok">${TT('continuer')}</button></div>`, 'bilan');
    [1, 2, 3].forEach(x => setTimeout(() => { const s = $(`[data-e="${x}"]`, e); if (s && x <= (r.et || 3)) { s.classList.add('on'); SON.fx.etoile(x); } }, 260 + x * 300)); setTimeout(() => { const b = $('#xp', e); if (b) b.style.width = nv.p * 100 + '%'; SON.fx.piece(); }, 1300); if (g.niv) setTimeout(SON.fx.pouvoir, 1500);
    $('#ok', e).onclick = () => { SON.fx.clic(); ok(); };
  });
}
async function repli(i, j, r) {
  const u = unite(unites()[i][0]), g = gagne({ eau: r.eau, xp: 5 }), R = u.regles[GRAM[j] ?? 0];
  const e = vue('repli', `<div class="bil"><div class="heros">${DESSIN.perso(E.a, 'calme')}</div><h1 class="moul" lang="${K() ? 'fr' : 'km'}">${D(TX.repli)}</h1><p class="centre">${D(TX.replit)} ${D(TX.replit2)}</p><div class="plaque pile">${(j === 7 ? u.regles : [R]).map(x => `<div class="regle"><b lang="fr">${esc(nb(x.t))}</b><p lang="km">${x.k}</p></div>`).join('')}</div><button class="btn" id="re">${TT('recommencer')}</button><button class="lien" id="un">${D(TX.retour)}</button></div>`, 'bilan'); SON.dire('jeu', 'r_repli');
  $('#re', e).onclick = () => joue(i, j, { pv: r.pv, faux: r.faux }); $('#un', e).onclick = () => va('unite', { i });
}
async function apresGardien(i, c, k) { // victoire de l'histoire, relique, module, page vraie
  await new Promise(ok => { const e = vue('relique', `<div class="lueur"></div>${cotillons(50)}<div class="bil"><p class="ui centre" style="font-size:20px" lang="${K() ? 'fr' : 'km'}">${T('relique')}</p><div class="medaillon pop">${ic(c.r[2])}</div><h1 class="moul" lang="${K() ? 'fr' : 'km'}">${c.r[K()]}</h1>${K() ? '' : `<p class="note centre" lang="fr">${c.r[1]}</p>`}<div class="plaque"><p>${D(c.f)}</p></div><button class="btn" id="ok">${TT('continuer')}</button></div>`, 'bilan'); SON.fx.pouvoir(); $('#ok', e).onclick = ok; });
  const libres = MODULES.filter(m => !mod(m[0])); if (libres.length) await new Promise(ok => {
    const trois = tire(libres, 3), e = vue('module', `<div class="bil"><h1 class="moul" lang="${K() ? 'fr' : 'km'}">${D(TX.module)}</h1><div class="deps">${trois.map(m => `<button data-m="${m[0]}">${ic(m[5])}<span><b>${D([m[1], m[2]])}</b><small>${D([m[3], m[4]])}</small></span></button>`).join('')}</div></div>`, 'bilan');
    e.onclick = ev => { const b = ev.target.closest('[data-m]'); if (!b) return; E.mods.push(b.dataset.m); PARTIE.sauve(); SON.fx.gagne(); b.setAttribute('aria-pressed', true); setTimeout(ok, 620); };
  });
  await pageVraie(i, c); if (nbFinies() === nbU()) await generique(); va('machine', { i: Math.min(i + 1, nbU() - 1) });
}
const pageVraie = (i, c) => new Promise(ok => { const e = vue('vraie', `<div class="rimg" style="background-image:url(img/salle${salle(i)}.webp);height:38%"></div><div class="bil haut0"><p class="ui" style="color:var(--aqua);font-size:18px" lang="${K() ? 'fr' : 'km'}">${T('vraifait')}</p><h1 class="moul" lang="${K() ? 'fr' : 'km'}" style="text-align:left">${c.l[K()]}</h1><p style="font-size:18px">${D(c.h)}</p>${K() ? '' : `<p class="note" lang="fr">${nb(c.h[1])}</p>`}<button class="btn" id="ok">${TT('continuer')}</button></div>`, 'bilan'); $('#ok', e).onclick = () => { SON.fx.carte(); ok(); }; });
const generique = () => new Promise(ok => { const e = vue('fin', `<img class="fondf" src="img/jour.webp" alt="">${cotillons(70)}<div class="bil" style="margin-top:auto"><h1 class="moul" lang="km" style="font-size:40px">អង្គរ ២០៥០</h1><div class="plaque pile"><p>${D(TX.fin1)}</p><div class="file" style="position:static;justify-content:center">${Object.values(PNJ).map(p => `<span>${DESSIN.perso(p[5], 'rire')}</span>`).join('')}</div></div><button class="btn" id="ok">${TT('continuer')}</button></div>`, 'bilan'); SON.fx.gagne(); setTimeout(SON.fx.gagne, 1200); $('#ok', e).onclick = ok; });
