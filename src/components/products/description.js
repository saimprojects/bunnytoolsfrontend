import { parseDocument } from 'htmlparser2';
import { createElement } from 'react';

const formatting = new Set([
  'p', 'br', 'hr', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'blockquote',
  'b', 'strong', 'i', 'em', 'u', 's', 'del', 'ins', 'sub', 'sup', 'code', 'pre', 'div', 'span',
]);
const skip = new Set(['script', 'style', 'iframe', 'object', 'svg', 'math', 'template', 'form']);

function link(href, children, key) {
  try {
    const url = new URL(href);
    if (['http:', 'https:'].includes(url.protocol) && !url.username && !url.password) {
      return createElement('a', { key, href: url.href, target: '_blank', rel: 'noopener noreferrer' }, children);
    }
  } catch {
    // Incomplete links in supplier text should remain readable.
  }
  return children;
}

function linkText(text) {
  return text.split(/(https?:\/\/[^\s<>"']*[^\s<>"'.,;:!?)}\]])/gi)
    .map((part, i) => i % 2 ? link(part, part, i) : part);
}

// Rebuild a small set of elements from the supplier's text. Never pass through
// HTML attributes, remote embeds, inline styles or event handlers.
export function renderDescription(source, Emoji, animate) {
  const doc = parseDocument(source.replace(/\r\n?/g, '\n'));
  const hasBlocks = doc.children.some(node => /^(p|div|h[1-6]|ul|ol|blockquote|pre)$/.test(node.name));

  function render(nodes, depth = 0, autolink = true) {
    if (depth > 32) return null;
    return nodes.map((node, key) => {
      if (node.type === 'text') {
        // Some older listings escaped ampersands twice. Only decode text nodes.
        const text = node.data.replaceAll('&amp;', '&');
        return autolink ? linkText(text) : text;
      }
      const { name, attribs } = node;
      if (node.type !== 'tag' || skip.has(name)) return null;
      if (name === 'tg-emoji' || name === 'img') {
        const id = name === 'tg-emoji' ? attribs['emoji-id'] : attribs.src?.match(/^tg:\/\/emoji\?id=(\d+)$/)?.[1];
        const fallback = name === 'img' ? attribs.alt : node.children.find(child => child.type === 'text')?.data;
        if (!/^[1-9]\d{0,19}$/.test(id)) return fallback || null;
        return createElement(Emoji, { key: key + '-' + id, id, fallback, animate });
      }
      if (name === 'br' || name === 'hr') return createElement(name, { key });
      const children = render(node.children, depth + 1, autolink && !['a', 'code', 'pre'].includes(name));
      if (name === 'a') return link(attribs.href, children, key);
      if (name === 'h1' || name === 'h2') return createElement('h3', { key }, children);
      return formatting.has(name) ? createElement(name, { key }, children) : children;
    });
  }

  return createElement('div', {
    className: hasBlocks ? 'product-copy' : 'product-copy product-copy--lines',
  }, render(doc.children));
}
