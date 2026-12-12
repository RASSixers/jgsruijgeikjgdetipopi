// scripts/generate-articles.mjs
//
// Pulls every article out of Firestore (public REST read) and writes a real,
// static HTML file for each one at:   article/<slug>/index.html
//
// Why: GitHub Pages can't serve /article/<slug> as a real page on its own, and
// the old 404.html routing trick returns an HTTP 404 status, which search
// engines respect over the page content -- so those pages never get indexed.
// A real file on disk returns a real 200, with the title/description/OG tags
// and article content already in the HTML (no JS execution required to see
// them). We still load the same site JS at the bottom so the page hydrates
// with the freshest Firestore data for real visitors (e.g. if you edit an
// article after this script last ran).
//
// Run with: node scripts/generate-articles.mjs
// Requires Node 18+ (built-in fetch).

import { mkdir, writeFile, readdir, rm } from 'node:fs/promises';
import path from 'node:path';

const PROJECT_ID = 'pickem-1e12b';
const API_KEY = 'AIzaSyBzMlBV5gbZZlg_eTwNWrRDrhx-_ATIPS0'; // public web API key, safe to embed
const COLLECTION = 'editorial_articles';
const SITE_URL = 'https://sixershoops.com';
const OUT_ROOT = path.resolve('article');

const CATEGORY_COLORS = { 'Player Grades': '#1e7d46', 'Analysis': '#006BB6', 'Opinion': '#b06b00', 'Preview': '#ED174C', 'Recap': '#475569', 'News': '#0077cc' };
const GRADE_COLORS = { 'A+': '#1a6b3c', 'A': '#1e7d46', 'A-': '#2d8f56', 'B+': '#006BB6', 'B': '#0077cc', 'B-': '#2a85d0', 'C+': '#b06b00', 'C': '#c27800', 'D+': '#b83232', 'D': '#a02828', 'F': '#7a1a1a', 'INC': '#6b21a8' };

