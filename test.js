const test = require('node:test'); const assert = require('node:assert');
const m = require('./index.js');
test('strip removes codes', () => { assert.strictEqual(m.strip('&aGreen &lBold&r plain §cRed'), 'Green Bold plain Red'); });
test('hex forms', () => {
  assert.strictEqual(m.parse('&#ff8800Hi')[0].color, '#FF8800');
  assert.strictEqual(m.parse('§x§f§f§8§8§0§0Hi')[0].color, '#FF8800');
  assert.strictEqual(m.strip('&#ff8800Hi'), 'Hi');
});
test('colour resets styles, r resets all', () => {
  const s = m.parse('&lA&cB&rC');
  assert.strictEqual(s[0].bold, true); assert.strictEqual(s[1].bold, false); assert.strictEqual(s[1].color, '#FF5555'); assert.strictEqual(s[2].color, null);
});
test('html is escaped', () => { assert.strictEqual(m.toHtml('&a<b>'), '<span style="color:#55FF55">&lt;b&gt;</span>'); });
test('trailing prefix is kept as text', () => { assert.strictEqual(m.strip('50% &'), '50% &'); });
test('prefix option', () => { assert.strictEqual(m.strip('&aA §bB', { prefix: '§' }), '&aA B'); });
test('ansi', () => { assert.strictEqual(m.toAnsi('&aOK'), '\x1b[92mOK\x1b[0m'); });
test('gradient', () => {
  assert.strictEqual(m.gradient('ab', '#000000', '#ffffff'), '&#000000a&#FFFFFFb');
  assert.throws(() => m.gradient('x', 'red', '#fff'));
});
