// The weapon wheel of the phone layout: one button (it shows the weapon in hand) that opens a ring of every weapon.
// Hold the button and slide towards a weapon, then let go — or tap the button and then tap a weapon.
// Weapons not owned yet are dimmed. The pictures are drawn from the boxes each gun model is made of.
export interface WheelItem {
  name: string;
  locked: boolean;
  /** the gun model's boxes: [size x, y, z, position x, y, z, …] — drawn from the side */
  parts?: readonly (readonly number[])[];
}
export interface WheelHost {
  items(): WheelItem[];
  /** index of the weapon in hand */
  current(): number;
  /** the player chose a weapon (a locked one too: the game then says how it is earned) */
  pick(i: number): void;
  /** the line under a locked weapon's name */
  lockedNote(): string;
  playing(): boolean;
}
const DEAD = 22; // px: a slide shorter than this is a tap

function icon(c: HTMLCanvasElement, it: WheelItem): void {
  const g = c.getContext('2d'); if (!g) return;
  const W = c.width = 88, H = c.height = 48; g.clearRect(0, 0, W, H);
  const p = it.parts; if (!p || !p.length) return;
  let z0 = 1e9, z1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const b of p) { z0 = Math.min(z0, b[5] - b[2] / 2); z1 = Math.max(z1, b[5] + b[2] / 2); y0 = Math.min(y0, b[4] - b[1] / 2); y1 = Math.max(y1, b[4] + b[1] / 2); }
  const k = Math.min((W - 6) / (z1 - z0), (H - 6) / (y1 - y0)), ox = (W - (z1 - z0) * k) / 2, oy = (H - (y1 - y0) * k) / 2;
  g.fillStyle = '#fff';
  for (const b of p) g.fillRect(ox + (b[5] - b[2] / 2 - z0) * k, oy + (y1 - b[4] - b[1] / 2) * k, Math.max(2, b[2] * k), Math.max(2, b[1] * k));
}
export class WeaponWheel {
  readonly button = document.createElement('button');
  private root = document.createElement('div'); private ring = document.createElement('div'); private mid = document.createElement('div');
  private pic = document.createElement('canvas'); private label = document.createElement('span');
  private btns: HTMLButtonElement[] = []; private list: WheelItem[] = [];
  private hot = -1; private sig = '';
  private drag: { id: number; x: number; y: number; moved: boolean } | null = null;
  constructor(hud: HTMLElement, private host: WheelHost) {
    const b = this.button; b.id = 'wBtn'; b.type = 'button'; b.append(this.pic, this.label);
    this.root.id = 'wheel'; this.ring.className = 'ring'; this.mid.className = 'mid'; this.ring.append(this.mid); this.root.append(this.ring);
    hud.append(b, this.root);
    b.addEventListener('pointerdown', (e) => {
      e.stopPropagation(); e.preventDefault(); if (!host.playing()) return;
      if (this.open) { this.close(); return; }
      this.show(); this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
      try { b.setPointerCapture(e.pointerId); } catch { /* the slide still works while the finger stays on the button */ }
    });
    b.addEventListener('pointermove', (e) => {
      const d = this.drag; if (!d || e.pointerId !== d.id) return;
      const dx = e.clientX - d.x, dy = e.clientY - d.y, n = this.list.length;
      if (Math.hypot(dx, dy) < DEAD) { if (d.moved) this.setHot(-1); return; } // back in the middle: nothing chosen
      d.moved = true; this.setHot(Math.round((Math.atan2(dy, dx) + Math.PI / 2 + Math.PI * 2) / (Math.PI * 2 / n)) % n);
    });
    const up = (e: PointerEvent): void => {
      const d = this.drag; if (!d || e.pointerId !== d.id) return; this.drag = null;
      if (!d.moved) return; // a tap: the wheel stays open for a second tap
      const k = this.hot; this.close(); if (k >= 0 && e.type === 'pointerup' && !this.list[k].locked) host.pick(k);
    };
    b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
    // open after a tap: a touch anywhere but a weapon puts it away (and still does what it would have done)
    document.addEventListener('pointerdown', (e) => { const el = e.target as Element | null; if (this.open && !(el && el.closest && el.closest('#wheel button,#wBtn'))) this.close(); }, true);
  }
  get open(): boolean { return this.root.classList.contains('open'); }
  close(): void { this.root.classList.remove('open'); this.drag = null; }
  /** keeps the button showing the weapon in hand (call a few times a second, and when the language changes) */
  refresh(force = false): void {
    const list = this.host.items(), cur = this.host.current(), sig = cur + '|' + list.map((w) => w.name + (w.locked ? '-' : '+')).join('|');
    if (sig === this.sig && !force) return; this.sig = sig; this.list = list;
    const w = list[cur]; if (w) { icon(this.pic, w); this.label.textContent = w.name; }
    if (this.open) this.build();
  }
  private show(): void { this.list = this.host.items(); this.build(); this.root.classList.add('open'); this.setHot(-1); }
  private build(): void {
    const n = this.list.length, cur = this.host.current(), R = Math.min(132, Math.min(innerWidth, innerHeight) / 2 - 36);
    for (const b of this.btns) b.remove(); this.btns = [];
    this.list.forEach((w, k) => {
      const b = document.createElement('button'), c = document.createElement('canvas'), a = k / n * Math.PI * 2 - Math.PI / 2; b.type = 'button'; b.dataset.k = String(k);
      icon(c, w); if (w.parts && w.parts.length) b.append(c); else b.textContent = w.name.slice(0, 4);
      b.className = (k === cur ? 'on' : '') + (w.locked ? ' locked' : ''); b.setAttribute('aria-label', w.name);
      b.style.left = `${Math.cos(a) * R}px`; b.style.top = `${Math.sin(a) * R}px`;
      b.addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); this.close(); this.host.pick(k); });
      this.ring.append(b); this.btns.push(b);
    });
  }
  private setHot(k: number): void {
    this.hot = k; this.btns.forEach((b, q) => b.classList.toggle('hot', q === k));
    const w = this.list[k >= 0 ? k : this.host.current()]; this.mid.textContent = '';
    if (!w) return;
    this.mid.append(w.name); if (w.locked) { const s = document.createElement('small'); s.textContent = this.host.lockedNote(); this.mid.append(s); }
  }
}
