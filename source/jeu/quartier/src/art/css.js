/* Le mouvement des dessins (un seul endroit, pour le jeu et pour le guide de style) : respirer, cligner, et le corps de Bolt
   qui joue son expression. Coupé par « Moins d'effets » (html.calme) et par la préférence « réduire les animations » de l'appareil. */
export const ART_CSS = `
.pers .p-up{animation:p-souffle 3.6s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}
@keyframes p-souffle{50%{transform:translateY(-1.4px)}}
.pers .p-eyes,.bolt .b-eyes{animation:cligne 4.8s infinite;transform-box:fill-box;transform-origin:50% 50%}
.pers.p-tom .p-eyes{animation-duration:3.9s}.pers.p-niveau .p-eyes{animation-duration:6.2s}.pers.p-diallo .p-eyes{animation-duration:5.6s}
@keyframes cligne{0%,94%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}
.bolt .b-body{animation:souffle 3.2s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}
@keyframes souffle{50%{transform:translateY(-1.6px)}}
.bolt.danse{animation:danse .45s ease-in-out 5;transform-box:fill-box;transform-origin:50% 100%}
@keyframes danse{25%{transform:rotate(-7deg) translateY(-4px)}75%{transform:rotate(7deg) translateY(-4px)}}
.bolt.reflechit .b-light{animation:pense .35s steps(2) infinite}
.bolt.innocent .b-light{animation:pense .14s steps(2) infinite}
@keyframes pense{50%{opacity:.2}}
.bolt.peur{animation:tremble .12s linear infinite}
@keyframes tremble{25%{transform:translateX(-1.3px)}75%{transform:translateX(1.3px)}}
.bolt.triste .b-ant{transform:rotate(-40deg);transform-box:fill-box;transform-origin:50% 100%}
.bolt.triste .b-head{transform:translateY(3px)}
.bolt.triste .b-armL,.bolt.triste .b-armR{transform:translateY(2px)}
.bolt.fier .b-body{animation:fier 1.6s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}
@keyframes fier{50%{transform:scale(1.04,1.05) translateY(-2px)}}
.bolt.surpris{animation:saut .9s ease-out 2;transform-box:fill-box;transform-origin:50% 100%}
@keyframes saut{0%,60%,100%{transform:none}20%{transform:translateY(-9px)}}
.bolt.dort .b-body{animation:souffle 5s ease-in-out infinite}
.bolt.dort .b-light{opacity:.25}
.bolt .b-steam circle{animation:vapeur 1.3s ease-out infinite;transform-box:fill-box;transform-origin:50% 50%}
.bolt .b-steam circle:nth-child(2){animation-delay:.4s}.bolt .b-steam circle:nth-child(3){animation-delay:.8s}
@keyframes vapeur{0%{transform:translateY(6px) scale(.5);opacity:0}30%{opacity:1}100%{transform:translateY(-10px) scale(1.2);opacity:0}}
.bolt .b-hearts path,.bolt .b-z text,.bolt .b-note{animation:monte 1.8s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 50%}
.bolt .b-z text:nth-child(2),.bolt .b-hearts path:nth-child(2){animation-delay:.6s}
@keyframes monte{0%{transform:translateY(4px);opacity:0}40%{opacity:1}100%{transform:translateY(-8px);opacity:0}}
.bolt .b-drop{animation:goutte 1.4s ease-in infinite;transform-box:fill-box}
@keyframes goutte{0%{transform:translateY(-3px);opacity:0}30%{opacity:1}100%{transform:translateY(8px);opacity:0}}
.boucle .bolt.danse,.boucle .bolt.surpris{animation-iteration-count:infinite}
html.calme .pers *,html.calme .bolt,html.calme .bolt *{animation:none!important}
@media (prefers-reduced-motion:reduce){.pers *,.bolt,.bolt *{animation:none!important}}
`;
export function injectArtCSS(doc = document) {
  if (doc.getElementById("art-css")) return;
  const s = doc.createElement("style"); s.id = "art-css"; s.textContent = ART_CSS; doc.head.appendChild(s);
}
