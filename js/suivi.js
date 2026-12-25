// Vue de coordination. Réels : classes, effectifs, unités, dates, mots de la séance. Exemples : l'activité des élèves, en attendant la base commune.
const EXEMPLE = c => { // activité fictive mais stable, pour montrer l'écran
  const h = k => (graine(c + k) % 1000) / 1000, n = CLASSES[c].n, act = Math.round(n * (.42 + .5 * h('a'))), lent = Math.round((n - act) * .6);
  return { n, act, lent, abs: n - act - lent, eau: Math.round(act * (45 + 60 * h('e'))), err: [0, 1, 2].map(i => Math.round(14 + 44 * h('r' + i))), av: Math.round(18 + 60 * h('v')) };
};
const uniteDu = (c, d = iso()) => { const l = CLASSES[c].u; let r = 0; l.forEach((u, i) => { if (u[1] <= d) r = i; }); return r; };
const jourFr = d => { const [a, m, j] = d.split('-').map(Number); return ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'][new Date(a, m - 1, j).getDay()] + ' ' + (j === 1 ? '1er' : j) + ' ' + MOIS_FR[m - 1]; };
ECRANS.suivi = ({ y = 'I1', c = '' } = {}) => {
  if (LG.av === undefined) LG.av = LG.v; LG.v = 'fr';
  if (!c) {
    const L = SERVEUR.NOMS.filter(x => x.startsWith(y)), X = L.map(x => [x, EXEMPLE(x)]);
    const e = vue('suivi', `${barre('Coordination', 'accueil')}<div class="page"><div class="onglets o4" role="tablist">${['I1', 'I2', 'I3', 'I4'].map(a => `<button role="tab" aria-selected="${a === y}" data-y="${a}"><b class="num">${a}</b><small>${SERVEUR.NOMS.filter(x => x.startsWith(a)).reduce((s, x) => s + CLASSES[x].n, 0)} inscrits</small></button>`).join('')}</div>
      <table class="tsuivi"><caption>Élèves actifs cette semaine (exemple)</caption><thead class="sr"><tr><th>Classe</th><th>Unité</th><th>Actifs</th></tr></thead><tbody>${X.map(([x, d]) => { const u = unite(CLASSES[x].u[uniteDu(x)][0]), p = d.act / d.n; return `<tr data-c="${x}"><th scope="row"><button data-c="${x}">${x.slice(3)}</button></th><td><b>PAP ${u.vol}, unité ${u.num}</b><small>${esc(nb(u.titre))}</small></td><td><div class="ligne" style="gap:8px"><div class="trk"><i style="width:${p * 100}%"></i></div><b class="num">${d.act}/${d.n}</b></div>${p < .6 ? `<small class="alerte">${ic('cloche')} à relancer</small>` : ''}</td></tr>`; }).join('')}</tbody></table>
      <p class="note">Réels : classes, effectifs, unités et dates. L’activité est un exemple : elle viendra de la base commune. L’accès sera alors protégé.</p></div>`);
    e.addEventListener('click', ev => { const a = ev.target.closest('[data-y]'), b = ev.target.closest('[data-c]'); if (a) va('suivi', { y: a.dataset.y }); else if (b) va('suivi', { y, c: b.dataset.c }); }); return;
  }
  const d = EXEMPLE(c), i = uniteDu(c), [k, dep] = CLASSES[c].u[i], u = unite(k), sv = CLASSES[c].u[i + 1], S = SEANCES[c.slice(0, 2)].filter(x => x >= iso()).slice(0, 5), noms = ['Sokha', 'Vichea', 'Leakhena', 'Pisey', 'Samnang', 'Kanha'].filter((_, j) => (graine(c + j) % 3) > 0).slice(0, 3);
  const e = vue('suivi', `${barre(`${c}, ${d.n} inscrits`, 'suivi')}<div class="page"><p><b>Prêt-à-parler ${u.vol}, unité ${u.num} : ${esc(nb(u.titre))}</b><br><small>${dep <= iso() ? 'depuis le' : 'à partir du'} ${jourFr(dep)}${sv ? `, puis ${esc(nb(unite(sv[0]).titre))} le ${jourFr(sv[1])}` : ''}</small></p>
    <section class="bloc"><h2 class="ui" lang="fr">Mots de la séance</h2><p class="note">À donner à la fin du cours : chaque élève présent rapporte 50 d’eau à l’équipe.</p><table class="tmots"><tbody>${S.map(x => `<tr><td>${jourFr(x)}</td><th scope="row">${esc(motSeance(c, x).fr)}</th></tr>`).join('')}</tbody></table></section>
    <section class="bloc"><h2 class="ui" lang="fr">À revoir en classe</h2><p class="note">Part d’erreurs dans les combats (exemple)</p>${u.regles.map((r, j) => [r, d.err[j]]).sort((a, b) => b[1] - a[1]).map(([r, p]) => `<div class="err1"><span>${esc(nb(r.t))}</span><b class="num">${p}${'\u00a0'}%</b><div class="trk"><i style="width:${p}%"></i></div></div>`).join('')}</section>
    <section class="bloc"><h2 class="ui" lang="fr">Élèves</h2><ul class="etats"><li><b class="num">${d.act}</b>actifs</li><li><b class="num">${d.lent}</b>irréguliers</li><li><b class="num">${d.abs}</b>jamais connectés</li></ul><p class="note">À relancer (prénoms d’exemple) : ${noms.join(', ')}</p></section></div>`);
  $('.barre .rond', e).onclick = ev => { ev.stopPropagation(); va('suivi', { y }); };
};
