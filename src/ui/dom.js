// Tiny element builder. Strings always become text nodes, so user input can never render as HTML.
export function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style') el.style.cssText = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(Infinity)) if (c != null && c !== false) el.append(c instanceof Node ? c : String(c));
  return el;
}

const SVG_NS = 'http://www.w3.org/2000/svg';
export function s(tag, attrs = {}, ...kids) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  el.append(...kids);
  return el;
}

/** Text with `backtick` spans rendered as <code>, still text-only. */
export const codeText = (text) => text.split('`').map((part, i) => (i % 2 ? h('code', null, part) : part));

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const pad = (n, w = 2) => String(n).padStart(w, '0');
