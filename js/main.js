// Démarrage et navigation
function va(nom, p) { SON.taire(); SORTIE = null; PAUSE = null; if (!E && !['accueil', 'visite', 'suivi', 'relecture', 'installer'].includes(nom)) nom = 'accueil'; if (nom !== 'suivi' && LG.av !== undefined) { LG.v = LG.av; LG.av = undefined; } if (E) LG.v = E.lang; document.documentElement.lang = LG.v; (ECRANS[nom] || ECRANS.accueil)(p); DERNIER = [nom, p]; }
let DERNIER = ['accueil'], INVITE = null; var PAUSE = null;
addEventListener('beforeinstallprompt', ev => { ev.preventDefault(); INVITE = ev; }); // Android : bouton d'installation direct
function entre(id, cl) { // ouvre (ou crée) la partie
  E = SERVEUR.charge(id) || null; if (!E || !CLASSES[E.classe]) { E = PARTIE.neuve(id, cl); E.lang = LG.v; if (SERVEUR.lire('essaye')) E.vu.tuto = 1; } E.classe = cl || E.classe; SERVEUR.session({ id, classe: E.classe }); LG.v = E.lang; SON.on = E.son; SON.musique(E.air !== false); PARTIE.sauve(); SON.charge('jeu');
  va(!E.vu.av ? 'personnage' : !E.vu.pro ? 'prologue' : !E.vu.tuto ? 'tuto' : 'machine');
}
document.addEventListener('click', ev => {
  const l = ev.target.closest('[data-lg]'); if (l) { LG.v = l.dataset.lg; if (E) { E.lang = LG.v; PARTIE.sauve(); } SON.fx.clic(); const [n, p] = DERNIER; const s = $('.defile') || $('#ecran'), y = s ? s.scrollTop : 0; const nom = $('#nom'); if (nom && E) E.nom = nom.value; va(n, p); const s2 = $('.defile') || $('#ecran'); if (s2) s2.scrollTop = y; return; }
  const b = ev.target.closest('[data-va]'); if (b) { SON.fx.clic(); va(b.dataset.va); }
});
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (PAUSE) PAUSE(); SON.taire(); PARTIE.sauve(); } });
{
  document.body.insertAdjacentHTML('afterbegin', DESSIN.defs());
  try { self.claude?.hot?.snapshot(() => ({ ecran: DERNIER[0] })); } catch (e) { /* hors de Claude */ } // l'état du jeu est déjà gardé à chaque étape
  const go = () => { const s = SERVEUR.session(); if (s && s.lang) LG.v = s.lang; if (s && s.id && CLASSES[s.classe] && SERVEUR.charge(s.id)) return entre(s.id, (SERVEUR.charge(s.id) || {}).classe || s.classe); if (!enAppli()) return va('accueil'); if (/app=2/.test(location.search)) SERVEUR.ecrire('essaye', 1); va('accueil', { form: 1 }); };
  if (SERVEUR.reprend) SERVEUR.reprend(SERVEUR.session()).then(go, go); else go();
}
