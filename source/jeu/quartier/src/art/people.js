/* Les personnages en pied, de face, avec un squelette (quartier.md, sections 4 et 11) :
   p-legs (les jambes), p-up (le haut du corps : il respire), p-arm (chaque bras tourne autour de l'épaule), p-head, p-eyes (ils clignent).
   Le point 0,0 est au sol, entre les pieds. Une silhouette qu'on reconnaît de loin : sa forme dit son caractère. */
import { INK, SKIN, f, st, line, shadow, leg, arm, eyes, smile, cheeks } from "./kit.js";

/* Ce que le guide de style montre de chacun. catch = sa phrase fétiche, une vraie réplique des scènes (le test le vérifie). */
export const CHARS = [
  { id: "ines", n: "Inès", age: 14, lieu: "skatepark", forme: "pointue, penchée en avant", col: "#7A4FA3", catch: "Tout de suite, alors !", trait: "casque à autocollants, planche sous le bras" },
  { id: "tom", n: "Tom", age: 8, lieu: "skatepark", forme: "petit, grosse tête", col: "#F2C230", catch: "Je peux ? Je peux ?", trait: "sa voiture téléguidée" },
  { id: "malik", n: "Coach Malik", age: 38, lieu: "basket", forme: "carré, solide", col: "#2C3A66", catch: "3, 2, 1… à côté.", trait: "sifflet, ballon sur la hanche" },
  { id: "diallo", n: "M. Diallo", age: 65, lieu: "parc", forme: "rond, lent", col: "#6F6B3C", catch: "Le chêne a le temps.", trait: "grand manteau, casquette plate, canne" },
  { id: "nora", n: "Nora", age: 13, lieu: "stade", forme: "droite comme un poteau", col: "#1C8C8C", catch: "Je parie que oui !", trait: "brassard de capitaine, ballon au pied" },
  { id: "jumeaux", n: "Léo et Lina", age: 11, lieu: "stade", forme: "2 petits, toujours ensemble", col: "#1C8C8C", catch: "Ola ! Ola !", trait: "écharpe tendue, petit drapeau" },
  { id: "ferreira", n: "Mme Ferreira", age: 50, lieu: "marché", forme: "ronde, douce", col: "#E07F6E", catch: "Oh, mon chou !", trait: "tablier fariné, toujours un croissant" },
  { id: "niveau", n: "Mme Niveau", age: 56, lieu: "le diplôme", forme: "fine, verticale", col: "#3D4A55", catch: "Hm. Pas mal.", trait: "lunettes rondes, chignon haut, carnet" },
  { id: "odette", n: "Odette", age: 72, lieu: "la fête", forme: "petite, vive", col: "#8B5A2B", catch: "Mon atelier… et mon Bolt !", trait: "tablier de cuir, chapeau de paille, valise" },
  { id: "toi", n: "Toi", age: null, lieu: "partout", forme: "à ton goût", col: "#4A5F8A", catch: "Je m'en occupe", trait: "ton sweat, ta casquette (tu les choisis)" }
];
export const CH = Object.fromEntries(CHARS.map(c => [c.id, c]));

const head = (cx, cy, r, skin) => `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" ${st(skin)}/>`;
const wrap = (id, w, legs, up) => `<g class="pers p-${id}">${shadow(w)}<g class="p-legs">${legs}</g><g class="p-up">${up}</g></g>`;

