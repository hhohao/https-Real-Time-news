/**
 * markdown.js —— 零依赖轻量 Markdown 渲染器
 * 支持：标题(#~###)、段落、加粗、斜体、行内代码、链接、引用、列表、水平线
 */
(function (global) {
  'use strict';

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function inline(text) {
    let s = escapeHtml(text);
    s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (m, label, href) {
      if (/^https?:\/\//i.test(href)) {
        return '<a href="' + escapeHtml(href) + '" target="_blank" rel="noopener noreferrer">' + label + '</a>';
      }
      return label;
    });
    return s;
  }

  function render(md) {
    if (!md) return '';
    const lines = String(md).replace(/\r\n/g, '\n').split('\n');
    const out = [];
    let i = 0;
    let paragraph = [];

    function flush() {
      if (paragraph.length) {
        out.push('<p>' + inline(paragraph.join(' ')) + '</p>');
        paragraph = [];
      }
    }

    while (i < lines.length) {
      const t = lines[i].trim();

      if (t === '') { flush(); i++; continue; }

      if (/^---+$/.test(t)) { flush(); out.push('<hr>'); i++; continue; }

      const h = t.match(/^(#{1,3})\s+(.*)$/);
      if (h) {
        flush();
        const level = h[1].length;
        out.push('<h' + level + '>' + inline(h[2]) + '</h' + level + '>');
        i++; continue;
      }

      if (t.charAt(0) === '>') {
        flush();
        const quote = [];
        while (i < lines.length && lines[i].trim().charAt(0) === '>') {
          quote.push(lines[i].trim().replace(/^>\s?/, ''));
          i++;
        }
        out.push('<blockquote>' + inline(quote.join(' ')) + '</blockquote>');
        continue;
      }

      if (/^[-*+]\s+/.test(t)) {
        flush();
        const items = [];
        while (i < lines.length && /^[-*+]\s+/.test(lines[i].trim())) {
          items.push(lines[i].trim().replace(/^[-*+]\s+/, ''));
          i++;
        }
        out.push('<ul>' + items.map(function (x) { return '<li>' + inline(x) + '</li>'; }).join('') + '</ul>');
        continue;
      }

      if (/^\d+\.\s+/.test(t)) {
        flush();
        const items = [];
        while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
          items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
          i++;
        }
        out.push('<ol>' + items.map(function (x) { return '<li>' + inline(x) + '</li>'; }).join('') + '</ol>');
        continue;
      }

      paragraph.push(t);
      i++;
    }
    flush();
    return out.join('\n');
  }

  global.Markdown = { render: render, escapeHtml: escapeHtml };
})(window);
