/* Le teaser de l'accueil (quartier.md, section 2 ; scenes.js « teaser », sans mots) : la nuit, l'atelier vide.
   Bolt sort de veille, trouve le mot d'Odette sur l'établi (on ne le lit jamais), regarde la casquette, veut ranger une planche…
   et toutes les planches tombent. « Bip… ? ». Environ 13 secondes, puis la dernière image reste. Moins d'effets : la dernière image tout de suite.
   render(t) est pur : l'image à la seconde t (le test la vérifie à plusieurs instants). */
import { decorSVG } from "./art/decor.js";
import { boltSVG, boltFace, boltFx } from "./bolt.js";
import { C, wood } from "./draw.js";

export const TEASER_S = 13;
const ease = k => (k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
const seg = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
/* Où est Bolt, quel visage, la feuille, les planches, à la seconde t. */
export function teaserAt(t) {
  let x = 196, face = "dort", r = 0, paper = 0, fall = 0, bub = false, lit = t > 1.4;
  if (t > 1.4) face = "neutre";
  if (t > 2.4) { x = 196 + 46 * ease(seg(t, 2.4, 3.8)); face = "surpris"; }
  if (t > 3.8) { paper = ease(seg(t, 3.8, 4.6)); face = t > 5.2 ? "triste" : "reflechit"; }
  if (t > 6.6) { paper = 1 - ease(seg(t, 6.6, 7)); x = 242 - 34 * ease(seg(t, 6.6, 7.8)); face = "triste"; r = t > 7.8 && t < 9.6 ? -6 : 0; }
  if (t > 9.6) { x = 208 - 52 * ease(seg(t, 9.6, 10.6)); face = "neutre"; }
  if (t > 10.6) { fall = ease(seg(t, 10.6, 11.3)); face = "peur"; }
  if (t > 11.6) { face = "oups"; bub = true; }
  return { x, face, r, paper, fall, bub, lit };
}

export function createTeaser(svg, o = {}) {
  const fast = () => (o.fast ? o.fast() : false);
  svg.innerHTML = `<g>${decorSVG("atelier")}</g><rect x="0" y="0" width="400" height="240" fill="#141b33" opacity=".42" pointer-events="none"/>
    <path d="M18 40h96v104h-96z" fill="#FFE9A8" opacity=".18"/>
    <g id="tz-planks"></g><g id="tz-paper"></g><g id="tz-bolt">${boltSVG("dort")}</g><g id="tz-bub"></g>`;
  const $ = s => svg.querySelector(s);
  let raf = 0, t0 = 0, lastFace = "";
  function planks(fall) {
    // 4 planches appuyées au mur (à droite de la vitrine), qui tombent à plat les unes après les autres
    return [0, 1, 2, 3].map(i => {
      const f = Math.max(0, Math.min(1, fall * 1.6 - i * .2)), x0 = 120 + i * 5, ang = -8 + i * 2 + (90 - (-8 + i * 2)) * f;
      return `<g transform="translate(${x0} 218) rotate(${(ang - 90).toFixed(1)})">${wood([[0, -4], [100, -4], [100, 4], [0, 4]], { light: i % 2 === 1 })}</g>`;
    }).join("");
  }
  function render(t) {
    const s = teaserAt(t);
    $("#tz-planks").innerHTML = planks(s.fall);
    $("#tz-paper").innerHTML = `<g transform="translate(${(250 - 4 * s.paper).toFixed(1)} ${(146 - 52 * s.paper).toFixed(1)}) rotate(${(-6 + 6 * s.paper).toFixed(1)}) scale(${(1 + .25 * s.paper).toFixed(2)})"><rect x="-13" y="-8" width="26" height="16" rx="1.5" fill="#FFFCF5" stroke="#7A4E22" stroke-width="1.2"/><path d="M-8 -3h16M-8 1h16M-8 5h9" stroke="#b9ad96" stroke-width="1.2"/></g>`;
    const b = $("#tz-bolt");
    b.setAttribute("transform", `translate(${s.x.toFixed(1)} 218) rotate(${s.r}) scale(.6)`);
    if (s.face !== lastFace) { lastFace = s.face; const g = b.querySelector(".bolt"); g.setAttribute("class", "bolt " + s.face); b.querySelector(".b-face").innerHTML = boltFace(s.face); const fx = b.querySelector(".b-fx"); if (fx) fx.innerHTML = boltFx(s.face); }
    const light = b.querySelector(".b-light"); if (light) light.setAttribute("opacity", s.lit ? (Math.floor(t * 3) % 2 && t < 4 ? .4 : 1) : .25);
    $("#tz-bub").innerHTML = s.bub ? `<g transform="translate(${(s.x + 4).toFixed(1)} 130)"><rect x="-30" y="-17" width="60" height="30" rx="12" fill="${C.ink}"/><path d="M-6 13l6 8 5-8z" fill="${C.ink}"/><text x="0" y="-2" font-size="15" font-weight="700" text-anchor="middle" dominant-baseline="central" fill="#fff">Bip… ?</text></g>` : "";
  }
  const T = {
    start() { T.stop(); if (fast()) { render(TEASER_S); return; } t0 = performance.now(); const step = n => { const t = (n - t0) / 1000; render(Math.min(t, TEASER_S)); if (t < TEASER_S) raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step); },
    stop() { cancelAnimationFrame(raf); raf = 0; },
    render
  };
  return T;
}
