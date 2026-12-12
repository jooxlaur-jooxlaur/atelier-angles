/* Le metteur en scène : une file d'attente. Il ne laisse passer qu'une chose à la fois (recul.md, section 3.2) :
   une bulle, puis le temps de la lire, puis la suivante. « Une chose à la fois » n'est plus une règle à tenir : le code ne peut pas faire autrement.
   Sans DOM : on lui donne les mains (say, clear, sleep) ; le test lui donne de fausses mains et vérifie que rien ne se chevauche. */
export const readMs = t => Math.min(4800, 900 + 360 * String(t).split(/\s+/).filter(Boolean).length);
class Cut extends Error {}

export function createDirector(hands) {
  const H = Object.assign({ say() {}, clear() {}, sleep: ms => new Promise(r => setTimeout(r, ms)), onBeat() {} }, hands);
  let token = 0, running = 0;
  const D = { log: [] };
  const live = t => { if (t !== token) throw new Cut(); };
  async function beat(b, t) {
    const t0 = D.log.length; D.log.push({ k: Object.keys(b)[0], start: performance.now(), end: null });
    H.onBeat(b);
    if (b.say !== undefined) { H.say(b); if (!b.hold) { await H.sleep(b.ms ?? readMs(b.say)); live(t); } }
    else if (b.wait !== undefined) { await H.sleep(b.wait); live(t); }
    else if (b.do) { await b.do(); live(t); }
    else if (b.until) { await b.until(); live(t); }
    D.log[t0].end = performance.now();
  }
  /* Joue une suite de moments, un par un. Une nouvelle suite coupe l'ancienne (le joueur a agi). */
  D.play = async beats => {
    const t = ++token; running++;
    try { for (const b of beats) { live(t); await beat(b, t); } return true; }
    catch (e) { if (e instanceof Cut) return false; throw e; }
    finally { running--; }
  };
  /* Le joueur agit : on coupe ce qui se jouait et on range la bulle. */
  D.cut = () => { token++; H.clear(); };
  D.busy = () => running > 0;
  return D;
}
