// Hand-drawn style line icons (24x24). All original, all inline SVG paths.
const P = {
  back: '<path d="M14.5 5.5 8 12l6.5 6.5"/>',
  close: '<path d="M6.5 6.5 17.5 17.5M17.5 6.5 6.5 17.5"/>',
  check: '<path d="M5 12.5 10 17.5 19.5 7"/>',
  plus: '<path d="M12 5.5v13M5.5 12h13"/>',
  dice: '<rect x="4.5" y="4.5" width="15" height="15" rx="4"/><circle cx="9" cy="9" r="1.2" fill="currentColor"/><circle cx="15" cy="15" r="1.2" fill="currentColor"/><circle cx="15" cy="9" r="1.2" fill="currentColor"/><circle cx="9" cy="15" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>',
  face: '<circle cx="12" cy="12" r="8"/><circle cx="9" cy="10.5" r="1" fill="currentColor"/><circle cx="15" cy="10.5" r="1" fill="currentColor"/><path d="M9 14.5c1.6 1.6 4.4 1.6 6 0"/>',
  body: '<circle cx="12" cy="6.5" r="3"/><path d="M6.5 20c0-5 2-8 5.5-8s5.5 3 5.5 8"/>',
  voice: '<path d="M5 10v4M9 7v10M13 4.5v15M17 8v8M20.5 10.5v3"/>',
  heart: '<path d="M12 19.5C5 15 3.5 11 5.5 8c1.8-2.6 5-2 6.5.5C13.5 6 16.7 5.4 18.5 8c2 3 .5 7-6.5 11.5Z"/>',
  card: '<rect x="3.5" y="6" width="17" height="12.5" rx="3"/><circle cx="9" cy="11.5" r="2"/><path d="M14 10.5h3.5M14 14h3.5M6.5 15.5c.8-1.2 4.2-1.2 5 0"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.5M12 18v2.5M3.5 12H6M18 12h2.5M6 6l1.8 1.8M16.2 16.2 18 18M18 6l-1.8 1.8M7.8 16.2 6 18"/>',
  share: '<path d="M12 15V4.5M8 8l4-3.5L16 8M5.5 12.5V17a2.5 2.5 0 0 0 2.5 2.5h8A2.5 2.5 0 0 0 18.5 17v-4.5"/>',
  download: '<path d="M12 4.5V15M8 11.5l4 3.5 4-3.5M5.5 19.5h13"/>',
  trash: '<path d="M5 7.5h14M9.5 7.5V5.5h5v2M7 7.5l.8 11a1.5 1.5 0 0 0 1.5 1.4h5.4a1.5 1.5 0 0 0 1.5-1.4l.8-11M10.3 11v5.5M13.7 11v5.5"/>',
  play: '<path d="M8 5.5v13l10.5-6.5Z" fill="currentColor"/>',
  pencil: '<path d="M5 19l1-4L16.5 4.5a1.8 1.8 0 0 1 2.6 0l.4.4a1.8 1.8 0 0 1 0 2.6L9 18Z"/><path d="M14.5 6.5 17.5 9.5"/>',
  smile: '<circle cx="12" cy="12" r="8"/><path d="M8.5 10.2c.5-.9 1.5-.9 2 0M13.5 10.2c.5-.9 1.5-.9 2 0M8.5 13.5c1.8 2.4 5.2 2.4 7 0"/>',
  zoom: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="M15 15l4.5 4.5M8.3 10.5h4.4M10.5 8.3v4.4"/>',
  reset: '<path d="M5.5 12a6.5 6.5 0 1 0 2-4.7"/><path d="M5 4.5V8h3.5"/>',
  copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2.5"/><path d="M5.5 15.5V7A2.5 2.5 0 0 1 8 4.5h7.5"/>',
  people: '<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19c0-3.5 2.2-5.5 5.5-5.5s5.5 2 5.5 5.5"/><circle cx="16.5" cy="9.5" r="2.3"/><path d="M16.5 14c2.6 0 4 1.6 4 4.5"/>',
  sound: '<path d="M4.5 10v4h3l4.5 3.5v-11L7.5 10Z"/><path d="M15.5 9.5c1.2 1.4 1.2 3.6 0 5M18 7.5c2.2 2.6 2.2 6.4 0 9"/>',
  mute: '<path d="M4.5 10v4h3l4.5 3.5v-11L7.5 10Z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
  save: '<path d="M5.5 4.5h10L19.5 8.5v9.5a1.5 1.5 0 0 1-1.5 1.5h-12A1.5 1.5 0 0 1 4.5 18V6A1.5 1.5 0 0 1 6 4.5Z"/><path d="M8 4.5v4.5h6.5V4.5M8 19.5v-6h8v6"/>',
  cake: '<path d="M5 19.5h14V13a1.5 1.5 0 0 0-1.5-1.5h-11A1.5 1.5 0 0 0 5 13ZM5 15.5c1.5 1.3 3 1.3 4.7 0 1.5 1.3 3 1.3 4.6 0 1.6 1.3 3.2 1.3 4.7 0M12 11.5V8"/><path d="M12 4.5c-1 1.3-1 2.2 0 3 1-.8 1-1.7 0-3Z" fill="currentColor"/>',
  bubble: '<path d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v6a2.5 2.5 0 0 1-2.5 2.5H12l-4.5 4v-4A2.5 2.5 0 0 1 5 12.5Z"/>',
  star: '<path d="M12 4l2.3 5 5.2.6-3.9 3.6 1.1 5.3-4.7-2.7-4.7 2.7 1.1-5.3L4.5 9.6 9.7 9Z"/>',
  info: '<circle cx="12" cy="12" r="8"/><path d="M12 11v5.5"/><circle cx="12" cy="8" r="1" fill="currentColor"/>',
  home: '<path d="M4.5 11.5 12 5l7.5 6.5M6.5 10v9h11v-9M10 19v-5h4v5"/>',
};

export function icon(name, size = 24) {
  const body = P[name] || P.info;
  return `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}
