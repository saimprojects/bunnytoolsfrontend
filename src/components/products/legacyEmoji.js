import annotations from './legacyEmojiData.json' with { type: 'json' };

// The pre-sync API converted Telegram rows to HTML and stripped the emoji.
// This one-time index records only positions from matching lines of same-title
// products. Never apply offsets to edited copy or to the live Telegram feed.
export function withLegacyEmoji(id, description) {
  const entry = annotations.products[id];
  if (!Array.isArray(entry) || description.includes('<tg-emoji')) return description;

  const [fingerprint, positions] = entry;
  const source = description.trim().replace(/\r\n?/g, '\n');
  let hash = 0;
  for (let i = 0; i < source.length; i++) {
    hash = (Math.imul(hash, 31) + source.charCodeAt(i)) | 0;
  }
  if ((hash >>> 0).toString(36) !== fingerprint) return description;

  let output = '';
  let cursor = 0;
  for (const [offset, symbol, newLine] of positions) {
    output += source.slice(cursor, offset);
    if (newLine || symbol == null) output += '<br>';
    if (symbol != null) {
      const [emojiId, fallback] = annotations.symbols[symbol];
      output += `<tg-emoji emoji-id="${emojiId}">${fallback}</tg-emoji> `;
    }
    cursor = offset;
  }
  return output + source.slice(cursor);
}
