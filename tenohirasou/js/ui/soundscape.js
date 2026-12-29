// Which tune and which air belong to each screen.
import { Music, Ambience } from '../audio/music.js';
import { dayPhase } from '../model/life.js';
import { eventOn, eventActive } from '../data/events.js';

const STUDIO = ['creator', 'profile', 'dressup', 'catalog', 'photo'], SHOP = ['shops', 'shop', 'grocer', 'ishop'];
// -> { music, amb: [] } ; music null = keep whatever is playing
export function soundFor(id, params = {}, now = new Date()) {
  const ph = dayPhase(now.getTime()), night = ph === 0, eve = ph === 3;
  const fest = eventOn(now), festOn = fest && eventActive(fest, now) ? fest : null;
  const outside = night ? ['night', 'sea'] : eve ? ['sea'] : ['sea', 'birds'];
  if (id === 'title') return { music: 'title', amb: night ? ['night', 'sea'] : ['sea'] };
  if (id === 'island') return { music: night ? 'night' : eve ? 'dusk' : 'island', amb: outside };
  if (id === 'roster' || id === 'room' || id === 'decor') return { music: night ? 'night' : 'home', amb: night ? ['night'] : [] };
  if (STUDIO.includes(id)) return { music: 'studio', amb: [] };
  if (SHOP.includes(id)) return { music: 'shop', amb: [] };
  if (id === 'place' || id === 'scene') {
    const k = params.kind && ['park', 'cafe', 'plaza'].includes(params.kind) ? params.kind : params.place || 'park';
    const amb = k === 'cafe' ? ['cafe'] : k === 'plaza' ? ['fountain', ...(night ? ['night'] : [])] : night ? ['night'] : ['birds'];
    if (id === 'scene') return { music: 'heart', amb };
    return { music: festOn && festOn.place === k ? 'festival' : night && k !== 'cafe' ? 'night' : k, amb };
  }
  if (id === 'news' || id === 'relations') return { music: 'paper', amb: [] };
  if (id === 'games') return { music: 'arcade', amb: [] };
  if (id === 'game') return { music: null, amb: [] };          // each game starts its own tune
  return { music: null, amb: null };                           // settings and the like: leave things as they are
}
export function applySound(id, params) {
  const s = soundFor(id, params);
  if (s.music) Music.play(s.music);
  if (s.amb) Ambience.set(s.amb);
}
