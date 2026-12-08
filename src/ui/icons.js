import { s } from './dom.js';

// Authored 20px icons, 1.75 stroke, square caps to match the hard-edged UI.
const PATHS = {
  pass: ['M4 10.5l4 4 8-9'],
  fail: ['M5 5l10 10', 'M15 5L5 15'],
  arrow: ['M4 10h12', 'M11 5l5 5-5 5'],
  soundOn: ['M3 8h3l4-3.5v11L6 12H3z', 'M13.5 7.5a3.5 3.5 0 010 5', 'M15.5 5a7 7 0 010 10'],
  soundOff: ['M3 8h3l4-3.5v11L6 12H3z', 'M13 8l4 4', 'M17 8l-4 4'],
};

export function icon(name, size = 20) {
  return s('svg', {
    width: size, height: size, viewBox: '0 0 20 20', fill: 'none', stroke: 'currentColor',
    'stroke-width': '1.75', 'stroke-linecap': 'square', 'stroke-linejoin': 'miter', 'aria-hidden': 'true', focusable: 'false', class: 'icon',
  }, ...PATHS[name].map((d) => s('path', { d })));
}
