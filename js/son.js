// Sons : petits effets synthétisés, voix françaises (un fichier par unité), musique des menus
const SON = (() => {
  let ctx, maitre, voixOn = true, musOn = true, src = null, fin = null; const buf = {}, cours = {}, ordre = [];
  // iOS coupe ou fige le moteur audio quand on quitte la page, sans toujours le dire : au retour, on en refait un neuf au premier toucher.
  let perime = false;
  function c(geste) {
    if (ctx && perime && geste && !document.hidden) { const vieux = ctx; ctx = null; taire(); try { vieux.close().catch(() => { }); } catch (e) { /* déjà fermé */ } }
    if (!ctx) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return null;
      ctx = new A(); maitre = ctx.createDynamicsCompressor(); maitre.connect(ctx.destination); perime = false;
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* ancien navigateur */ }
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => { });
    return ctx;
  }
  for (const g of ['click', 'touchend', 'keydown']) addEventListener(g, () => { try { c(true); if (veut() && !M.src) bientot(Math.max(250, M.repos - Date.now())); } catch (e) { /* pas de son */ } }, { capture: true, passive: true });
  for (const [o, g] of [[document, 'visibilitychange'], [window, 'pagehide'], [window, 'pageshow']]) o.addEventListener(g, () => { if (document.hidden || g !== 'visibilitychange') { if (ctx) { fond(.05); perime = true; } } });
  function decode(b) { // sans passer par le moteur de lecture : marche même s'il est coupé
    const O = window.OfflineAudioContext || window.webkitOfflineAudioContext; return new Promise((ok, ko) => { const p = new O(1, 1, 44100).decodeAudioData(b, ok, ko); if (p && p.then) p.then(ok, ko); });
  }
  function bip(f, d = .12, type = 'sine', v = .12, vers = 0, t0 = 0) {
    if (!voixOn) return;
    try { const x = c(), o = x.createOscillator(), g = x.createGain(), t = x.currentTime + t0; o.type = type; o.frequency.setValueAtTime(f, t); if (vers) o.frequency.exponentialRampToValueAtTime(vers, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(maitre); o.start(t); o.stop(t + d + .02); } catch (e) { /* tant pis */ }
  }
  function souffle(d = .25, v = .2, f = 900, t0 = 0) { // bruit filtré : impacts, eau
    if (!voixOn) return;
    try { const x = c(), n = x.sampleRate * d | 0, b = x.createBuffer(1, n, x.sampleRate), q = b.getChannelData(0); for (let i = 0; i < n; i++) q[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = x.createBufferSource(), g = x.createGain(), k = x.createBiquadFilter(); k.type = 'lowpass'; k.frequency.value = f; s.buffer = b; g.gain.value = v; s.connect(k).connect(g).connect(maitre); s.start(x.currentTime + t0); } catch (e) { /* tant pis */ }
  }
  const GAMME = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880, 1047]; // pentatonique
  const roneat = (n, v = .1, t0 = 0) => { const f = GAMME[borne(n, 0, 10)]; bip(f, .5, 'sine', v, 0, t0); bip(f * 3.98, .09, 'sine', v * .35, 0, t0); };
  const fx = {
    clic: () => bip(520, .05, 'triangle', .06), carte: () => { bip(330, .06, 'triangle', .07); souffle(.06, .06, 2400); },
    juste: (n = 0) => { roneat(4 + Math.min(n, 6), .13); roneat(6 + Math.min(n, 4), .11, .08); },
    faux: () => { bip(196, .24, 'sawtooth', .06, 98); bip(147, .3, 'triangle', .09, 80, .05); },
    coup: (g = 1) => { souffle(.18 * g, .32, 700 + 500 * g); bip(150, .16, 'square', .08 * g, 48); },
    critique: () => { souffle(.34, .42, 1600); bip(110, .3, 'square', .12, 36); roneat(9, .1, .05); },
    aie: () => { souffle(.2, .3, 420); bip(120, .22, 'square', .1, 50); }, verre: () => { souffle(.3, .25, 5200); [1900, 2500, 3100].forEach((f, i) => bip(f, .16, 'sine', .04, 0, i * .04)); },
    pouvoir: () => { [0, 2, 4, 7, 9].forEach((n, i) => roneat(n, .1, i * .05)); bip(180, .5, 'sawtooth', .05, 720); },
    gagne: () => [0, 2, 4, 5, 7, 9, 10].forEach((n, i) => roneat(n, .14, i * .1)), perdu: () => [5, 4, 2, 0].forEach((n, i) => roneat(n, .1, i * .16)),
    piece: () => { bip(1320, .08, 'triangle', .06); bip(1760, .14, 'triangle', .06, 0, .06); }, etoile: n => { roneat(5 + n * 2, .16); bip(1568 + n * 300, .3, 'sine', .05, 0, .04); },
    roue: () => { for (let i = 0; i < 5; i++) bip(90 + i * 12, .05, 'square', .035, 0, i * .07); souffle(.35, .08, 500); }, eau: () => { souffle(.5, .16, 1100); bip(420, .4, 'sine', .05, 900); }, envoi: () => bip(300, .5, 'sine', .1, 1500), porte: () => { bip(58, .9, 'square', .1, 44); souffle(.9, .18, 260); },
  };
  async function charge(u) {
    if (buf[u] || !window.VOIX || !VOIX[u]) return buf[u];
    if (!cours[u]) cours[u] = (async () => { try { const r = await fetch(`audio/${u}.mp3`); if (!r.ok) throw r.status; buf[u] = await decode(await r.arrayBuffer()); ordre.push(u); while (ordre.length > 3) delete buf[ordre.shift()]; } catch (e) { /* voix indisponible : le texte reste affiché */ } delete cours[u]; })();
    await cours[u]; return buf[u];
  }
  function taire() { if (src) { try { src.onended = null; src.stop(); } catch (e) { /* déjà fini */ } src = null; } if (fin) { const f = fin; fin = null; f(false); } }
  async function dire(u, k, vite = 1) { // promesse : vrai si la voix est allée au bout
    taire(); if (!voixOn || document.hidden) return false; fond(.3); const b = await charge(u), p = b && VOIX[u][k]; if (!p) return false; if (src || fin) taire();
    return new Promise(ok => { try {
      const x = c(), moi = src = x.createBufferSource(), d = p[1] + .06, t0 = x.currentTime; src.buffer = b; src.playbackRate.value = vite; const g = x.createGain(); g.gain.value = 1.15; src.connect(g).connect(maitre);
      fin = ok; src.onended = () => { if (src !== moi) return; src = null; fin = null; ok(true); }; src.start(0, Math.max(0, p[0] - .02), d);
      setTimeout(() => { if (src === moi && x.currentTime - t0 < .05) { perime = true; taire(); } }, 1200); // moteur figé : on n'attend pas, le prochain toucher le refait
      setTimeout(() => { if (src === moi) taire(); }, d / vite * 1000 + 2500);
    } catch (e) { src = null; fin = null; ok(false); } });
  }
  // Musique : dans les menus seulement, à la manière d'Azeroth Khmer. Un passage, un silence d'une à deux minutes, puis elle revient.
  // En leçon, en exercice ou dès qu'une voix parle, elle s'éteint ; au menu suivant, elle reprend où elle en était.
  const M = { ici: false, src: null, g: null, tampon: null, cours: null, pos: 0, depart: 0, repos: 0, essai: null };
  const veut = () => M.ici && voixOn && musOn && !document.hidden;
  function fond(d = .7) { // éteint en douceur et retient l'endroit
    clearTimeout(M.essai); const { src: s, g } = M; if (!s) return; M.src = null; s.onended = null;
    try { const t = s.context.currentTime; M.pos = (M.pos + t - M.depart) % M.tampon.duration; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + d); s.stop(t + d + .05); } catch (e) { /* moteur déjà fermé */ }
  }
  async function lance() {
    if (!veut() || M.src || !ctx || perime || ctx.state !== 'running' || Date.now() < M.repos) return;
    if (src || fin) return bientot(900); // une voix parle : on attend
    if (!M.tampon) { M.cours = M.cours || fetch('audio/accueil.mp3').then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).then(decode).then(b => M.tampon = b).catch(() => { M.cours = null; }); await M.cours; }
    if (!M.tampon || !veut() || M.src || !ctx || perime || ctx.state !== 'running') return;
    try {
      if (M.tampon.duration - M.pos < 9) M.pos = 0; const s = M.src = ctx.createBufferSource(), g = M.g = ctx.createGain(), t = M.depart = ctx.currentTime; s.buffer = M.tampon; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.3, t + 2.2); s.connect(g).connect(ctx.destination);
      s.onended = () => { if (M.src !== s) return; M.src = null; M.pos = 0; const n = 60000 + Math.random() * 60000; M.repos = Date.now() + n; M.essai = setTimeout(lance, n + 50); }; s.start(0, M.pos);
    } catch (e) { M.src = null; }
  }
  const bientot = (d = 250) => { clearTimeout(M.essai); M.essai = setTimeout(lance, d); };
  function lieu(menu) { M.ici = menu; if (veut()) { if (!M.src) bientot(Math.max(250, M.repos - Date.now())); } else fond(); }
  function musique(on) { musOn = on; M.repos = 0; on ? bientot(60) : fond(.3); }
  return { fx, bip, dire, taire, charge, musique, lieu, get on() { return voixOn; }, set on(v) { voixOn = v; if (!v) { taire(); fond(.2); } else if (veut() && !M.src) bientot(); }, dispo: u => !!(window.VOIX && VOIX[u]), pret: u => voixOn && !!buf[u], etat: () => ctx && [ctx.state, perime], air: () => ({ joue: !!M.src, menu: M.ici, pos: +(M.src ? M.pos + M.src.context.currentTime - M.depart : M.pos).toFixed(1), volume: M.src ? +M.g.gain.value.toFixed(2) : 0 }) };
})();
