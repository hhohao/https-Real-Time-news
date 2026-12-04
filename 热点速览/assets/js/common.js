/** common.js —— 站点共享工具 */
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

  function pad(n) { return String(n).padStart(2, '0'); }

  function formatDate(iso) {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return escapeHtml(iso);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) +
      ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  function formatTime(iso) {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return escapeHtml(iso);
    return pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  function categoryClass(cat) {
    switch (cat) {
      case '全网综合热点': return 'cat-comprehensive';
      case '科技热点': return 'cat-tech';
      case '社会热点': return 'cat-society';
      case '网络热点': return 'cat-network';
      default: return 'cat-comprehensive';
    }
  }

  function heatClass(heat) {
    if (heat === '爆') return 'heat-bao';
    if (heat === '热') return 'heat-re';
    return 'heat-xin';
  }

  async function loadData() {
    try {
      const res = await fetch('data/hotlist.json', { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return await res.json();
    } catch (e) {
      // file:// 直接打开时 fetch 受限，回退到 script 标签加载的 hotlist.js
      if (global.HOTLIST) return global.HOTLIST;
      throw e;
    }
  }

  function initHeader(data) {
    if (!data.site) return;
    const nameEl = document.getElementById('siteName');
    if (nameEl && data.site.name) nameEl.textContent = data.site.name;
    const descEl = document.getElementById('siteDesc');
    if (descEl && data.site.description) descEl.textContent = data.site.description;
    const upEl = document.getElementById('updatedAt');
    if (upEl && data.site.updatedAt) upEl.textContent = formatDate(data.site.updatedAt);
  }

  global.Site = {
    escapeHtml: escapeHtml,
    formatDate: formatDate,
    formatTime: formatTime,
    categoryClass: categoryClass,
    heatClass: heatClass,
    loadData: loadData,
    initHeader: initHeader,
  };
})(window);
