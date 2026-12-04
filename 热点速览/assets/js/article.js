/** article.js —— 详情页：读取文章正文与相关推荐 */
(function () {
  'use strict';
  const S = window.Site;
  const esc = S.escapeHtml;

  function getParam(name) {
    return new URLSearchParams(window.location.search).get(name);
  }

  function renderRelated(articles, current) {
    let list = articles.filter(function (x) {
      return x.id !== current.id && x.category === current.category;
    });
    if (!list.length) {
      list = articles.filter(function (x) { return x.id !== current.id; });
    }
    list = list.slice(0, 4);
    const el = document.getElementById('related');
    if (!list.length) {
      el.innerHTML = '<p class="empty">暂无相关推荐</p>';
      return;
    }
    el.innerHTML = list.map(function (x) {
      return '<a class="related-item" href="article.html?id=' + encodeURIComponent(x.id) + '">' +
        '<span>' + esc(x.title) + '</span><time>' + S.formatTime(x.date) + '</time></a>';
    }).join('');
  }

  async function init() {
    try {
      const data = await S.loadData();
      S.initHeader(data);
      const articles = data.articles;
      const id = getParam('id');
      const a = articles.find(function (x) { return x.id === id; }) || articles[0];

      if (!a) {
        document.getElementById('articleBody').innerHTML = '<p class="empty">暂无内容</p>';
        return;
      }

      document.title = a.title + ' - ' + data.site.name;
      document.getElementById('crumbCat').textContent = a.category;
      document.getElementById('articleTitle').textContent = a.title;
      document.getElementById('articleMeta').innerHTML =
        '<span class="badge ' + S.categoryClass(a.category) + '">' + esc(a.category) + '</span>' +
        '<span>' + esc(a.source) + '</span>' +
        '<span class="sep">|</span>' +
        '<time>' + S.formatDate(a.date) + '</time>' +
        '<span class="heat-tag ' + S.heatClass(a.heat) + '">' + esc(a.heat) + '</span>';

      document.getElementById('articleBody').innerHTML = window.Markdown.render(a.content);
      renderRelated(articles, a);
    } catch (e) {
      console.error(e);
      document.getElementById('articleBody').innerHTML =
        '<p class="error">内容加载失败，请通过本地服务器访问。</p>';
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
