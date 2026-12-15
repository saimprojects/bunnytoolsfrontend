import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { renderToStaticMarkup } from 'react-dom/server';
import { renderDescription } from '../src/components/products/description.js';
import { withLegacyEmoji } from '../src/components/products/legacyEmoji.js';
import annotations from '../src/components/products/legacyEmojiData.json' with { type: 'json' };

const render = source => renderToStaticMarkup(renderDescription(source, ({ id }) => '[' + id + ']', true));

test('renders supplier headings, lists, emphasis and decoded text', () => {
  const html = render('<h3>Details &amp; instructions</h3><ul><li><strong>AI</strong> &amp;amp; video</li></ul>');
  assert.match(html, /<h3>Details &amp; instructions<\/h3>/);
  assert.match(html, /<ul><li><strong>AI<\/strong> &amp; video<\/li><\/ul>/);
  assert.doesNotMatch(html, /&lt;h3|&amp;amp;/);
});

test('keeps the Telegram line breaks and the full custom emoji IDs in order', () => {
  const html = render('<tg-emoji emoji-id="6086954744268460848">⭐</tg-emoji> <b>Plan</b>\r\n\r\n' +
    '<tg-emoji emoji-id="5384321665423404495">⭐</tg-emoji> First\n' +
    '<img src="tg://emoji?id=5384321665423404495" alt="⭐"> Second');
  assert.ok(html.includes('product-copy--lines'));
  assert.ok(html.includes('[6086954744268460848] <b>Plan</b>\n\n[5384321665423404495] First\n[5384321665423404495] Second'));
});

test('keeps link labels, strips executable markup and rejects untrusted media URLs', () => {
  const html = render('<script>bad()</script><svg onload="bad()"></svg><img src="https://tracker.test">' +
    '<a href="jav&#x61;script:bad()">Read me</a><b style="display:none" onclick="bad()">Text</b>' +
    '<tg-emoji emoji-id="../file">✅</tg-emoji> https://example.com/help?a=1&amp;b=2.');
  assert.doesNotMatch(html, /bad|script|svg|tracker|onclick|style|\.\.\/file/i);
  assert.match(html, /Read me<b>Text<\/b>✅/);
  assert.match(html, /href="https:\/\/example\.com\/help\?a=1&amp;b=2" target="_blank" rel="noopener noreferrer"/);
  assert.ok(html.endsWith('</a>.</div>'));
});

test('edited legacy descriptions and fresh Telegram markup pass through unchanged', () => {
  for (const text of ['<p>Edited plan</p>', '<tg-emoji emoji-id="6086954744268460848">🔥</tg-emoji>']) {
    assert.equal(withLegacyEmoji(134, text), text);
  }
});

test('every saved emoji reference has local media and stickers contain no remote images', () => {
  const directory = new URL('../src/assets/telegram-emoji/', import.meta.url);
  const files = readdirSync(directory).filter(file => /\.(tgs|webm|webp)$/.test(file));
  const ids = new Set(files.map(file => file.split('.')[0]));
  for (const [, positions] of Object.values(annotations.products)) {
    for (const [, symbol] of positions) {
      if (symbol != null) assert.ok(ids.has(annotations.symbols[symbol][0]));
    }
  }
  for (const file of files.filter(file => file.endsWith('.tgs'))) {
    const sticker = JSON.parse(gunzipSync(readFileSync(new URL(file, directory))));
    assert.ok(sticker.fr > 0 && sticker.op > sticker.ip);
    assert.ok(!sticker.assets?.some(asset => asset.p || asset.u));
  }
});
