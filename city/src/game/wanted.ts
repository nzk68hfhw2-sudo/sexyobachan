// Wanted level: break the law → the police chase you → get out of their sight → they search → it is over.
// Pure state machine; the game feeds it crimes and whether an officer can see the player right now.
export type WantedPhase = 'none' | 'chase' | 'search';
export type WantedEvent = 'wanted' | 'levelUp' | 'lost' | 'spotted' | 'cleared' | 'busted';

export const LOSE_SIGHT_SEC = 6; // out of every officer's sight for this long → they start searching
export const searchSeconds = (level: number): number => 8 + level * 4; // how long they search before giving up

export class Wanted {
  /** 0..6; the star level is its whole part, capped at 5 */
  heat = 0;
  phase: WantedPhase = 'none';
  /** seconds since an officer last saw the player (while chased) */
  unseen = 0;
  /** seconds of searching left */
  searchLeft = 0;
  escapes = 0;
  busts = 0;
  get level(): number { return Math.min(5, Math.floor(this.heat)); }

  /** A violation. severity is in stars: 1 raises the level by one. */
  crime(severity: number): WantedEvent[] {
    if (!(severity > 0)) return [];
    const before = this.level, ev: WantedEvent[] = [];
    this.heat = Math.min(6, this.heat + severity);
    if (this.level >= 1) {
      if (this.phase === 'none') { this.phase = 'chase'; this.unseen = 0; ev.push('wanted'); }
      else if (this.phase === 'search' && this.level > before) { this.phase = 'chase'; this.unseen = 0; ev.push('spotted'); } // a new crime gives the position away
      if (this.level > before && before >= 1) ev.push('levelUp');
    }
    return ev;
  }
  /** seen: an officer has a clear line to the player right now */
  update(dt: number, seen: boolean): WantedEvent[] {
    const ev: WantedEvent[] = [];
    if (this.phase === 'none') { this.heat = Math.max(0, this.heat - dt * 0.045); return ev; } // below one star it just fades
    if (this.phase === 'chase') {
      if (seen) this.unseen = 0;
      else if ((this.unseen += dt) >= LOSE_SIGHT_SEC) { this.phase = 'search'; this.searchLeft = searchSeconds(this.level); ev.push('lost'); }
      return ev;
    }
    // searching
    if (seen) { this.phase = 'chase'; this.unseen = 0; ev.push('spotted'); return ev; }
    this.searchLeft -= dt;
    if (this.searchLeft <= 0) { this.heat = 0; this.phase = 'none'; this.searchLeft = 0; this.escapes++; ev.push('cleared'); }
    return ev;
  }
  /** Caught. Returns the fine for the level the player had. */
  bust(): number {
    const fine = this.level > 0 ? 300 + this.level * 700 : 0;
    this.heat = 0; this.phase = 'none'; this.unseen = 0; this.searchLeft = 0; this.busts++;
    return fine;
  }
  /** something outside the state machine lowered the heat (an event ended, a debug hook): keep the phase consistent */
  setHeat(h: number): void { this.heat = Math.max(0, Math.min(6, h)); if (this.level < 1) { this.phase = 'none'; this.searchLeft = 0; } else if (this.phase === 'none') { this.phase = 'chase'; this.unseen = 0; } }
}
