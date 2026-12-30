/* Le robot de LA PREUVE EN 2 PAS, « LE RELAIS » (début 0.21, 20 décembre 2026) : la suite de la radio, après la preuve à fabriquer.
   Il joue en débutant et se trompe exprès : il touche le rider qui attend, le nombre qui ne va pas droit au rider, des relais qui n'en sont pas,
   il ne touche à rien (les pistes viennent seules), il se trompe de couple et de nombre en plein milieu d'une preuve en 2 pas.
   Ce qu'il vérifie en plus des contrôles communs (textes, boutons, garde-fou) :
   - on fait d'abord, le mot vient après : « RELAIS » n'est écrit nulle part avant la fin du 2e moment ;
   - le nombre trouvé par le joueur reste sur la figure et sert d'indice (il compte parmi ce qu'on sait) ; le nombre de départ, lui, ne va pas droit au rider ;
   - le relais est RELU SUR L'ÉCRAN (sommets, sens d'ouverture) : un angle sans nombre, qui fait un couple avec ce qu'on sait ET avec le rider ;
     les autres sont refusés, et chaque refus dit lequel des 2 couples manque ;
   - jamais bloqué : sans rien toucher, une piste vient, puis un relais est proposé ; au 3e raté, un relais est donné ;
   - chaque pas est une preuve à la forme du cahier (ON SAIT / le couple, par son vrai nom / DONC) ; celle du relais reste écrite et attend le joueur ;
   - 2 nombres : droit au rider en 1 pas, ou par un relais en 2 pas : les 2 chemins sont justes ;
   - le clavier suffit ; la ville annonce puis n'annonce plus ; la piste libre mêle ensuite ces preuves aux autres gestes ;
   - un joueur qui n'a vu aucun vrai nom les reçoit là où ils servent, même au milieu d'une preuve en 2 pas.
   NODE_PATH=… node pour-tous/tests/relais.js <dossier> [414|320|896couche|360|1280|568couche|393] [vite] */
