// Icônes dessinées (pas d'emoji), même trait partout.
const svg = (b, vb = "0 0 40 40") => `<svg class="i" viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">${b}</svg>`;
export const IC = {
  energie: svg('<path d="M23 3 8 23h11l-3 14 15-21H20z" fill="currentColor" stroke="none"/>'),
  noyau: svg('<path d="M20 3 32 20 20 37 8 20z" fill="currentColor" stroke="none"/>'),
  voix: svg('<path d="M6 15h6l8-7v24l-8-7H6z" fill="currentColor" stroke="none"/><path d="M26 14c2 1.5 3 3.5 3 6s-1 4.5-3 6M30 9c3.5 3 5 6.5 5 11s-1.5 8-5 11"/>'),
  bolt: svg('<circle cx="20" cy="21" r="12"/><circle cx="15.5" cy="20" r="2.3" fill="currentColor"/><circle cx="24.5" cy="20" r="2.3" fill="currentColor"/><path d="M20 9V4M14 28h12"/>'),
  vitesse: svg('<path d="M6 10l11 10L6 30zM20 10l11 10-11 10z" fill="currentColor" stroke="none"/>'),
  copie: svg('<path d="M10 4h15l7 7v25H10z"/><path d="M15 17h12M15 23h12M15 29h8"/>'),
  rejouer: svg('<path d="M30 12a12 12 0 1 0 3 10"/><path d="M31 4v9h-9"/>'),
  suivant: svg('<path d="M8 20h22M21 10l10 10-10 10"/>'),
  imprimer: svg('<path d="M11 15V5h18v10M11 29H6V15h28v14h-5"/><path d="M11 23h18v12H11z"/>'),
};
// le dessin de chaque lien (sur son bouton)
export const LIEN_IC = {
  opp: svg('<path d="M4 8 36 32M4 32 36 8"/><path d="M20 20 9 12a14 14 0 0 0 0 16zM20 20l11-8a14 14 0 0 1 0 16z" fill="currentColor" stroke="none" opacity=".55"/>'),
  line: svg('<path d="M3 30h34M20 30 30 9"/><path d="M8 30a12 12 0 0 1 24 0" stroke-dasharray="3 3"/>'),
  corner: svg('<path d="M6 34V5M6 34h29M6 34 30 12"/><path d="M6 26h8v8"/>'),
  corr: svg('<path d="M3 13h34M3 29h34M12 38 28 3"/><path d="M24 13l4-9M17 29l4-9" stroke-width="5" opacity=".55"/>'),
  alt: svg('<path d="M3 12h34M3 28h34M10 37 30 3"/><path d="M5 12h20l-10 16h20" stroke-width="4.5" opacity=".55"/>'),
  half: svg('<path d="M5 34h30M5 34 25 5M5 34l30-14"/><path d="M17 34a12 12 0 0 0-1-6M14 27a12 12 0 0 0-3-5" stroke-width="2.4"/>'),
  tri: svg('<path d="M20 5 35 34H5z"/>'),
};