function escapeHtml(str) {
  return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// --- Firestore REST -> plain JS object -----------------------------------

function fromFirestoreValue(v) {
  if (v == null) return null;
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return parseInt(v.integerValue, 10);
  if ('doubleValue' in v) return v.doubleValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('nullValue' in v) return null;
  if ('timestampValue' in v) return v.timestampValue; // ISO string
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(fromFirestoreValue);
  if ('mapValue' in v) return fromFirestoreFields(v.mapValue.fields || {});
  return null;
}

function fromFirestoreFields(fields) {
  const out = {};
  for (const [k, v] of Object.entries(fields || {})) out[k] = fromFirestoreValue(v);
  return out;
}

async function fetchAllArticles() {
  const articles = [];
  let pageToken = null;
  do {
    const url = new URL(`https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/${COLLECTION}`);
    url.searchParams.set('key', API_KEY);
    url.searchParams.set('pageSize', '300');
    if (pageToken) url.searchParams.set('pageToken', pageToken);

    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Firestore fetch failed: ${res.status} ${res.statusText} -- ${await res.text()}`);
    }
    const data = await res.json();
    for (const doc of data.documents || []) {
      articles.push(fromFirestoreFields(doc.fields));
    }
    pageToken = data.nextPageToken || null;
  } while (pageToken);
  return articles.filter(a => a.slug);
}

// --- Rendering (mirrors article.html's renderArticle) ---------------------

function tweetEmbedHtml(url) {
  const safeUrl = escapeHtml(url);
  return (
    '<div class="tweet-embed-wrap">' +
      '<blockquote class="twitter-tweet"><a href="' + safeUrl + '"></a></blockquote>' +
      '<noscript><div class="tweet-fallback-card">View this post on <a href="' + safeUrl + '" target="_blank" rel="noopener noreferrer">X / Twitter</a>.</div></noscript>' +
    '</div>'
  );
}

function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d)) return '';
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

function adUnitHtml(slot, extraAttrs, extraClass, insStyle) {
  // Static HTML must include both the <ins> and an immediate push — no JS hydration required for ads.
  const attrs = extraAttrs || 'data-ad-format="auto" data-full-width-responsive="true"';
  const cls = extraClass ? ' ad-slot-incontent ' + extraClass : ' ad-slot-incontent';
  const style = insStyle || 'display:block';
  return (
    '<div class="' + cls.trim() + '">' +
      '<span class="ad-slot-label">Advertisement</span>' +
      '<ins class="adsbygoogle" style="' + style + '" data-ad-client="ca-pub-8046070602394287" data-ad-slot="' + slot + '" ' + attrs + '></ins>' +
      '<script>(adsbygoogle = window.adsbygoogle || []).push({});</script>' +
    '</div>'
  );
}

function gradeCardHtml(g, muted) {
  const gColor = GRADE_COLORS[g.grade] || '#006bb6';
  let html = '<article class="grade-card' + (muted ? ' grade-muted' : '') + '">';
  html += '<div class="grade-pill" style="background:' + gColor + ';">' + escapeHtml(g.grade) + '</div>';
  html += '<div class="grade-card-body">';
  html += '<h3 class="grade-card-name">' + escapeHtml(g.name || g.player || 'Player') + '</h3>';
  if (g.stats) html += '<p class="grade-card-stats">' + escapeHtml(g.stats) + '</p>';
  if (g.analysis) html += '<p class="grade-card-analysis">' + escapeHtml(g.analysis) + '</p>';
  if (g.tweetUrl) html += '<div class="grade-card-tweet">' + tweetEmbedHtml(g.tweetUrl) + '</div>';
  html += '</div></article>';
  return html;
}

function renderArticleBody(a) {
  const color = CATEGORY_COLORS[a.category] || '#006bb6';
  const date = formatDate(a.createdAt);
  const author = a.author || 'Sixers Hoops Staff';

  let html = '<a href="/" class="article-back"><span aria-hidden="true">←</span> Sixers Hoops</a>';
  html += '<header class="article-header">';
  html += '<span class="article-tag" style="--tag-color:' + color + '">' + escapeHtml(a.category || 'News') + '</span>';
  html += '<h1 class="article-title">' + escapeHtml(a.title) + '</h1>';
  html += '<div class="article-meta"><span class="meta-author">' + escapeHtml(author) + '</span><span class="meta-sep" aria-hidden="true"></span><time>' + escapeHtml(date) + '</time></div>';
  if (a.excerpt) html += '<p class="article-excerpt">' + escapeHtml(a.excerpt) + '</p>';
  html += '</header>';

  // NO top ad — user requested remove

  if (a.imageUrl) {
    html += '<figure class="article-hero"><img src="' + escapeHtml(a.imageUrl) + '" alt="' + escapeHtml(a.title) + '" loading="eager"></figure>';
    if (a.imageCredit) html += '<p class="article-photo-credit">' + escapeHtml(a.imageCredit) + '</p>';
  }

  if (a.intro) html += '<div class="article-body"><p>' + escapeHtml(a.intro) + '</p></div>';
  if (a.tweetUrl) html += tweetEmbedHtml(a.tweetUrl);

  const allGrades = (a.grades || []).filter(g => g && (g.name || g.player) && g.grade);
  const graded = allGrades.filter(g => String(g.grade).toUpperCase() !== 'DNP');
  const dnps = allGrades.filter(g => String(g.grade).toUpperCase() === 'DNP');

  // Split starters / bench when group is present; else first 5 = starters
  let starters = [];
  let bench = [];
  const hasGroup = graded.some(g => {
    const grp = String(g.group || '').toLowerCase();
    return grp === 'starter' || grp === 'bench';
  });
  if (hasGroup) {
    for (const g of graded) {
      const grp = String(g.group || '').toLowerCase();
      if (grp === 'starter') starters.push(g);
      else bench.push(g);
    }
  } else if (graded.length) {
    starters = graded.slice(0, 5);
    bench = graded.slice(5);
  }

  let midAdInserted = false;

  if (starters.length || bench.length || dnps.length) {
    html += '<section class="grades-section">';
    html += '<h2 class="grades-heading">Player Grades</h2>';

    if (starters.length) {
      html += '<h3 class="grades-subhead">Starters</h3>';
      for (const g of starters) html += gradeCardHtml(g, false);
    }

    // Mid ad BETWEEN starters and bench
    if (starters.length && bench.length) {
      html += adUnitHtml(
        '4424456898',
        'data-ad-layout="in-article" data-ad-format="fluid"',
        'ad-mid',
        'display:block;text-align:center;'
      );
      midAdInserted = true;
    }

    if (bench.length) {
      html += '<h3 class="grades-subhead">Bench</h3>';
      for (const g of bench) html += gradeCardHtml(g, false);
    }

    if (dnps.length) {
      html += '<h3 class="grades-subhead">Did not play</h3>';
      for (const g of dnps) html += gradeCardHtml(g, true);
    }

    html += '</section>';
  }

  // Non-grades articles (or single-group grades) still get a mid unit after body
  if (!midAdInserted) {
    html += adUnitHtml(
      '4424456898',
      'data-ad-layout="in-article" data-ad-format="fluid"',
      'ad-mid',
      'display:block;text-align:center;'
    );
  }

  if (a.closing) {
    html += '<aside class="bottom-line"><span class="bottom-line-label">Bottom line</span><p>' + escapeHtml(a.closing) + '</p></aside>';
  }

  // Bottom multiplex
  html += adUnitHtml(
    '2938491544',
    'data-ad-format="autorelaxed"',
    'ad-bottom',
    'display:block;min-height:280px;width:100%'
  );

  return html;
}

function renderPage(a) {
  const desc = escapeHtml(a.excerpt || (a.intro ? a.intro.slice(0, 155) : 'Sixers Hoops \u2014 Philadelphia 76ers news and analysis.'));
  const title = escapeHtml(a.title) + ' \u2014 Sixers Hoops';
  const canonical = SITE_URL + '/article/' + encodeURIComponent(a.slug);
  const needsTwitterWidget = !!(a.tweetUrl || (a.grades || []).some(g => g.tweetUrl));
  const ogImage = a.imageUrl ? String(a.imageUrl) : '';

  return `<!doctype html>
<html lang="en">
<head>
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8046070602394287"
     crossorigin="anonymous"></script>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${title}</title>
<meta name="description" content="${desc}" />
<meta property="og:site_name" content="SixersHoops" />
<meta property="og:title" content="${title}" />
<meta property="og:description" content="${desc}" />
<meta property="og:url" content="${canonical}" />
<meta property="og:type" content="article" />
${ogImage ? `<meta property="og:image" content="${escapeHtml(ogImage)}" />` : ''}
<meta name="twitter:card" content="${ogImage ? 'summary_large_image' : 'summary'}" />
<meta name="twitter:title" content="${title}" />
<meta name="twitter:description" content="${desc}" />
${ogImage ? `<meta name="twitter:image" content="${escapeHtml(ogImage)}" />` : ''}
<link rel="canonical" href="${canonical}" />
<link rel="icon" href="/favicon.ico" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Lexend:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
<link rel="stylesheet" href="/navbar-styles.css" />
<style>
  :root {
    --navy: #001a57;
    --sixers-blue: #006bb6;
    --sixers-red: #ed174c;
    --bg: #fafbfc;
    --surface: #ffffff;
    --ink: #111827;
    --ink-soft: #374151;
    --mid: #6b7280;
    --border: #e5e7eb;
    --border-strong: #d1d5db;
  }
  *, *::before, *::after { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body {
    background: var(--bg);
    color: var(--ink);
    font-family: "Lexend", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    min-height: 100vh;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    margin-top: 64px;
    font-size: 16px;
    line-height: 1.5;
  }
  a { color: inherit; }

  /* Shell with side rails */
  .article-page { max-width: 1280px; margin: 0 auto; padding: 0 1rem 3rem; }
  .article-shell {
    display: grid;
    grid-template-columns: 1fr;
    gap: 1rem;
    align-items: start;
  }
  @media (min-width: 1100px) {
    .article-shell {
      grid-template-columns: 160px minmax(0, 1fr) 160px;
      gap: 1.5rem;
      padding: 0 0.25rem;
    }
  }
  .article-rail { display: none; }
  @media (min-width: 1100px) {
    .article-rail {
      display: flex;
      flex-direction: column;
      align-items: center;
      position: sticky;
      top: 80px;
      min-height: 600px;
      padding-top: 0.5rem;
    }
    .article-rail .ad-slot {
      width: 160px;
      max-width: 160px;
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    .article-rail .ad-slot-label {
      font-size: 0.55rem;
      font-weight: 600;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: var(--mid);
      margin-bottom: 0.35rem;
    }
    .article-rail .ad-slot ins {
      display: block;
      width: 160px !important;
      height: 600px !important;
      min-height: 600px;
    }
  }

  .article-wrap {
    max-width: 680px;
    margin: 0 auto;
    padding: 2rem 0 3.5rem;
    width: 100%;
  }
  @media (max-width: 640px) {
    .article-wrap { padding: 1.25rem 0.15rem 2.75rem; }
  }

  .article-back {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.8125rem;
    font-weight: 600;
    color: var(--sixers-blue);
    text-decoration: none;
    margin-bottom: 1.75rem;
  }
  .article-back:hover { opacity: 0.8; }

  /* Editorial header — left aligned, not centered */
  .article-header {
    text-align: left;
    margin: 0 0 1.75rem;
    padding-bottom: 1.5rem;
    border-bottom: 1px solid var(--border);
  }
  .article-tag {
    display: inline-block;
    font-size: 0.6875rem;
    font-weight: 700;
    letter-spacing: 0.07em;
    text-transform: uppercase;
    color: var(--tag-color, var(--sixers-blue));
    margin: 0 0 0.85rem;
  }
  .article-title {
    font-size: clamp(1.65rem, 4vw, 2.35rem);
    font-weight: 800;
    letter-spacing: -0.03em;
    line-height: 1.18;
    margin: 0 0 0.85rem;
    color: var(--ink);
  }
  .article-meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.55rem;
    font-size: 0.875rem;
    color: var(--mid);
    font-weight: 500;
  }
  .meta-sep {
    width: 3px;
    height: 3px;
    border-radius: 50%;
    background: var(--border-strong);
    display: inline-block;
  }
  .article-excerpt {
    font-size: 1.0625rem;
    line-height: 1.65;
    color: var(--ink-soft);
    margin: 1.15rem 0 0;
    font-weight: 400;
  }

  .article-hero {
    margin: 0 0 0.35rem;
    border-radius: 8px;
    overflow: hidden;
    border: 1px solid var(--border);
    background: #f3f4f6;
  }
  .article-hero img {
    display: block;
    width: 100%;
    max-height: 420px;
    object-fit: cover;
  }
  .article-photo-credit {
    font-size: 0.75rem;
    color: var(--mid);
    margin: 0 0 1.75rem;
    text-align: left;
  }

  .article-body p {
    font-size: 1.0625rem;
    line-height: 1.8;
    color: var(--ink-soft);
    margin: 0 0 1.25rem;
    white-space: pre-wrap;
  }

  .tweet-embed-wrap {
    margin: 1.5rem 0;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 0.85rem 1rem 0.4rem;
    overflow: hidden;
  }
  .tweet-embed-wrap .twitter-tweet { margin: 0 auto !important; }
  .tweet-fallback-card { font-size: 0.85rem; color: var(--mid); }
  .tweet-fallback-card a { color: var(--sixers-blue); font-weight: 600; text-decoration: none; }

  /* Grades */
  .grades-section { margin: 2.25rem 0 1.5rem; }
  .grades-heading {
    font-size: 1.125rem;
    font-weight: 800;
    letter-spacing: -0.02em;
    margin: 0 0 1.25rem;
    color: var(--ink);
  }
  .grades-subhead {
    font-size: 0.6875rem;
    font-weight: 700;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--mid);
    margin: 1.75rem 0 0.75rem;
    padding-bottom: 0.45rem;
    border-bottom: 1px solid var(--border);
  }
  .grades-subhead:first-of-type { margin-top: 0.25rem; }

  .grade-card {
    display: flex;
    gap: 0.95rem;
    align-items: flex-start;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 1rem 1.05rem;
    margin-bottom: 0.65rem;
  }
  .grade-card.grade-muted { background: #f9fafb; opacity: 0.92; }
  .grade-pill {
    flex-shrink: 0;
    min-width: 46px;
    height: 46px;
    padding: 0 0.3rem;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 800;
    font-size: 0.95rem;
    color: #fff !important;
    letter-spacing: -0.02em;
  }
  .grade-card-body { flex: 1; min-width: 0; }
  .grade-card-name {
    font-size: 1rem;
    font-weight: 700;
    margin: 0 0 0.2rem;
    letter-spacing: -0.015em;
    color: var(--ink);
  }
  .grade-card-stats {
    font-size: 0.8125rem;
    font-weight: 500;
    color: var(--mid);
    margin: 0 0 0.45rem;
    line-height: 1.45;
  }
  .grade-card-analysis {
    font-size: 0.9375rem;
    font-weight: 400;
    line-height: 1.65;
    color: var(--ink-soft);
    margin: 0;
    white-space: pre-wrap;
  }
  .grade-card-tweet { margin-top: 0.75rem; }

  .bottom-line {
    margin: 2rem 0 0;
    padding: 1.1rem 1.15rem;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 10px;
  }
  .bottom-line-label {
    display: block;
    font-size: 0.6875rem;
    font-weight: 700;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--sixers-blue);
    margin-bottom: 0.4rem;
  }
  .bottom-line p {
    margin: 0;
    font-size: 1.02rem;
    line-height: 1.7;
    color: var(--ink-soft);
    white-space: pre-wrap;
  }

  /* In-content ads */
  .ad-slot-incontent {
    display: flex;
    flex-direction: column;
    align-items: center;
    margin: 1.75rem 0;
    padding: 0.75rem 0;
    min-height: 280px;
    border-top: 1px solid var(--border);
    border-bottom: 1px solid var(--border);
    background: #f8f9fb;
  }
  .ad-slot-incontent .ad-slot-label {
    font-size: 0.55rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--mid);
    margin-bottom: 0.4rem;
  }
  .ad-slot-incontent ins {
    display: block;
    width: 100%;
    max-width: 680px;
    min-height: 250px;
  }
  .ad-slot-incontent.ad-bottom { min-height: 320px; width: 100%; }
  .ad-slot-incontent.ad-bottom ins { min-height: 280px; width: 100%; }

  @media (max-width: 640px) {
    .grade-card { padding: 0.9rem; gap: 0.75rem; }
    .grade-pill { min-width: 42px; height: 42px; font-size: 0.9rem; }
    .article-title { font-size: 1.5rem; }
  }
</style>
</head>
<body>
<main class="article-page">
  <div class="article-shell">
    <!-- Left vertical (desktop) — same pattern as homepage rails -->
    <aside class="article-rail article-rail-left" aria-label="Advertisement">
      <div class="ad-slot ad-slot-article-leftvert">
        <span class="ad-slot-label">Advertisement</span>
        <ins class="adsbygoogle"
             style="display:block;width:160px;height:600px"
             data-ad-client="ca-pub-8046070602394287"
             data-ad-slot="5093881597"
             data-ad-format="vertical"
             data-full-width-responsive="false"></ins>
        <script>(adsbygoogle = window.adsbygoogle || []).push({});</script>
      </div>
    </aside>

    <div class="article-wrap" id="article-root">
${renderArticleBody(a)}
    </div>

    <!-- Right vertical (desktop) -->
    <aside class="article-rail article-rail-right" aria-label="Advertisement">
      <div class="ad-slot ad-slot-article-rightvert">
        <span class="ad-slot-label">Advertisement</span>
        <ins class="adsbygoogle"
             style="display:block;width:160px;height:600px"
             data-ad-client="ca-pub-8046070602394287"
             data-ad-slot="1513408431"
             data-ad-format="vertical"
             data-full-width-responsive="false"></ins>
        <script>(adsbygoogle = window.adsbygoogle || []).push({});</script>
      </div>
    </aside>
  </div>
</main>
<script src="/nav.js"></script>
<script>
(function () {
  function pushPending() {
    try {
      var slots = document.querySelectorAll('ins.adsbygoogle:not([data-adsbygoogle-status])');
      if (!slots.length) return;
      window.adsbygoogle = window.adsbygoogle || [];
      slots.forEach(function () { window.adsbygoogle.push({}); });
    } catch (e) {}
  }
  pushPending();
  setTimeout(pushPending, 400);
  setTimeout(pushPending, 1200);
  setTimeout(pushPending, 2500);
  setTimeout(pushPending, 5000);
})();
</script>
${needsTwitterWidget ? '<script async src="https://platform.twitter.com/widgets.js" charset="utf-8"></script>' : ''}
</body>
</html>
`;
}

function renderSitemap(articles) {
  const staticPages = [
    ['/', 'hourly', '1.0'],
    ['/about', 'monthly', '0.8'],
    ['/contact', 'monthly', '0.8'],
    ['/terms-of-service', 'yearly', '0.5'],
    ['/privacy-policy', 'yearly', '0.5'],
    ['/cookie-policy', 'yearly', '0.5'],
    ['/disclaimer', 'yearly', '0.5'],
    ['/pickem', 'daily', '0.9'],
    ['/roster', 'weekly', '0.85'],
    ['/schedule', 'daily', '0.85'],
    ['/salary', 'weekly', '0.85'],
    ['/sixers-depth-chart', 'weekly', '0.8'],
    ['/future-draft-picks', 'weekly', '0.8'],
    ['/nba-trade-machine', 'weekly', '0.85'],
    ['/standings', 'daily', '0.75'],
    ['/stats', 'weekly', '0.75'],
    ['/lottery-simulator', 'monthly', '0.65'],
    ['/mock-draft-simulator', 'monthly', '0.65'],
    ['/community', 'daily', '0.7'],
  ];
  const urls = [
    ...staticPages.map(([path, freq, pri]) =>
      `  <url><loc>${SITE_URL}${path}</loc><changefreq>${freq}</changefreq><priority>${pri}</priority></url>`
    ),
    ...articles.map(a => {
      const lastmod = a.createdAt ? new Date(a.createdAt).toISOString().slice(0, 10) : '';
      return `  <url><loc>${SITE_URL}/article/${encodeURIComponent(a.slug)}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}<changefreq>weekly</changefreq><priority>0.8</priority></url>`;
    })
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

// --- Main -------------------------------------------------------------------

async function main() {
  console.log('Fetching articles from Firestore...');
  const articles = await fetchAllArticles();
  console.log(`Found ${articles.length} article(s).`);

  // Clean out old generated article folders so removed/renamed slugs don't
  // leave stale static pages behind, then regenerate from scratch.
  await rm(OUT_ROOT, { recursive: true, force: true });
  await mkdir(OUT_ROOT, { recursive: true });

  for (const a of articles) {
    const dir = path.join(OUT_ROOT, a.slug);
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, 'index.html'), renderPage(a), 'utf8');
    console.log(`  wrote article/${a.slug}/index.html`);
  }

  await writeFile(path.resolve('sitemap.xml'), renderSitemap(articles), 'utf8');
  console.log('wrote sitemap.xml');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