const { chromium } = require("playwright"); const path = require("path"), commun = require("./commun");
const out = process.argv[2] || "captures-relais", size = process.argv[3] || "414", vite = process.argv.includes("vite"), VP = commun.TAILLES[size];
const file = process.env.FICHIER ? path.resolve(process.env.FICHIER) : path.resolve(__dirname, "..", "debut-180.html");
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const p = await b.newPage({ viewport: { width: VP[0], height: VP[1] } });
  const errs = [], pbs = [];
  p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  const T = commun({ p, out, VP, pbs, vite }), { st, wt, look, until, tap, has, reste } = T;
  const URL0 = "file:///" + file.replace(/\\/g, "/") + (vite ? "?vite" : "");
  const rs = async () => (await st()).radio, ur = (f, why) => until(s => s.radio && f(s.radio), why).then(s => s.radio);
  const txt = re => p.evaluate(r => api.txt().some(t => new RegExp(r).test(t.s)), re.source);
  const moment = async id => { await ur(q => (id instanceof RegExp ? id.test(q.id) : q.id === id) && q.mode === "pick" && !q.lock && !q.wait, "arriver au moment " + id); await wt(400); return rs(); };
  const lire = async (re, nm, garde) => { const s = await ur(q => q.wait && re.test(q.wait), "la phrase " + nm + " (" + re + ")"); await wt(500); await look(nm); if (garde) await reste("radioWait", 8, nm); await tap("r:go"); return s; };
  const nomme = async n => { for (const L of n) { const s = await rs(), q = s.pts[L]; await p.mouse.click(q[0], q[1]); await p.waitForTimeout(50); } await p.waitForTimeout(60); return rs(); };
  const SU = { line: 6, face: 6, corr: 6, zed: 6 }, cartes = (plus, nm) => { const d = new Date(), t = d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(), c = () => ({ day: t, ok: false }); return { cmd: true, card: c(), card2: c(), card3: c(), cases: 3, c2: 3, c3: 3, b1: 9, b2: 8, m4: { vu: true, hello: true, c: 3, card: c() }, pl: { vu: true, hello: true, c: 3, card: c(), pvu: true, pc: 3, pv: true, jv: true, zv: true, jhello: true, jc: 3, jcard: c(), nm: nm || {} }, rd: { vu: true, hello: true, c: 3, card: c(), b: 6, ...plus } }; };   /* (nm : les vrais noms déjà sus dans les plans) */
  const poser = async c => { await p.evaluate(x => localStorage.setItem("angles-180-debut", x), JSON.stringify(c)); await p.reload(); await p.waitForTimeout(400); for (let i = 0; i < 40 && !(await has("city")); i++) await p.waitForTimeout(100); await tap("city"); await until(s => s.ph === "city", "la ville"); await p.waitForTimeout(90); };
  const pair = (s, i, autre) => { const r = [...s.rails[i]]; if (!autre) return r[0] + r[r.length - 1]; const j = Math.floor(Math.random() * (r.length - 1)); return Math.random() < 0.5 ? r[j] + r[j + 1] : r[j + 1] + r[j]; };
  const dir = (s, a, c) => { const A = s.pts[a], C = s.pts[c], d = Math.hypot(C[0] - A[0], C[1] - A[1]) || 1; return [(C[0] - A[0]) / d, (C[1] - A[1]) / d]; };
  const paralleles = (s, n1, n2) => { const u = dir(s, n1[0], n1[1]), v = dir(s, n2[0], n2[1]); return Math.abs(u[0] * v[1] - u[1] * v[0]) < 0.03; };
  const figure = (s, nm) => {   // la figure : des points assez loin les uns des autres pour le doigt, dans l'écran, 2 rails roses vraiment parallèles
    const P = Object.entries(s.pts); for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) if (Math.hypot(P[i][1][0] - P[j][1][0], P[i][1][1] - P[j][1][1]) < 44) pbs.push(nm + " : les points " + P[i][0] + " et " + P[j][0] + " sont trop près pour le doigt");
    P.forEach(([L, q]) => { if (q[0] < 12 || q[0] > VP[0] - 12 || q[1] < 56 || q[1] > VP[1] - 12) pbs.push(nm + " : le point " + L + " sort de l'écran"); });
    if (s.par.length === 2 && !paralleles(s, pair(s, s.par[0]), pair(s, s.par[1]))) pbs.push(nm + " : les 2 rails roses ne sont pas parallèles à l'écran");
  };
  const passe = async (s, nm) => until(x => !x.radio || x.radio.k !== s.k || x.radio.mode === "end", "passer " + nm);
  const clic = async (x, y) => { await p.mouse.click(x, y); await p.waitForTimeout(70); return rs(); };
  const sec = async key => { const s = await rs(), q = s.secs.find(x => x.key === key); if (!q) throw new Error("pas d'angle " + key); return clic(q.x, q.y); };
  const rose = async () => { const s = await rs(); if (!s.fab.pk) throw new Error("pas de rail rose à toucher"); return clic(s.fab.pk[0], s.fab.pk[1]); };
  const couple = async rel => { const s = await rs(), i = s.fab.opts.indexOf(rel); if (i < 0) throw new Error("le couple " + rel + " n'est pas proposé (" + s.fab.opts + ")"); await tap("r:c" + i); await p.waitForTimeout(70); return rs(); };
  const nombre = async v => { const s = await rs(), i = s.fab.nums.indexOf(v); if (i < 0) throw new Error("le nombre " + v + " n'est pas proposé (" + s.fab.nums + ")"); await tap("r:n" + i); await p.waitForTimeout(70); return rs(); };
  const VRAI = { face: "SONT OPPOSÉS PAR LE SOMMET", line: "SONT SUPPLÉMENTAIRES", corr: "SONT CORRESPONDANTS", zed: "SONT ALTERNES-INTERNES" };
  const FORME = /^ON SAIT : \^([A-Z]{3}) = (\d+)°( ET \(([A-Z]{2})\) \/\/ \(([A-Z]{2})\))?\. ¶ \^([A-Z]{3}) ET \^([A-Z]{3}) ([A-ZÀÉÊ' -]+)\. ¶ DONC \^([A-Z]{3}) = (180° − (\d+)° = )?(\d+)°\.$/;
  const A = (s, key) => s.secs.find(q => q.key === key);
  const vrai = (s, gk, xk) => {   // le couple, relu sur l'écran (sans croire le jeu) : les 2 angles, leurs sommets, le sens de leur ouverture
    const G = A(s, gk), X = A(s, xk); if (!G || !X || gk === xk) return null; const u = q => { const O = s.pts[q.v], d = Math.hypot(q.x - O[0], q.y - O[1]) || 1; return [(q.x - O[0]) / d, (q.y - O[1]) / d]; }, a = u(G), c = u(X), dot = a[0] * c[0] + a[1] * c[1];
    if (G.v === X.v) return dot < -0.985 ? "face" : G.deg + X.deg === 180 ? "line" : null;
    const O1 = s.pts[G.v], O2 = s.pts[X.v], w = [O2[0] - O1[0], O2[1] - O1[1]], versX = a[0] * w[0] + a[1] * w[1] > 0, versG = c[0] * w[0] + c[1] * w[1] < 0;
    return dot > 0.985 ? "corr" : dot < -0.985 && versX && versG ? "zed" : null;
  };
  const connu = (s, key) => s.fab.K.some(k => k.key === key);
  const relaisEcran = (s, gk) => s.secs.filter(q => q.key !== s.fab.x && !connu(s, q.key) && vrai(s, gk, q.key) && vrai(s, q.key, s.fab.x));   // les angles qui peuvent faire le relais, relus sur l'écran
  const preuve = (s, t, gk, xk, nm) => {   // une preuve de 3 lignes, de l'angle connu gk à l'angle visé xk : la forme du cahier, le couple relu sur l'écran, le // quand il sert, le bon calcul
    const f = (t || "").match(FORME); if (!f) return pbs.push(nm + " : la preuve n'a pas la forme du cahier (« " + t + " »)"); const G = A(s, gk), X = A(s, xk), R = vrai(s, gk, xk);
    if (f[1] !== G.nm || +f[2] !== G.deg) pbs.push(nm + " : ON SAIT ne dit pas l'indice touché (« " + t + " »)"); if (f[6] !== G.nm || f[7] !== X.nm || f[9] !== X.nm) pbs.push(nm + " : le couple ou le DONC ne nomment pas les 2 bons angles (« " + t + " »)");
    if (!R) return pbs.push(nm + " : sur l'écran, ces 2 angles ne forment aucun couple (" + G.nm + ", " + X.nm + ")"); if (f[8] !== VRAI[R]) pbs.push(nm + " : le couple écrit n'est pas celui qu'on voit (" + R + " : « " + f[8] + " »)");
    const par = R === "corr" || R === "zed"; if (par !== !!f[3]) pbs.push(nm + " : le signe // doit être écrit quand il sert, et seulement là (« " + t + " »)"); if (f[3] && !paralleles(s, f[4], f[5])) pbs.push(nm + " : les 2 droites écrites ne sont pas parallèles à l'écran");
    const v = +f[12]; if (v !== X.deg) pbs.push(nm + " : le DONC ne donne pas la mesure de l'angle cherché (" + v + " au lieu de " + X.deg + ")"); if (R === "line" ? (!f[10] || +f[11] !== G.deg || v !== 180 - G.deg) : (!!f[10] || v !== G.deg)) pbs.push(nm + " : le calcul du DONC ne va pas avec le couple (« " + t + " »)");
  };
  let presentes = 0, deuxPas = 0, unPas = 0;
  const kb = async k => { await p.keyboard.press(k); await p.waitForTimeout(60); return rs(); };
  const kbSel = async key => { let s = await kb("ArrowRight"); for (let i = 0; i < 14 && s.fab.kq !== key; i++) s = await kb("ArrowRight"); if (s.fab.kq !== key) throw new Error("au clavier, on n'arrive pas à montrer " + key); return kb("Enter"); };
  const etape = async (gk, xk, nm, o = {}) => {   // UN PAS, écrit du premier coup : de l'angle connu gk à l'angle visé xk (le rider, ou un relais qu'on choisit)
    let s = await rs(); const R = vrai(s, gk, xk), par = R === "corr" || R === "zed", rel = xk !== s.fab.x; if (!R) throw new Error(nm + " : pas de couple à l'écran entre " + gk + " et " + xk);
    if (await has("r:c0") || await has("r:n0")) pbs.push(nm + " : des boutons sont là avant l'indice");
    if (o.clavier) { s = await kbSel(gk); if (rel) { if (!s.fab.rs) pbs.push(nm + " : au clavier, le nombre sans couple direct doit demander un relais"); s = await kbSel(xk); } if (par) s = await kbSel("par"); }
    else { if (par && Math.random() < 0.5) await rose(); s = await sec(gk);
      if (rel) { if (!s.fab.rs || s.fab.step !== 1 || !s.msg && !/^ON SAIT : \^[A-Z]{3} = \d+°(?: ET \([A-Z]{2}\) \/\/ \([A-Z]{2}\)\. ¶ DE \^[A-Z]{3} AU RIDER : PAS DE COUPLE DIRECT\. ¶ TOUCHE L'ANGLE RELAIS\.|\. ¶ DE \^[A-Z]{3} AU RIDER : PAS DE COUPLE DIRECT\. ¶ TOUCHE L'ANGLE QUI FERA LE RELAIS\.)$/.test(s.cap || "")) pbs.push(nm + " : un nombre sans couple direct doit demander un relais (« " + s.cap + " »)"); if (await has("r:c0")) pbs.push(nm + " : pas de couple à choisir tant que le relais n'est pas choisi"); if (o.photo) await look(nm + "-relais-a-choisir"); s = await sec(xk); }
      if (par && !(await rs()).fab.par) await rose(); s = await rs(); }
    if (s.fab.g !== gk || s.fab.step !== 2 || (rel ? s.fab.to !== xk : s.fab.to !== s.fab.x)) pbs.push(nm + " : l'indice" + (rel ? " et le relais" : "") + " touchés ne sont pas pris (" + JSON.stringify({ g: s.fab.g, to: s.fab.to, step: s.fab.step }) + ")");
    if (rel && !(await txt(/^\?$/))) pbs.push(nm + " : le relais choisi doit porter son « ? » (c'est lui qu'on cherche à ce pas)");
    if (s.fab.opts.length !== 3 || !s.fab.opts.includes(R)) pbs.push(nm + " : il faut 3 couples, dont le bon (" + s.fab.opts + ", " + R + ")"); if (!new RegExp(" ¶ \\^" + A(s, gk).nm + " ET \\^" + A(s, xk).nm + " : QUEL COUPLE \\?$").test(s.cap || "")) pbs.push(nm + " : la 2e ligne doit nommer l'indice et l'angle cherché à ce pas (« " + s.cap + " »)"); if (o.photo) await look(nm + "-couple");
    if (o.fauxCouple) { const faux = s.fab.opts.find(x => x !== R), f0 = s.falls; s = await couple(faux); await look(nm + "-faux-couple"); if (!s.msg || s.falls !== f0 + 1 || s.fab.step !== 2) pbs.push(nm + " : un mauvais couple doit dire pourquoi (« " + s.msg + " »)"); const N = (s.msg || "").match(/\^[A-Z]{3}/g) || []; if (N.some(n => n !== "^" + A(s, gk).nm && n !== "^" + A(s, xk).nm)) pbs.push(nm + " : le pourquoi doit parler des 2 angles de CE pas (« " + s.msg + " »)"); }
    s = o.clavier ? await kb(String(s.fab.opts.indexOf(R) + 1)) : await couple(R);
    for (let i = 0; i < 5 && s.wait; i++) { if (FORME.test(s.wait)) break; if (!/ON ÉCRIT|ALTERNES : |^INTERNES : |^UN DEMI-TOUR AUTOUR|REMPLISSENT UN DEMI-TOUR|^L'ANGLE GLISSE|^LE Z SE VOIT DANS/.test(s.wait)) pbs.push(nm + " : une phrase attend sans raison (« " + s.wait + " »)"); if (i === 0) presentes++; await wt(450); if (o.photo && i === 0) await look(nm + "-vrai-nom"); await tap("r:go"); await p.waitForTimeout(90); s = await rs(); }
    if (s.fab.need) { pbs.push(nm + " : le // a été touché, il ne devrait pas manquer"); await rose(); s = await rs(); }
    if (s.fab.step !== 3) pbs.push(nm + " : le bon couple ne mène pas au DONC"); if (!new RegExp(" ¶ \\^" + A(s, gk).nm + " ET \\^" + A(s, xk).nm + " " + VRAI[R] + "\\. ¶ DONC \\^" + A(s, xk).nm + " = \\?$").test(s.cap || "")) pbs.push(nm + " : la 2e ligne s'écrit avec le vrai nom, la 3e attend le nombre de l'angle cherché (« " + s.cap + " »)");
    if (s.fab.tval !== A(s, xk).deg || !s.fab.nums.includes(s.fab.tval) || new Set(s.fab.nums).size !== 3) pbs.push(nm + " : 3 nombres différents, dont celui de l'angle cherché (" + s.fab.nums + ", " + A(s, xk).deg + ")"); if (o.photo) await look(nm + "-donc");
    if (o.fauxNombre) { const faux = s.fab.nums.find(v => v !== s.fab.tval), f0 = s.falls; s = await nombre(faux); await look(nm + "-faux-nombre"); if (!s.msg || s.falls !== f0 + 1) pbs.push(nm + " : un mauvais nombre doit dire pourquoi (« " + s.msg + " »)"); }
    if (o.clavier) await kb(String(s.fab.nums.indexOf(s.fab.tval) + 1)); else await nombre(s.fab.tval); return s;
  };
  const relaisFini = async (gk, mk, nm, o = {}) => {   // la preuve du relais reste écrite, son nombre se pose sur la figure, et le jeu attend
    let q = await ur(x => !!x.wait && FORME.test(x.wait), "la preuve du relais de " + nm); await wt(450); if (o.photo !== false) await look(nm + "-relais-trouve"); preuve(q, q.wait, gk, mk, nm + " (pas 1)");
    const k = q.fab.K.find(x => x.key === mk); if (!k || !k.fd || k.deg !== A(q, mk).deg) pbs.push(nm + " : le nombre du relais doit se poser sur la figure, comme un nombre trouvé (" + JSON.stringify(q.fab.K) + ")"); if (!(await txt(new RegExp("^" + A(q, mk).deg + "°$")))) pbs.push(nm + " : le nombre du relais n'est pas écrit sur la figure");
    if (q.mode !== "pick" || await has("r:n0") || await has("r:c0")) pbs.push(nm + " : pendant que la preuve du relais attend, plus de bouton de réponse"); if (o.garde) await reste("radioWait", 6, nm + " (la preuve du relais)");
    if (o.clavier) await kb("Enter"); else await tap("r:go"); q = await ur(x => !x.wait && x.fab && x.fab.pas === 2, "le 2e pas de " + nm); await wt(200); q = await rs();
    if (!/^ET MAINTENANT, LE RIDER\. TOUCHE UN ANGLE QUI A SON NOMBRE\.$/.test(q.cap || "") || q.fab.g || q.fab.step !== 1 || await has("r:c0") || await has("r:n0")) pbs.push(nm + " : le 2e pas repart de zéro, vers le rider (« " + q.cap + " »)"); if (o.photo !== false) await look(nm + "-pas-2"); return q;
  };
  const fini = async (gk, nm, apres, photo) => {   // la dernière preuve reste écrite et attend ; l'angle du rider s'allume ; puis les phrases d'après
    const q = await ur(x => x.mode === "lit" && !!x.wait, "la preuve finie de " + nm); await wt(450); if (photo !== false) await look(nm + "-fini"); preuve(q, q.wait, gk, q.fab.x, nm + "-fini"); if (q.lit !== q.fab.x) pbs.push(nm + " : l'angle du rider doit s'allumer"); if (photo !== false) await reste("radioWait", 6, nm + "-fini"); await tap("r:go");
    const L = []; for (const re of apres || []) L.push((await lire(re, nm + "-apres", true)).wait); return { q, L };
  };
  const resous = async (nm, photo, clavier) => {   // une preuve écrite du premier coup, par un chemin juste au hasard : 1 pas si un nombre va droit au rider, 2 pas sinon (ou au choix)
    let s = await rs(); const D = s.fab.K.filter(k => vrai(s, k.key, s.fab.x)), I = s.fab.K.filter(k => !vrai(s, k.key, s.fab.x) && relaisEcran(s, k.key).length);
    s.fab.K.forEach(k => { const v = vrai(s, k.key, s.fab.x); if (v !== k.rel) pbs.push(nm + " : pour " + k.nm + ", le jeu dit " + k.rel + " et l'écran montre " + v); }); if (s.fab.K.length > 2) pbs.push(nm + " : jamais plus de 2 nombres au départ");
    if (!/^D'ABORD, CE QUE TU SAIS : TOUCHE UN ANGLE QUI A SON NOMBRE\.$/.test(s.cap || "")) pbs.push(nm + " : la consigne du début manque (« " + s.cap + " »)");
    if (s.fab.two === "rel") { if (s.fab.K.length !== 1 || D.length || !s.fab.relay) pbs.push(nm + " : une preuve en 2 pas part d'un seul nombre, sans couple direct (" + JSON.stringify(s.fab.K) + ")"); if (relaisEcran(s, s.fab.K[0].key).length < 2) pbs.push(nm + " : il faut au moins 2 relais possibles à l'écran"); }
    if (!s.fab.relay && I.length && !D.length) pbs.push(nm + " : aucun nombre ne va droit au rider, et le relais n'est pas permis ici");
    if (photo) await look(nm); const par2 = s.fab.relay && I.length && (!D.length || Math.random() < 0.5); let gk;
    if (!par2) { if (!D.length) throw new Error(nm + " : aucun chemin juste"); gk = D[Math.floor(Math.random() * D.length)].key; await etape(gk, s.fab.x, nm, { photo, clavier }); unPas++; }
    else { const g = I[Math.floor(Math.random() * I.length)], R = relaisEcran(s, g.key), M = R[Math.floor(Math.random() * R.length)]; await etape(g.key, M.key, nm + "-pas1", { photo, clavier }); await relaisFini(g.key, M.key, nm, { photo: !!photo, clavier }); gk = M.key; await etape(gk, s.fab.x, nm + "-pas2", { photo, clavier }); deuxPas++; }
    const q = await ur(x => x.mode === "lit" && !!x.wait, "la preuve finie de " + nm); if (q.falls) pbs.push(nm + " : un chemin juste a compté " + q.falls + " raté(s)"); await wt(400); if (photo) await look(nm + "-fini"); preuve(q, q.wait, gk, q.fab.x, nm + "-fini"); await tap("r:go"); return passe(s, nm);
  };
  const ancien = async (s, nm) => {   // un moment d'avant (lire, dire, trou, droites) réussi
    if (s.kind === "rail" || s.kind === "para" || s.kind === "ptrou") await nomme(s.kind === "para" ? pair(s, s.par[0]) + pair(s, s.par[1]) : pair(s, s.rtgt[0]));
    else if (s.kind === "lire") { const q = s.secs.find(x => x.key === s.tgt[0]); await p.mouse.click(q.x, q.y); } else await nomme(s.oks[0]);
    const q = await ur(x => x.mode === "lit" || x.mode === "end" || x.k !== s.k, "réussir " + nm); if (q.k === s.k && q.mode === "lit" && q.wait) { await wt(450); await tap("r:go"); } return passe(s, nm);
  };
  const arrivee = async (i, nm) => {   // arriver à un moment de la piste libre (une preuve à trou dont le nom n'a jamais été vu le présente d'abord)
    let s = await ur(q => q.k === i && q.mode === "pick" && (!q.lock || !!q.wait), "le moment " + (i + 1) + " " + nm); for (let k = 0; k < 4 && s.wait; k++) { if (!s.ni) pbs.push(nm + " : une phrase attend sans raison (« " + s.wait + " »)"); if (k === 0) presentes++; await wt(450); await tap("r:go"); await p.waitForTimeout(90); s = await rs(); }
    await ur(q => q.mode === "pick" && !q.lock && !q.wait && q.k === i, "le moment " + (i + 1) + " " + nm + " (prêt)"); await wt(250); return rs(); };
  const tour = async (nm, photo) => {   // une piste libre entière
    await p.evaluate(() => api.press("gradio")); let s = await ur(q => q.run === "encore" && q.mode === "pick", "la piste libre (" + nm + ")"); const vus = {};
    for (let i = 0; i < s.n; i++) { s = await arrivee(i, nm); vus[s.kind] = (vus[s.kind] || 0) + 1; if (s.kind === "fab") { if (s.fab.relay) vus.relais = (vus.relais || 0) + 1; await resous(nm + "-" + (i + 1), photo && (s.fab.two === "rel"), false); } else await ancien(s, nm + "-" + (i + 1)); }
    await until(x => x.radio && x.radio.mode === "end", "la fin de la piste libre"); await wt(1400); if (photo) await look(nm + "-fin"); await tap("again"); await until(x => x.ph === "city", "retour à la ville"); await p.waitForTimeout(140); return vus;
  };
  try {
    /* ---------- avant la preuve à fabriquer : cette suite n'est pas annoncée ---------- */
    await p.goto(URL0); await poser(cartes({ dv: true }, SU)); if (await txt(/PREUVE EN 2 PAS/)) pbs.push("ville : « LA PREUVE EN 2 PAS » est annoncée avant la preuve à fabriquer");
    /* ---------- avant ce chapitre, la piste libre ne demande aucun relais ; la suite reste annoncée ---------- */
    await poser(cartes({ dv: true, fb: true }, SU)); { const vus = await tour("avant", false); if (vus.relais) pbs.push("piste libre : un relais est permis avant son chapitre (" + JSON.stringify(vus) + ")"); } if (deuxPas) pbs.push("piste libre : une preuve en 2 pas est demandée avant son chapitre");
    await look("ville-la-suite"); if (!(await txt(/LA SUITE : LA PREUVE EN 2 PAS/))) pbs.push("ville : « LA SUITE : LA PREUVE EN 2 PAS » n'est pas annoncé"); if (!(await txt(/^CONTINUER$/))) pbs.push("ville : le gros bouton devrait dire CONTINUER");
    { const ids = await p.evaluate(() => RADIO.ids()); if (ids.filter(x => /^rel/.test(x)).join() !== "rel1,rel2,rel3,rel4,rel5") pbs.push("l'adulte doit pouvoir entrer aux 5 moments du relais (" + ids.slice(-16) + ")"); }   /* (0.38 : les 9 moments des signes viennent après) */
    await tap("start"); await lire(/^2 RIDERS, ET UN SEUL NOMBRE\.$/, "histoire-1", true); let g = await st(); if (g.ph !== "radio" || g.radio.run !== "rel") pbs.push("ville : CONTINUER ne mène pas à la preuve en 2 pas");
    await lire(/^D'ABORD CELUI QUI EST TOUT PRÈS DU NOMBRE\.$/, "histoire-2", true);
    /* ---------- rel1 : 2 riders, un seul nombre. Le plus proche d'abord : une preuve ordinaire ---------- */
    let s = await moment("rel1"); figure(s, "rel1"); await look("rel1"); if (s.fab.K.length !== 1 || vrai(s, s.fab.K[0].key, s.fab.x) !== "line" || !s.fab.x2) pbs.push("rel1 : un nombre à côté du 1er rider, et un 2e rider qui attend (" + JSON.stringify(s.fab.K) + ")"); if (s.fab.relay) pbs.push("rel1 : le geste du relais n'est pas encore ouvert");
    if (vrai(s, s.fab.K[0].key, s.fab.x2)) pbs.push("rel1 : le nombre ne doit pas aller droit au 2e rider"); if (await txt(/RELAIS/)) pbs.push("rel1 : le mot RELAIS est écrit avant qu'on l'ait fait");
    s = await sec(s.fab.x2); await look("rel1-il-attend"); if (!/^CE RIDER ATTEND SON TOUR\. L'AUTRE D'ABORD\.$/.test(s.msg || "") || s.falls || s.fab.g) pbs.push("rel1 : toucher le rider qui attend doit répondre, sans compter (« " + s.msg + " »)");
    { const gk = s.fab.K[0].key, deg = A(s, s.fab.x).deg; await etape(gk, s.fab.x, "rel1", { photo: true }); await fini(gk, "rel1"); g = { x1: s.fab.x, x2: s.fab.x2, gk, deg }; }
    /* ---------- rel2 : l'autre rider. Le nombre trouvé sert d'indice ; le nombre de départ ne va pas droit à lui. Le mot vient après ---------- */
    await lire(/^À L'AUTRE RIDER, MAINTENANT\.$/, "rel2-histoire", true); s = await moment("rel2"); await look("rel2");
    { const tr = s.fab.K.find(k => k.fd), dep = s.fab.K.find(k => !k.fd); if (s.fab.K.length !== 2 || !tr || !dep || tr.key !== g.x1 || tr.deg !== g.deg || s.fab.x !== g.x2) pbs.push("rel2 : le nombre trouvé au moment d'avant doit être resté sur la figure, et le rider est celui qui attendait (" + JSON.stringify(s.fab.K) + ")");
      if (vrai(s, dep.key, s.fab.x) || !vrai(s, tr.key, s.fab.x)) pbs.push("rel2 : seul le nombre trouvé va droit au rider"); if (await txt(/RELAIS/)) pbs.push("rel2 : le mot RELAIS est écrit avant qu'on l'ait fait");
      s = await sec(dep.key); await look("rel2-pas-direct"); if (!/^DE \^[A-Z]{3} À \^[A-Z]{3} : PAS DE COUPLE DIRECT\. PRENDS L'AUTRE NOMBRE\.$/.test(s.msg || "") || s.falls !== 1 || s.fab.g) pbs.push("rel2 : le nombre de départ doit dire pourquoi il ne sert pas ici (« " + s.msg + " »)"); await reste("radioMsg", 6, "rel2 (le pourquoi)");
      await etape(tr.key, s.fab.x, "rel2", { photo: true }); const r = await fini(tr.key, "rel2", [new RegExp("^LE " + tr.deg + "° QUE TU AS TROUVÉ EST DEVENU CE QUE TU SAIS\\.$"), new RegExp("^IL A FAIT LE RELAIS ENTRE LE " + dep.deg + "° ET LE RIDER\\.$")]); if (r.L.length !== 2) pbs.push("rel2 : les 2 phrases d'après manquent"); }
    /* ---------- rel3 : un seul rider, un nombre sans couple direct. Le joueur choisit son relais ; les faux relais disent pourquoi ; au 3e raté, un relais est donné ---------- */
    await lire(/^UN SEUL RIDER, CETTE FOIS\.$/, "rel3-histoire-1", true); await lire(/^LE RELAIS, C'EST TOI QUI LE CHOISIS\.$/, "rel3-histoire-2", true); s = await moment("rel3"); figure(s, "rel3"); await look("rel3");
    { const G = s.fab.K[0], R = relaisEcran(s, G.key), libres = s.secs.filter(q => q.key !== s.fab.x && q.key !== G.key), fauxA = libres.filter(q => vrai(s, G.key, q.key) && !vrai(s, q.key, s.fab.x)), fauxB = libres.filter(q => !vrai(s, G.key, q.key));
      if (s.fab.K.length !== 1 || vrai(s, G.key, s.fab.x) || !s.fab.relay || s.fab.x2) pbs.push("rel3 : un seul rider, un seul nombre, sans couple direct"); if (R.length < 2 || !fauxA.length || !fauxB.length) pbs.push("rel3 : il faut des relais possibles et des faux relais des 2 sortes (" + R.length + ", " + fauxA.length + ", " + fauxB.length + ")");
      s = await sec(fauxB[0].key); if (!/N'A PAS DE NOMBRE : ON NE SAIT RIEN DE LUI\.$/.test(s.msg || "") || s.falls) pbs.push("rel3 : avant l'indice, un angle sans nombre n'est rien, et rien n'est compté (« " + s.msg + " »)");
      s = await sec(G.key); await look("rel3-relais-a-choisir"); if (!s.fab.rs || !new RegExp("^ON SAIT : \\^" + G.nm + " = " + G.deg + "°\\. ¶ DE \\^" + G.nm + " AU RIDER : PAS DE COUPLE DIRECT\\. ¶ TOUCHE L'ANGLE QUI FERA LE RELAIS\\.$").test(s.cap || "") || s.falls) pbs.push("rel3 : le nombre touché, le jeu dit qu'il faut un relais, sans compter (« " + s.cap + " »)"); if (await has("r:c0")) pbs.push("rel3 : pas de couple à choisir avant le relais");
      s = await sec(s.fab.x); if (!/C'EST L'ANGLE DU RIDER : ON LE CHERCHE\.$/.test(s.msg || "") || s.falls) pbs.push("rel3 : toucher l'angle du rider répond sans compter (« " + s.msg + " »)");
      s = await sec(fauxA[0].key); await look("rel3-faux-relais-1"); if (!new RegExp("^\\^" + fauxA[0].nm + " SE TROUVE AVEC \\^" + G.nm + "\\. MAIS DE \\^" + fauxA[0].nm + " AU RIDER : PAS DE COUPLE DIRECT\\.$").test(s.msg || "") || s.falls !== 1 || s.fab.to) pbs.push("rel3 : un angle lié au nombre mais pas au rider doit dire pourquoi (« " + s.msg + " »)"); await reste("radioMsg", 6, "rel3 (le pourquoi)");
      s = await sec(fauxB[0].key); await look("rel3-faux-relais-2"); if (!new RegExp("^DE \\^" + G.nm + " À \\^" + fauxB[0].nm + " : PAS DE COUPLE DIRECT NON PLUS\\.$").test(s.msg || "") || s.falls !== 2 || s.given) pbs.push("rel3 : un angle sans couple avec le nombre doit dire pourquoi (« " + s.msg + " »)");
      s = await sec((fauxA[1] || fauxB[1] || fauxA[0]).key); await look("rel3-relais-donne"); const M = s.fab.rh; if (s.given !== true || s.fab.gv !== "r" || !M || !R.some(q => q.key === M) || !new RegExp("^PAS GRAVE\\. PASSE PAR \\^" + (M ? A(s, M).nm : "") + "\\.$").test(s.msg || "")) pbs.push("rel3 : au 3e raté, un vrai relais est donné (« " + s.msg + " », " + M + ")");
      { const autre = R.find(q => q.key !== M); s = await sec(autre.key); if (s.fab.to) pbs.push("rel3 : une fois le relais donné, un autre angle ne répond plus"); }
      await etape(G.key, M, "rel3-pas1", { photo: true }); if ((await rs()).given) pbs.push("rel3 : le relais touché, l'aide s'arrête"); s = await relaisFini(G.key, M, "rel3", { garde: true });
      s = await sec(G.key); await look("rel3-repars-du-relais"); if (!new RegExp("^DE \\^" + G.nm + " AU RIDER : PAS DE COUPLE DIRECT\\. PARS DE TON RELAIS, \\^" + A(s, M).nm + "\\.$").test(s.msg || "") || s.fab.g || s.falls !== 3) pbs.push("rel3 : au 2e pas, le nombre de départ renvoie au relais, sans compter (« " + s.msg + " »)");
      await etape(M, s.fab.x, "rel3-pas2", { photo: true }); await fini(M, "rel3", [/^2 PAS : D'ABORD LE RELAIS, PUIS LE RIDER\.$/]); }
    /* ---------- rel4 : sans rien toucher, une piste, puis un relais proposé (jamais bloqué) ; un mauvais couple et un mauvais nombre en chemin ---------- */
    s = await moment("rel4"); figure(s, "rel4"); await look("rel4");
    { const G = s.fab.K[0], R = relaisEcran(s, G.key); if (s.fab.K.length !== 1 || vrai(s, G.key, s.fab.x) || R.length < 2) pbs.push("rel4 : un nombre sans couple direct, et au moins 2 relais possibles (" + R.length + ")"); s = await sec(G.key);
      s = await ur(q => /^UN ANGLE SANS NOMBRE : IL FAIT UN COUPLE AVEC LE \d+°, ET UN COUPLE AVEC LE RIDER\.$/.test(q.msg || ""), "la piste quand rien ne bouge (jamais bloqué)"); await look("rel4-piste"); if (s.falls || s.given) pbs.push("rel4 : la piste donnée n'est pas un raté, et ne donne pas encore le relais");
      s = await ur(q => q.given === true && q.fab.gv === "r", "le relais proposé quand rien ne bouge toujours"); await look("rel4-relais-propose"); const M = s.fab.rh; if (s.falls || !R.some(q => q.key === M) || !new RegExp("^ESSAIE PAR \\^" + A(s, M).nm + "\\.$").test(s.msg || "")) pbs.push("rel4 : le relais proposé doit être un vrai relais, sans rien compter (« " + s.msg + " »)");
      await etape(G.key, M, "rel4-pas1", { fauxCouple: true }); await relaisFini(G.key, M, "rel4", { photo: false }); await etape(M, s.fab.x, "rel4-pas2", { fauxNombre: true });
      const r = await fini(M, "rel4", [/^PAR \^[A-Z]{3} AUSSI, ÇA MARCHAIT\. UN RELAIS, ÇA SE CHOISIT\.$/]); const n = ((r.L[0] || "").match(/^PAR \^([A-Z]{3})/) || [])[1], q = s.secs.find(x => x.nm === n); if (!q || q.key === M || !R.some(x => x.key === q.key)) pbs.push("rel4 : l'autre relais cité doit en être un vrai, et pas celui qu'on a pris (« " + r.L[0] + " »)"); }
    /* ---------- rel5 : 2 nombres. L'un va droit au rider, l'autre demande un relais : les 2 chemins sont justes ---------- */
    await lire(/^2 NOMBRES\. LE CHEMIN, C'EST TOI QUI LE CHOISIS\.$/, "rel5-histoire", true); s = await moment("rel5"); figure(s, "rel5"); await look("rel5");
    { const D = s.fab.K.filter(k => vrai(s, k.key, s.fab.x)), I = s.fab.K.filter(k => !vrai(s, k.key, s.fab.x)); if (s.fab.K.length !== 2 || D.length !== 1 || I.length !== 1 || relaisEcran(s, I[0].key).length < 1) pbs.push("rel5 : 2 nombres, un qui va droit au rider, un qui demande un relais (" + JSON.stringify(s.fab.K) + ")");
      if (["320", "896couche", "1280"].includes(size)) { await etape(D[0].key, s.fab.x, "rel5", { photo: true }); await fini(D[0].key, "rel5", [/^1 SEUL PAS : LE CHEMIN LE PLUS COURT\.$/]); }
      else { const M = relaisEcran(s, I[0].key)[0].key; await etape(I[0].key, M, "rel5-pas1", { photo: true }); await relaisFini(I[0].key, M, "rel5", {}); await etape(M, s.fab.x, "rel5-pas2", {}); await fini(M, "rel5", [new RegExp("^2 PAS : ÇA MARCHE AUSSI\\. PAR \\^" + D[0].nm + ", UN SEUL SUFFISAIT\\.$")]); } }
    await moment(/^gmix/); g = await st(); if (!g.rd.rl) pbs.push("après le 5e moment, la preuve en 2 pas doit être notée vue (sauvegarde)");
    /* ---------- le mélange : 3 preuves sur des figures au hasard, du premier coup (une au clavier) ---------- */
    deuxPas = 0; unPas = 0; { let kbFait = false; for (let i = 0; i < 3; i++) { s = await moment(/^gmix/); if (s.kind !== "fab") pbs.push("mélange : ce sont des preuves à fabriquer"); figure(s, "melange-" + (i + 1)); const c = !kbFait && s.fab.two === "rel"; if (c) kbFait = true; await resous("melange-" + (i + 1), true, c); } if (!kbFait) pbs.push("mélange : aucune preuve en 2 pas n'a pu être jouée au clavier"); }
    if (deuxPas < 2) pbs.push("mélange : au moins 2 preuves en 2 pas (" + deuxPas + ")");
    await until(x => x.radio && x.radio.mode === "end", "la fin"); await wt(1500); await look("fin"); if (!(await txt(/^TU SAIS PROUVER EN 2 PAS$/))) pbs.push("fin : ce qui est acquis n'est pas dit"); await tap("again"); await until(x => x.ph === "city", "retour à la ville"); await p.waitForTimeout(140);
    if (await txt(/PREUVE EN 2 PAS/)) pbs.push("ville : « LA PREUVE EN 2 PAS » est encore annoncée après"); await look("ville-apres");
    /* ---------- après : la piste libre mêle les preuves en 2 pas aux autres gestes ---------- */
    await poser(cartes({ dv: true, fb: true, rl: true }, SU)); deuxPas = 0; unPas = 0; presentes = 0; const vus = {};
    for (let t = 0; t < 2; t++) { const v = await tour("libre-" + t, t === 0); Object.keys(v).forEach(k => { vus[k] = (vus[k] || 0) + v[k]; }); }
    if (deuxPas < 2 || !(vus.lire || vus.ecrire || vus.trou || vus.rail || vus.para || vus.ptrou)) pbs.push("piste libre : les preuves en 2 pas et les autres gestes doivent se mêler (" + JSON.stringify(vus) + ", " + deuxPas + " en 2 pas)"); if (presentes) pbs.push("piste libre : un vrai nom déjà su est présenté");
    console.log("piste libre, gestes joués : " + JSON.stringify(vus) + " ; preuves en 2 pas : " + deuxPas + " ; en 1 pas : " + unPas);
    /* ---------- un joueur qui n'a vu aucun vrai nom : chacun est présenté là où il sert, même au milieu d'une preuve en 2 pas ---------- */
    await poser(cartes({ dv: true, fb: true, rl: true })); presentes = 0; await tour("sans-nom", true); { const nv = (await p.evaluate(() => JSON.parse(localStorage.getItem("angles-180-debut")).pl.nv)) || {}, n = Object.values(nv).filter(v => v >= 1).length; if (!presentes || n !== presentes) pbs.push("sans nom : chaque vrai nom utile est présenté une fois, et noté (" + presentes + " présentations, " + JSON.stringify(nv) + ")"); console.log("sans nom : vrais noms présentés : " + presentes); }
  } catch (e) { pbs.push(String(e.message || e).slice(0, 900)); await p.screenshot({ path: `${out}/zz-bloque.png` }); }
  errs.forEach(e => pbs.push("erreur : " + e));
  await T.planche(b, 8, 2, 200);
  console.log(T.count() + " captures dans " + out);
  console.log(pbs.length ? "RELAIS : À REVOIR\n- " + pbs.join("\n- ") : "RELAIS : TOUT VA BIEN");
  await b.close(); process.exit(pbs.length ? 1 : 0);
})();