const D = {
  /* Inès : un triangle pointe en bas (épaules larges, hanches fines), penchée en avant, casque jaune à autocollants. */
  ines() {
    const s = SKIN[2], hood = "#7A4FA3", hd = "#5B3680";
    const legs = leg(-7, -66, 66, 9, "#34405A", "#F2F2F2") + leg(7, -66, 66, 9, "#34405A", "#F2F2F2");
    const board = `<g class="p-prop"><rect x="-46" y="-128" width="13" height="86" rx="6.5" ${st("#2FA38F")}/><path d="M-43 -116l7 9m-7 7l7 9m-7 7l7 9" stroke="#1E6E61" stroke-width="2"/><circle cx="-48" cy="-118" r="3.4" ${st("#F2F2F2", { w: 1.8 })}/><circle cx="-48" cy="-52" r="3.4" ${st("#F2F2F2", { w: 1.8 })}/></g>`;
    const up = `<g transform="rotate(7 0 -66)">
      ${arm(18, -110, 40, 9, hood, s, -24)}
      <polygon points="-24,-114 24,-114 12,-64 -12,-64" ${st(hood)}/>
      <path d="M-9 -84h18l-3 10h-12z" ${st(hd, { w: 1.8 })}/>
      <path d="M-8 -114l8 12 8-12" fill="none" stroke="${hd}" stroke-width="2"/>
      ${board}${arm(-20, -110, 38, 9, hood, s, 14)}
      <g class="p-head">${head(0, -131, 16, s)}
        <path d="M-15 -124q-8 8 -5 22" fill="none" stroke="#3A2416" stroke-width="5" stroke-linecap="round"/>
        <path d="M-19 -130a19 19 0 0 1 38 0z" ${st("#F2C230")}/>
        <path d="M-23 -130h46l-5 5h-36z" ${st("#E0A81C", { w: 2 })}/>
        <path d="M-9 -146l2 4 4 0-3 3 1 4-4-2-4 2 1-4-3-3 4 0z" fill="#7A4FA3"/>
        <path d="M6 -147l-4 6h4l-3 6" fill="none" stroke="#2FA38F" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="13" cy="-137" r="2.6" fill="#E07F6E"/>
        ${eyes(0, -120, 6, 2.2)}
        <path d="M-8 -125l5 1.5m11-1.5l-5 1.5" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
        ${line("M-5 -112q5 4 10 -1", { w: 2 })}
      </g></g>`;
    return wrap("ines", 22, legs, up);
  },
  /* Tom : petit, grosse tête, sa voiture téléguidée tenue devant lui. */
  tom() {
    const s = SKIN[2];
    const legs = leg(-6, -30, 30, 7, s, "#3E7CC0") + leg(6, -30, 30, 7, s, "#3E7CC0") + `<rect x="-14" y="-34" width="28" height="12" rx="3" ${st("#2C3A66")}/>`;
    const up = `${arm(-14, -58, 22, 7, "#F2C230", s, 38)}${arm(14, -58, 22, 7, "#F2C230", s, -38)}
      <rect x="-15" y="-62" width="30" height="32" rx="6" ${st("#F2C230")}/>
      <path d="M-15 -52h30M-15 -42h30" stroke="#2C3A66" stroke-width="3"/>
      <g class="p-prop"><rect x="-22" y="-52" width="44" height="14" rx="5" ${st("#D64545")}/><rect x="-10" y="-58" width="20" height="8" rx="3" ${st("#9BD0F0", { w: 1.8 })}/>
        <circle cx="-14" cy="-37" r="5" ${st("#333")}/><circle cx="14" cy="-37" r="5" ${st("#333")}/><path d="M16 -52l7 -18" stroke="${INK}" stroke-width="1.8"/><circle cx="23" cy="-71" r="2.4" fill="${INK}"/></g>
      <g class="p-head">${head(0, -80, 18, s)}
        <path d="M-17 -86q4 -16 17 -16q14 0 17 14l-6 -4-4 6-5 -7-6 7-4 -6z" ${st("#3A2416", { w: 2 })}/>
        ${eyes(0, -79, 6.5, 2.6)}<circle cx="-8" cy="-72" r=".9" fill="${INK}"/><circle cx="8" cy="-72" r=".9" fill="${INK}"/><circle cx="-10" cy="-74" r=".9" fill="${INK}"/><circle cx="10" cy="-74" r=".9" fill="${INK}"/>
        ${line("M-6 -71q6 6 12 0", { w: 2.2 })}
      </g>`;
    return wrap("tom", 22, legs, up);
  },
  /* Coach Malik : un grand carré, épaules droites, tête carrée, sifflet, ballon sur la hanche. */
  malik() {
    const s = SKIN[3], tr = "#2C3A66";
    const legs = leg(-12, -86, 86, 13, tr, "#F2F2F2") + leg(12, -86, 86, 13, tr, "#F2F2F2") + `<path d="M-18 -84v74M18 -84v74" stroke="#fff" stroke-width="2"/>`;
    const ball = `<g class="p-prop"><circle cx="-47" cy="-96" r="14" ${st("#B9612F")}/><path d="M-61 -96h28M-47 -110v28M-57 -106q8 10 0 20M-37 -106q-8 10 0 20" fill="none" stroke="${INK}" stroke-width="1.6"/></g>`;
    const up = `${arm(-34, -148, 50, 13, tr, s, 26)}${arm(34, -148, 52, 13, tr, s, -4)}
      <rect x="-32" y="-154" width="64" height="70" rx="6" ${st(tr)}/>
      <path d="M0 -154v70" stroke="#C9CED6" stroke-width="2"/><path d="M-32 -146h12M20 -146h12" stroke="#fff" stroke-width="3"/>
      <path d="M-14 -154l14 26 14-26" fill="none" stroke="#C9CED6" stroke-width="1.6"/><rect x="-6" y="-130" width="12" height="7" rx="3" ${st("#C9CED6", { w: 1.6 })}/>
      ${ball}
      <g class="p-head"><rect x="-17" y="-188" width="34" height="34" rx="7" ${st(s)}/>
        <path d="M-17 -178v-5q0-6 7-6h20q7 0 7 6v5z" fill="#1E1A16"/>
        <path d="M-15 -166q2 12 15 12q13 0 15 -12v4q-2 12 -15 12q-13 0 -15 -12z" fill="#1E1A16"/>
        ${eyes(0, -172, 7, 2.4)}
        <path d="M-11 -178h7m8 0h7" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
        ${line("M-5 -162h10", { w: 2.2, c: "#F2F2F2" })}
      </g>`;
    return wrap("malik", 30, legs, up);
  },
  /* M. Diallo : tout rond dans son grand manteau, casquette plate, écharpe, sa canne. */
  diallo() {
    const s = SKIN[4], coat = "#6F6B3C";
    const legs = leg(-11, -54, 54, 11, "#5B5B5B", "#6B4A2B") + leg(11, -54, 54, 11, "#5B5B5B", "#6B4A2B");
    const up = `<g class="p-prop"><path d="M43 0v-72q0-8 -8-8" fill="none" stroke="#6B4A2B" stroke-width="4" stroke-linecap="round"/></g>
      ${arm(-30, -116, 34, 12, coat, s, 18)}${arm(30, -116, 40, 12, coat, s, -18)}
      <ellipse cx="0" cy="-94" rx="33" ry="46" ${st(coat)}/>
      <path d="M0 -136v84" stroke="#4E4B29" stroke-width="2"/><circle cx="-5" cy="-112" r="2.2" fill="#4E4B29"/><circle cx="-5" cy="-94" r="2.2" fill="#4E4B29"/><circle cx="-5" cy="-76" r="2.2" fill="#4E4B29"/>
      <path d="M-18 -136q18 10 36 0l2 7q-20 10 -40 0z" ${st("#A5532F", { w: 2 })}/><path d="M10 -128l4 24 7 -2 -3 -22" ${st("#A5532F", { w: 2 })}/>
      <g class="p-head">${head(0, -152, 16, s)}
        <path d="M-12 -144q12 16 24 0q-2 12 -12 13q-10 -1 -12 -13z" ${st("#EDEDED", { w: 1.8 })}/>
        <path d="M-18 -158q0 -14 18 -14q18 0 18 12l6 2q-2 3 -8 3h-34z" ${st("#8A8A80")}/>
        ${eyes(0, -152, 6, 2.1)}
        <path d="M-10 -157h6m8 0h6" stroke="#EDEDED" stroke-width="2" stroke-linecap="round"/>
      </g>`;
    return wrap("diallo", 34, legs, up);
  },
  /* Nora : droite comme un poteau, maillot n° 10, brassard « C », queue de cheval haute, ballon au pied. */
  nora() {
    const s = SKIN[1], jer = "#1C8C8C";
    const legs = leg(-7, -70, 70, 9, s, "#262626") + leg(7, -70, 70, 9, s, "#262626") + `<rect x="-11.5" y="-26" width="9" height="16" fill="${jer}"/><rect x="2.5" y="-26" width="9" height="16" fill="${jer}"/><rect x="-17" y="-74" width="34" height="14" rx="3" ${st("#262626")}/>`
      + `<g class="p-prop"><circle cx="24" cy="-9" r="9" ${st("#fff")}/><path d="M24 -13l3.5 2.5 -1.3 4h-4.4l-1.3 -4z" fill="${INK}"/></g>`;
    const up = `${arm(-20, -112, 42, 9, jer, s, 4, `<rect x="-25" y="-104" width="10" height="7" fill="#F2C230" stroke="${INK}" stroke-width="1.6"/><text x="-20" y="-100.3" font-size="6" font-weight="800" text-anchor="middle" dominant-baseline="central" fill="${INK}">C</text>`)}${arm(20, -112, 42, 9, jer, s, -4)}
      <rect x="-17" y="-116" width="34" height="46" rx="4" ${st(jer)}/>
      <text x="0" y="-92" font-size="16" font-weight="800" text-anchor="middle" dominant-baseline="central" fill="#fff">10</text>
      <g class="p-head">${head(0, -134, 15, s)}
        <path d="M-15 -136q0 -16 15 -16q15 0 15 16q-4 -10 -15 -10q-11 0 -15 10z" fill="#2A1B12"/>
        <path d="M6 -148q16 -10 14 12q-2 10 -8 14q4 -12 -6 -26z" ${st("#2A1B12", { w: 2 })}/>
        ${eyes(0, -134, 6, 2.2)}
        <path d="M-9 -139l6 1m6 -1l6 -1" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
        ${line("M-4 -126q5 2 9 -1", { w: 2 })}
      </g>`;
    return wrap("nora", 24, legs, up);
  },
  /* Léo et Lina : 2 petits supporters côte à côte, une écharpe tendue au-dessus d'eux, un petit drapeau. */
  jumeaux() {
    const s = SKIN[3], t = "#1C8C8C";
    const kid = (x, girl) => {
      const legs = leg(x - 6, -50, 50, 8, "#2C3A66", "#F2F2F2") + leg(x + 6, -50, 50, 8, "#2C3A66", "#F2F2F2");
      const hair = girl ? `<circle cx="${x - 14}" cy="-106" r="7" fill="#1E1410"/><circle cx="${x + 14}" cy="-106" r="7" fill="#1E1410"/><path d="M${x - 13} -100q13 -16 26 0q-13 -8 -26 0z" fill="#1E1410"/>` : `<path d="M${x - 13} -100q13 -16 26 0q-13 -6 -26 0z" fill="#1E1410"/>`;
      const up = `<rect x="${x - 13}" y="-82" width="26" height="32" rx="5" ${st(t)}/><path d="M${x - 13} -70h26" stroke="#fff" stroke-width="3"/>
        <g class="p-head">${head(x, -96, 13.5, s)}${hair}${eyes(x, -95, 5, 2.1)}${line(`M${x - 5} -88q5 5 10 0`, { w: 2 })}</g>`;
      return { legs, up };
    };
    const a = kid(-21, false), b = kid(21, true);
    const scarf = `<g class="p-prop"><path d="M-38 -128h52v-10h-52z" ${st("#fff", { w: 2 })}/><path d="M-30 -138v10M-18 -138v10M-6 -138v10M6 -138v10" stroke="${t}" stroke-width="5"/><path d="M14 -133l6 6" stroke="${INK}" stroke-width="1.4"/></g>`;
    const flag = `<g class="p-prop"><path d="M47 -64v-78" stroke="#6B4A2B" stroke-width="2.6" stroke-linecap="round"/><path d="M47 -142l26 8 -26 9z" ${st(t, { w: 2 })}/></g>`;
    const up = `${arm(-34, -79, 46, 7.5, t, s, 168)}${arm(-8, -79, 46, 7.5, t, s, -168)}${scarf}${a.up}
      ${arm(8, -79, 24, 7.5, t, s, 25)}${arm(34, -79, 24, 7.5, t, s, -120)}${flag}${b.up}`;
    return wrap("jumeaux", 44, a.legs + b.legs, up);
  },
  /* Mme Ferreira : ronde, robe corail, tablier fariné, foulard, un croissant levé. */
  ferreira() {
    const s = SKIN[0], dr = "#E07F6E";
    const legs = leg(-10, -42, 42, 10, s, "#6B4A2B") + leg(10, -42, 42, 10, s, "#6B4A2B");
    const cro = `<g class="p-prop"><path d="M30 -136Q46 -162 62 -136Q46 -147 30 -136Z" ${st("#D9A050", { w: 2 })}/><path d="M38 -147l3 6M46 -151v8M54 -147l-3 6" stroke="#9A6A2A" stroke-width="1.6" stroke-linecap="round"/></g>`;
    const up = `${arm(-30, -100, 32, 11, dr, s, 22)}${arm(29, -102, 34, 11, dr, s, -150)}${cro}
      <ellipse cx="0" cy="-78" rx="32" ry="40" ${st(dr)}/>
      <path d="M-17 -100h34l3 50q-20 8 -40 0z" ${st("#FBF4E6")}/><rect x="-8" y="-74" width="16" height="11" rx="2" ${st("#F1E3C8", { w: 1.6 })}/>
      <circle cx="-9" cy="-90" r="1.6" fill="#E6D9C2"/><circle cx="7" cy="-84" r="1.3" fill="#E6D9C2"/><circle cx="2" cy="-58" r="1.5" fill="#E6D9C2"/>
      <g class="p-head">${head(0, -130, 17, s)}
        <circle cx="0" cy="-151" r="8" ${st("#6B3F22", { w: 2 })}/><path d="M-17 -136q0 -14 17 -14q17 0 17 14q-6 -8 -17 -8q-11 0 -17 8z" fill="#6B3F22"/>
        <path d="M-17 -140q17 -8 34 0v4q-17 -8 -34 0z" fill="#FBF4E6" stroke="${INK}" stroke-width="1.6"/>
        ${eyes(0, -130, 6.5, 2.2)}${cheeks(0, -124, 10)}${smile(0, -121, 10, 1.4)}
      </g>`;
    return wrap("ferreira", 32, legs, up);
  },
  /* Mme Niveau : longue et fine, manteau anthracite, chignon haut, lunettes rondes, carnet contre elle. Un sourcil levé. */
  niveau() {
    const s = SKIN[0], co = "#3D4A55";
    const legs = leg(-6, -80, 80, 8, "#2A2A2A", "#1E1E1E") + leg(6, -80, 80, 8, "#2A2A2A", "#1E1E1E");
    const book = `<g class="p-prop"><rect x="-4" y="-128" width="18" height="24" rx="2" ${st("#B8854D", { w: 2 })}/><path d="M0 -128v24" stroke="#7A4E22" stroke-width="1.6"/></g>`;
    const up = `${arm(-15, -150, 52, 7.5, co, s, 6)}
      <path d="M-15 -154h30l5 92h-40z" ${st(co)}/>
      <path d="M-15 -154l10 26 5 -26 5 26 10 -26" fill="none" stroke="#58697A" stroke-width="2"/>
      ${book}${arm(15, -150, 30, 7.5, co, s, 52)}
      <g class="p-head">${head(0, -168, 14, s)}
        <circle cx="0" cy="-189" r="8" ${st("#4A4440", { w: 2 })}/><path d="M-14 -170q0 -14 14 -14q14 0 14 14q-4 -9 -14 -9q-10 0 -14 9z" fill="#4A4440"/>
        <circle cx="-6" cy="-167" r="5.2" fill="#fff" fill-opacity=".35" stroke="${INK}" stroke-width="1.8"/><circle cx="6" cy="-167" r="5.2" fill="#fff" fill-opacity=".35" stroke="${INK}" stroke-width="1.8"/><path d="M-1 -167h2" stroke="${INK}" stroke-width="1.6"/>
        ${eyes(0, -167, 6, 1.8)}
        <path d="M-10 -175l6 1m5 -4l6 2" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
        ${line("M-4 -158h8", { w: 1.8 })}
      </g>`;
    return wrap("niveau", 20, legs, up);
  },
  /* Odette, à la fête : petite, tablier de cuir, crayon, chapeau de paille du bord de mer, sa valise, la main qui salue. */
  odette() {
    const s = SKIN[0];
    const legs = leg(-7, -44, 44, 8, s, "#5A4636") + leg(7, -44, 44, 8, s, "#5A4636") + `<path d="M-19 -66h38l4 24h-46z" ${st("#5E6F7A")}/>`;
    const case_ = `<g class="p-prop"><rect x="-58" y="-48" width="28" height="24" rx="3" ${st("#4E7A6A")}/><path d="M-50 -48v-5h12v5" fill="none" stroke="${INK}" stroke-width="2.2"/><path d="M-58 -36h28" stroke="#3A5C50" stroke-width="2"/></g>`;
    const up = `${case_}${arm(-19, -104, 46, 8.5, "#E9DCC4", s, 22)}${arm(19, -104, 40, 8.5, "#E9DCC4", s, -158)}
      <rect x="-19" y="-108" width="38" height="44" rx="6" ${st("#E9DCC4")}/>
      <path d="M-13 -98h26l2 36h-30z" ${st("#8B5A2B")}/><rect x="-7" y="-86" width="14" height="10" rx="2" ${st("#6E4421", { w: 1.6 })}/><path d="M4 -92l3 -10" stroke="#C0532E" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M-13 -98l-4 -10M13 -98l4 -10" stroke="#6E4421" stroke-width="2"/>
      <g class="p-head">${head(0, -124, 15, s)}
        <path d="M-15 -122q-2 8 3 12M15 -122q2 8 -3 12" fill="none" stroke="#C9C4BC" stroke-width="5" stroke-linecap="round"/>
        <ellipse cx="0" cy="-134" rx="30" ry="6" ${st("#E6C77A")}/><path d="M-14 -134q0 -16 14 -16q14 0 14 16z" ${st("#E6C77A")}/><path d="M-14 -138h28" stroke="#4E7A6A" stroke-width="3.4"/>
        ${eyes(0, -124, 6, 2)}<path d="M-12 -120q2 2 4 0M8 -120q2 2 4 0" stroke="${INK}" stroke-width="1.2" fill="none"/>${smile(0, -116, 10, 1.6)}
      </g>`;
    return wrap("odette", 24, legs, up);
  },
  /* Toi : ton sweat, ta casquette, ton sac à dos (le look se choisit : look = {sweat, casquette, peau, cheveux}). */
  toi(look = {}) {
    const s = look.peau || SKIN[2], sw = look.sweat || "#4A5F8A", cap = look.casquette || "#2B2622", hair = look.cheveux || "#2A1B12";
    const legs = leg(-8, -64, 64, 10, "#34405A", "#F2F2F2") + leg(8, -64, 64, 10, "#34405A", "#F2F2F2");
    const up = `<rect x="-26" y="-122" width="52" height="52" rx="12" ${st("#C97B3A")}/><path d="M-8 -122q8 -8 16 0" fill="none" stroke="${INK}" stroke-width="3"/>
      ${arm(-21, -106, 40, 10, sw, s, 10)}${arm(21, -106, 40, 10, sw, s, -10)}
      <rect x="-20" y="-112" width="40" height="50" rx="8" ${st(sw)}/>
      <path d="M-13 -112v30M13 -112v30" stroke="#8A5524" stroke-width="3.2"/><path d="M-7 -82h14v8h-14z" ${st("#3B4F76", { w: 1.6 })}/>
      <g class="p-head">${head(0, -128, 16, s)}
        <path d="M-15 -124q-1 8 3 10M15 -124q1 8 -3 10" fill="none" stroke="${hair}" stroke-width="4" stroke-linecap="round"/>
        <path d="M-16 -132q0 -15 16 -15q16 0 16 15z" ${st(cap)}/><path d="M-16 -132h38q2 4 -4 5h-34z" ${st(cap)}/>
        ${eyes(0, -125, 6, 2.2)}${smile(0, -117, 9, 1.2)}
      </g>`;
    return wrap("toi", 24, legs, up);
  },
  /* Le chat du marché (un petit en plus). */
  chat() {
    const c = "#8C8C8C";
    const up = `<path d="M14 -6q18 -2 12 -18" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M14 -6q18 -2 12 -18" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/>
      <ellipse cx="0" cy="-14" rx="14" ry="14" ${st(c)}/><path d="M-6 -24v14M2 -26v14" stroke="#6E6E6E" stroke-width="2"/>
      <g class="p-head"><circle cx="0" cy="-34" r="10" ${st(c)}/><path d="M-9 -38l-1 -10 7 6zM9 -38l1 -10 -7 6z" ${st(c, { w: 2 })}/>${eyes(0, -35, 4, 1.6)}<path d="M-1 -31h2l-1 1.5z" fill="#E88C7A"/></g>`;
    return `<g class="pers p-chat">${shadow(16)}<g class="p-up">${up}</g></g>`;
  }
};
/* Le dessin d'un personnage. o.sil = en silhouette (tout en encre : le test de la silhouette). */
export function personSVG(id, o = {}) {
  const d = D[id]; if (!d) throw new Error("personnage inconnu : " + id);
  let svg = d(o.look);
  if (o.sil) svg = svg.replace(/fill="(?!none)[^"]*"/g, `fill="${INK}"`).replace(/stroke="[^"]*"/g, `stroke="${INK}"`).replace(/fill-opacity="[^"]*"/g, "").replace(/opacity="[^"]*"/g, "").replace(/<text[\s\S]*?<\/text>/g, "").replace(/<ellipse class="p-shadow"[^>]*\/>/g, "");
  return svg;
}
export const PEOPLE = Object.keys(D);
