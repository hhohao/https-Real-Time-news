/** app.js —— 首页：排行榜 + 分类筛选 + 新闻卡片 */
(function () {
  'use strict';
  const S = window.Site;
  const esc = S.escapeHtml;

  function renderRanking(articles) {
    const el = document.getElementById('ranking');
    const top = articles.slice(0, 5);
    el.innerHTML = top.map(function (a, i) {
      return '<a class="rank-item" href="article.html?id=' + encodeURIComponent(a.id) + '">' +
        '<span class="rank-num rank-num-' + (i + 1) + '">' + (i + 1) + '</span>' +
        '<span class="rank-title" title="' + esc(a.title) + '">' + esc(a.title) + '</span>' +
        '<span class="heat-tag ' + S.heatClass(a.heat) + '">' + esc(a.heat) + '</span>' +
        '</a>';
    }).join('');
  }

  function renderCards(articles, active) {
    const el = document.getElementById('cards');
    const list = (active === '全部' ? articles.slice() : articles.filter(function (a) {
      return a.category === active;
    })).sort(function (a, b) { return new Date(b.date) - new Date(a.date); });

    if (!list.length) {
      el.innerHTML = '<p class="empty">该分类暂无资讯</p>';
      return;
    }

    el.innerHTML = list.map(function (a) {
      return '<a class="news-card" href="article.html?id=' + encodeURIComponent(a.id) + '">' +
        '<div class="card-top">' +
          '<span class="badge ' + S.categoryClass(a.category) + '">' + esc(a.category) + '</span>' +
          '<span class="heat-tag ' + S.heatClass(a.heat) + '">' + esc(a.heat) + '</span>' +
        '</div>' +
        '<h3 class="card-title">' + esc(a.title) + '</h3>' +
        '<p class="card-summary">' + esc(a.summary) + '</p>' +
        '<div class="card-meta"><span>' + esc(a.source) + '</span><time>' + S.formatTime(a.date) + '</time></div>' +
        '</a>';
    }).join('');
  }

  function renderFilters(categories, articles, active, onChange) {
    const el = document.getElementById('filters');
    const cats = ['全部'].concat(categories || []);
    function draw() {
      el.innerHTML = cats.map(function (c) {
        const count = c === '全部'
          ? articles.length
          : articles.filter(function (a) { return a.category === c; }).length;
        return '<button class="filter-btn ' + (c === active ? 'active' : '') + '" data-cat="' + esc(c) + '">' +
          esc(c) + '<span class="count">' + count + '</span></button>';
      }).join('');
      el.querySelectorAll('.filter-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          active = btn.getAttribute('data-cat');
          draw();
          onChange(active);
        });
      });
    }
    draw();
  }

  async function init() {
    try {
      const data = await S.loadData();
      S.initHeader(data);
      document.title = data.site.name + ' - 全网热点聚合';
      renderRanking(data.articles);
      const active = '全部';
      renderFilters(data.categories, data.articles, active, function (cat) {
        renderCards(data.articles, cat);
      });
      renderCards(data.articles, active);
    } catch (e) {
      console.error(e);
      document.getElementById('ranking').innerHTML =
        '<p class="error">榜单加载失败，请通过本地服务器访问（勿直接双击打开 HTML）。</p>';
      document.getElementById('cards').innerHTML = '';
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
