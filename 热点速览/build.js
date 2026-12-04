#!/usr/bin/env node
/**
 * build.js —— 热点新闻站构建脚本
 * 扫描 articles/*.md，解析 frontmatter 与正文，生成 data/hotlist.json 与 data/hotlist.js。
 * 用法：node build.js
 *
 * 说明：Markdown 文件是唯一数据源。新增/删除文章后重新运行本脚本即可刷新榜单。
 */
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const ARTICLES_DIR = path.join(ROOT, 'articles');
const DATA_DIR = path.join(ROOT, 'data');
const CATEGORIES = ['全网综合热点', '科技热点', '社会热点', '网络热点'];

function parseFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return null;
  const fm = {};
  for (const line of match[1].split(/\r?\n/)) {
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    let val = line.slice(idx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    fm[key] = val;
  }
  const body = raw.slice(match[0].length).trim();
  return { fm, body };
}

function toBeijingISO() {
  const d = new Date(Date.now() + 8 * 60 * 60 * 1000);
  return d.toISOString().replace('Z', '+08:00');
}

function main() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  const files = fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith('.md')).sort();
  const seen = new Set();
  const articles = [];

  for (const file of files) {
    const raw = fs.readFileSync(path.join(ARTICLES_DIR, file), 'utf8');
    const parsed = parseFrontmatter(raw);
    if (!parsed) {
      console.warn(`[跳过] ${file}: 未找到 frontmatter`);
      continue;
    }
    const { fm, body } = parsed;
    if (!fm.title || !fm.date) {
      console.warn(`[跳过] ${file}: 缺少 title 或 date`);
      continue;
    }
    const id = fm.id || path.basename(file, '.md');
    if (seen.has(id)) {
      console.warn(`[跳过] ${file}: 重复 id（${id}）`);
      continue;
    }
    seen.add(id);
    articles.push({
      id,
      title: fm.title,
      date: fm.date,
      source: fm.source || '',
      heat: fm.heat || '新',
      heatScore: Number(fm.heatScore) || 0,
      category: CATEGORIES.includes(fm.category) ? fm.category : '全网综合热点',
      summary: fm.summary || body.replace(/[#>*`\-]/g, '').slice(0, 80),
      file: `articles/${file}`,
      content: body,
    });
  }

  articles.sort((a, b) => b.heatScore - a.heatScore || new Date(b.date) - new Date(a.date));

  const payload = {
    site: {
      name: '热点速览',
      description: '全网热点聚合 · 轻量资讯站',
      updatedAt: toBeijingISO(),
      total: articles.length,
    },
    categories: CATEGORIES,
    articles,
  };

  const json = JSON.stringify(payload, null, 2);
  fs.writeFileSync(path.join(DATA_DIR, 'hotlist.json'), json, 'utf8');
  fs.writeFileSync(path.join(DATA_DIR, 'hotlist.js'), `window.HOTLIST = ${json};\n`, 'utf8');

  console.log(`[完成] 扫描 ${files.length} 篇，收录 ${articles.length} 篇，榜单已更新：${payload.site.updatedAt}`);
}

main();
