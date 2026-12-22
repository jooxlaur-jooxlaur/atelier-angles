/* ================= LE GARDE-FOU (16 décembre 2026) =================
   Né de l'avis de l'adulte sur la course 0.3 : « pourquoi il y a marqué 35 ici ? pourquoi une sorte de demi-cercle ? pourquoi un petit carré ? »
   3 règles que le jeu déclare lui-même, et que le robot vérifie à chaque photo (tests/commun.js) :
   1. rien n'apparaît à l'écran avant d'avoir été présenté : intro(objet, moment) le présente, use(objet) dit qu'on le dessine ;
   2. une seule chose nouvelle par moment (INTROS : jamais 2 objets au même moment) ;
   3. chaque nombre d'angle dit à quel point de la figure il appartient : anchor(boîte du texte, x, y, distance maxi). */
const KNOWN = new Set(), USED = new Set(), INTROS = []; let ANC = [], ARCS = [];
let ZED = 0;   /* 0.24 : combien de Z sont dessinés dans cette image (le robot refuse une phrase qui cite le Z sans le montrer) */
function arcMark(x, y, r, a0, a1, st) { ARCS.push({ x, y, r, a0, a1, st }); }   /* 0.23 : chaque repère d'angle (un arc) se déclare : 2 arcs voisins au même sommet, de même style et de même rayon, se lisent comme UN seul angle (l'adulte, 21 décembre : « le repère ne représente pas l'angle PSR ») ; le robot les refuse */
function intro(id, ou) { if (KNOWN.has(id)) return; KNOWN.add(id); INTROS.push({ id, ou }); if (typeof jlog === "function") jlog("nouveau à l'écran", { quoi: id, moment: ou }); }
function use(id) { USED.add(id); }
function anchor(box, ax, ay, max) { if (box) ANC.push({ s: box.s, x: box.x + box.w / 2, y: box.y + box.h / 2, ax, ay, max }); return box; }
