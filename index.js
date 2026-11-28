'use strict';
/*! minecraft-motd-colors, MIT. Maintained by VentroHosting (https://ventrohosting.com/tools/minecraft-farbcodes) */

const COLORS = {
  '0': ['black', '#000000', 30], '1': ['dark_blue', '#0000AA', 34], '2': ['dark_green', '#00AA00', 32], '3': ['dark_aqua', '#00AAAA', 36],
  '4': ['dark_red', '#AA0000', 31], '5': ['dark_purple', '#AA00AA', 35], '6': ['gold', '#FFAA00', 33], '7': ['gray', '#AAAAAA', 37],
  '8': ['dark_gray', '#555555', 90], '9': ['blue', '#5555FF', 94], a: ['green', '#55FF55', 92], b: ['aqua', '#55FFFF', 96],
  c: ['red', '#FF5555', 91], d: ['light_purple', '#FF55FF', 95], e: ['yellow', '#FFFF55', 93], f: ['white', '#FFFFFF', 97],
};
const STYLES = { l: 'bold', o: 'italic', n: 'underlined', m: 'strikethrough', k: 'obfuscated' };

function fresh() {
  return { color: null, bold: false, italic: false, underlined: false, strikethrough: false, obfuscated: false };
}

/**
 * Splits a string with colour codes into segments with their formatting.
 * Understands the section sign and "&" (option `prefix`), hex colours as &#RRGGBB and the Spigot form §x§R§R§G§G§B§B.
 * @param {string} text
 * @param {{prefix?: string}} [options] prefix: "§" or "&" (default: both)
 * @returns {Array<{text:string,color:string|null,bold:boolean,italic:boolean,underlined:boolean,strikethrough:boolean,obfuscated:boolean}>}
 */
function parse(text, options = {}) {
  const input = String(text == null ? '' : text);
  const prefixes = options.prefix ? [options.prefix] : ['§', '&'];
  const isP = (c) => prefixes.includes(c);
  const out = [];
  let state = fresh();
  let buf = '';
  const flush = () => { if (buf) { out.push({ text: buf, ...state }); buf = ''; } };
  for (let i = 0; i < input.length; i++) {
    const c = input[i];
    if (isP(c) && i + 1 < input.length) {
      const n = input[i + 1];
      if (n === '#' && /^[0-9a-fA-F]{6}$/.test(input.slice(i + 2, i + 8))) {
        flush(); state = { ...fresh(), color: '#' + input.slice(i + 2, i + 8).toUpperCase() }; i += 7; continue;
      }
      if ((n === 'x' || n === 'X') && /^([§&][0-9a-fA-F]){6}$/.test(input.slice(i + 2, i + 14))) {
        flush(); state = { ...fresh(), color: '#' + input.slice(i + 2, i + 14).replace(/[§&]/g, '').toUpperCase() }; i += 13; continue;
      }
      const k = n.toLowerCase();
      if (COLORS[k]) { flush(); state = { ...fresh(), color: COLORS[k][1] }; i++; continue; }
      if (STYLES[k]) { flush(); state = { ...state, [STYLES[k]]: true }; i++; continue; }
      if (k === 'r') { flush(); state = fresh(); i++; continue; }
    }
    buf += c;
  }
  flush();
  return out;
}

/** The text without any colour codes. */
function strip(text, options = {}) {
  return parse(text, options).map((s) => s.text).join('');
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** HTML with inline styles; the text is escaped. */
function toHtml(text, options = {}) {
  return parse(text, options).map((s) => {
    const css = [];
    if (s.color) css.push('color:' + s.color);
    if (s.bold) css.push('font-weight:bold');
    if (s.italic) css.push('font-style:italic');
    const deco = [s.underlined && 'underline', s.strikethrough && 'line-through'].filter(Boolean).join(' ');
    if (deco) css.push('text-decoration:' + deco);
    const t = esc(s.text).replace(/\n/g, '<br>');
    return css.length ? '<span style="' + css.join(';') + '">' + t + '</span>' : t;
  }).join('');
}

function nearest16(hex) {
  const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
  let best = 97, d = Infinity;
  for (const v of Object.values(COLORS)) {
    const cr = parseInt(v[1].slice(1, 3), 16), cg = parseInt(v[1].slice(3, 5), 16), cb = parseInt(v[1].slice(5, 7), 16);
    const dist = (r - cr) ** 2 + (g - cg) ** 2 + (b - cb) ** 2;
    if (dist < d) { d = dist; best = v[2]; }
  }
  return best;
}

/** Terminal text with ANSI escape codes (hex colours are mapped to the nearest of the 16 colours). */
function toAnsi(text, options = {}) {
  return parse(text, options).map((s) => {
    const codes = [];
    if (s.color) codes.push(nearest16(s.color));
    if (s.bold) codes.push(1);
    if (s.italic) codes.push(3);
    if (s.underlined) codes.push(4);
    if (s.strikethrough) codes.push(9);
    return codes.length ? '\x1b[' + codes.join(';') + 'm' + s.text + '\x1b[0m' : s.text;
  }).join('');
}

/**
 * Colour gradient from one hex colour to another, one colour per character, as &#RRGGBB codes (Minecraft 1.16+).
 * @param {string} text plain text
 * @param {string} from "#RRGGBB"
 * @param {string} to "#RRGGBB"
 * @param {{prefix?: string}} [options]
 */
function gradient(text, from, to, options = {}) {
  const p = options.prefix || '&';
  const ok = (h) => /^#[0-9a-fA-F]{6}$/.test(h);
  if (!ok(from) || !ok(to)) throw new TypeError('from and to must be #RRGGBB');
  const chars = Array.from(String(text));
  const a = [1, 3, 5].map((i) => parseInt(from.slice(i, i + 2), 16));
  const b = [1, 3, 5].map((i) => parseInt(to.slice(i, i + 2), 16));
  return chars.map((ch, i) => {
    const t = chars.length === 1 ? 0 : i / (chars.length - 1);
    const hex = a.map((v, k) => Math.round(v + (b[k] - v) * t).toString(16).padStart(2, '0')).join('').toUpperCase();
    return p + '#' + hex + ch;
  }).join('');
}

module.exports = { parse, strip, toHtml, toAnsi, gradient, COLORS };
