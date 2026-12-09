#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const REPO_ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const POSTS_DIR = path.join(REPO_ROOT, 'blog', 'posts');
const BLOG_DIR = path.join(REPO_ROOT, 'blog');
const SITE_URL = 'https://sanskar10100.dev';
const AUTHOR_NAME = 'Sanskar Agrawal';
const SITE_TITLE = "Sanskar Agrawal's Blog";
const SITE_DESC = 'Articles on Android, Kotlin, Jetpack Compose, and software engineering by Sanskar Agrawal.';

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function formatDate(isoDate) {
  const d = new Date(`${isoDate}T00:00:00Z`);
  return d.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function slugifyHeading(text) {
  return text
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

function parseFrontmatter(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { meta: {}, body: raw };
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    let val = line.slice(idx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      try {
        val = JSON.parse(val);
      } catch {
        val = val.slice(1, -1);
      }
    } else if (val.startsWith('[') && val.endsWith(']')) {
      try {
        val = JSON.parse(val);
      } catch {
        val = val
          .slice(1, -1)
          .split(',')
          .map((s) => s.trim().replace(/^["']|["']$/g, ''))
          .filter(Boolean);
      }
    }
    meta[key] = val;
  }
  return { meta, body: m[2].trim() };
}

function renderInline(text) {
  const codeTokens = [];
  let s = text.replace(/(``+)(.+?)\1|`([^`]+)`/g, (_, _f, dbl, sgl) => {
    const code = dbl ?? sgl;
    const token = `@@IC_${codeTokens.length}@@`;
    codeTokens.push(`<code>${escapeHtml(code)}</code>`);
    return token;
  });

  // Protect <mark>...</mark> before escaping HTML
  const markTokens = [];
  s = s.replace(/<mark>([\s\S]*?)<\/mark>/gi, (_, inner) => {
    const token = `@@MK_${markTokens.length}@@`;
    markTokens.push(inner);
    return token;
  });

  // Escape raw HTML except our tokens
  s = escapeHtml(s);

  // Restore <mark>
  markTokens.forEach((inner, i) => {
    s = s.replace(`@@MK_${i}@@`, () => `<mark>${escapeHtml(inner)}</mark>`);
  });

  // Linked images: [![alt](img)](href)
  s = s.replace(/\[!\[([^\]]*)\]\(([^)]+)\)\]\(([^)]+)\)/g, (_, alt, img, href) => {
    return `<a href="${href}" target="_blank" rel="noopener"><img src="${img}" alt="${alt}" loading="lazy" /></a>`;
  });

  // Standalone images: ![alt](src)
  s = s.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt, src) => {
    return `<img src="${src}" alt="${alt}" loading="lazy" />`;
  });

  // Links: [text](href)
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, href) => {
    const external = /^https?:\/\//i.test(href) && !href.startsWith(SITE_URL);
    const extra = external ? ' target="_blank" rel="noopener"' : '';
    return `<a href="${href}"${extra}>${label}</a>`;
  });

  // Bold, italic, strikethrough
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/\*([^*\n]+)\*/g, '<em>$1</em>');
  s = s.replace(/~~([^~]+)~~/g, '<del>$1</del>');

  // Restore inline code
  codeTokens.forEach((html, i) => {
    s = s.replace(`@@IC_${i}@@`, () => html);
  });

  return s;
}

function renderMarkdown(md) {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Blank line
    if (/^\s*$/.test(line)) {
      i++;
      continue;
    }

    // Fenced code block
    const fenceMatch = line.match(/^```([a-zA-Z0-9_+-]*)\s*$/);
    if (fenceMatch) {
      const lang = fenceMatch[1];
      const codeLines = [];
      i++;
      while (i < lines.length && !/^```\s*$/.test(lines[i])) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing ```
      const cls = lang ? ` class="language-${escapeHtml(lang)}"` : '';
      out.push(`<pre><code${cls}>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
      continue;
    }

    // Horizontal rule
    if (/^(?:---|\*\*\*|___)\s*$/.test(line)) {
      out.push('<hr />');
      i++;
      continue;
    }

    // Heading
    const headingMatch = line.match(/^(#{1,6})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const content = renderInline(headingMatch[2].trim());
      const id = slugifyHeading(headingMatch[2]);
      out.push(`<h${level} id="${id}">${content}</h${level}>`);
      i++;
      continue;
    }

    // Blockquote
    if (/^>\s?/.test(line)) {
      const bqLines = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        bqLines.push(lines[i].replace(/^>\s?/, ''));
        i++;
      }
      out.push(`<blockquote>${renderMarkdown(bqLines.join('\n'))}</blockquote>`);
      continue;
    }

    // Unordered list
    if (/^[-*+]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^[-*+]\s+/.test(lines[i])) {
        items.push(`<li>${renderInline(lines[i].replace(/^[-*+]\s+/, '').trim())}</li>`);
        i++;
      }
      out.push(`<ul>\n${items.join('\n')}\n</ul>`);
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
        items.push(`<li>${renderInline(lines[i].replace(/^\d+\.\s+/, '').trim())}</li>`);
        i++;
      }
      out.push(`<ol>\n${items.join('\n')}\n</ol>`);
      continue;
    }

    // Standalone LinkedIn embed URL
    const linkedInMatch = line.trim().match(/^(?:\[)?(https:\/\/www\.linkedin\.com\/embed\/[^\s\]]+)(?:\]\(\1\))?$/);
    if (linkedInMatch) {
      const src = escapeHtml(linkedInMatch[1]);
      out.push(`<div class="embed-wrap"><iframe class="embed-frame" src="${src}" height="520" frameborder="0" allowfullscreen loading="lazy" title="Embedded LinkedIn post"></iframe></div>`);
      i++;
      continue;
    }

    // Standalone GitHub Gist embed URL
    const gistMatch = line.trim().match(/^(?:\[)?(https:\/\/gist\.github\.com\/[a-zA-Z0-9_-]+\/[a-f0-9]+)(?:\]\(\1\))?$/);
    if (gistMatch) {
      const href = escapeHtml(gistMatch[1]);
      out.push(`<div class="embed-gist"><script src="${href}.js"></script><noscript><a href="${href}" target="_blank" rel="noopener">${href}</a></noscript></div>`);
      i++;
      continue;
    }

    // Standalone image line -> figure
    const imgOnly = line.trim().match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgOnly) {
      const rawAlt = imgOnly[1].trim();
      const isFilename = /\.(?:png|jpe?g|gif|webp|svg|avif|bmp|ico)$/i.test(rawAlt);
      const alt = escapeHtml(isFilename ? '' : rawAlt);
      const src = escapeHtml(imgOnly[2]);
      out.push(`<figure><img src="${src}" alt="${alt}" loading="lazy" />${alt ? `<figcaption>${alt}</figcaption>` : ''}</figure>`);
      i++;
      continue;
    }

    // Paragraph
    const paraLines = [];
    while (
      i < lines.length &&
      !/^\s*$/.test(lines[i]) &&
      !/^```/.test(lines[i]) &&
      !/^#{1,6}\s+/.test(lines[i]) &&
      !/^>\s?/.test(lines[i]) &&
      !/^[-*+]\s+/.test(lines[i]) &&
      !/^\d+\.\s+/.test(lines[i]) &&
      !/^(?:---|\*\*\*|___)\s*$/.test(lines[i])
    ) {
      paraLines.push(lines[i]);
      i++;
    }
    const paraText = paraLines.join('\n').replace(/  \n/g, '<br />');
    out.push(`<p>${renderInline(paraText)}</p>`);
  }

  return out.join('\n');
}

const BASE_CSS = `
        :root {
            color-scheme: light dark;
        }
        body {
            max-width: 680px;
            margin: 40px auto;
            padding: 0 16px;
            font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            line-height: 1.6;
        }
        nav {
            margin-bottom: 24px;
            font-size: 0.95rem;
        }
        a {
            text-underline-offset: 3px;
        }
        hr {
            border: 0;
            border-top: 1px solid currentColor;
            opacity: 0.2;
            margin: 24px 0;
        }
        img {
            max-width: 100%;
            height: auto;
            border-radius: 6px;
        }
        figure {
            margin: 24px 0;
            text-align: center;
        }
        figure img {
            border-radius: 12px;
            border: 1px solid color-mix(in srgb, currentColor 14%, transparent);
            box-shadow: 0 4px 16px rgba(0, 0, 0, 0.14);
        }
        figcaption {
            font-size: 0.85rem;
            opacity: 0.7;
            margin-top: 8px;
        }
        .embed-wrap {
            margin: 24px 0;
        }
        .embed-frame {
            width: 100%;
            border: 1px solid color-mix(in srgb, currentColor 14%, transparent);
            border-radius: 12px;
            background: #fff;
            box-shadow: 0 4px 16px rgba(0, 0, 0, 0.14);
        }
        .embed-gist {
            margin: 24px 0;
        }
        mark {
            background: color-mix(in srgb, #facc15 35%, transparent);
            color: inherit;
            padding: 1px 4px;
            border-radius: 4px;
        }
        pre {
            overflow-x: auto;
            padding: 12px 14px;
            border-radius: 6px;
            border: 1px solid color-mix(in srgb, currentColor 15%, transparent);
            background: color-mix(in srgb, currentColor 5%, transparent);
            font-size: 0.9rem;
            line-height: 1.45;
        }
        code {
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
            font-size: 0.9em;
        }
        :not(pre) > code {
            padding: 2px 5px;
            border-radius: 4px;
            background: color-mix(in srgb, currentColor 8%, transparent);
        }
        blockquote {
            margin: 16px 0;
            padding: 4px 0 4px 16px;
            border-left: 3px solid color-mix(in srgb, currentColor 30%, transparent);
            opacity: 0.9;
        }
`.trim();

function extractHeadings(md) {
  const headings = [];
  let inFence = false;
  for (const line of md.replace(/\r\n/g, '\n').split('\n')) {
    if (/^```/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const m = line.match(/^(#{2,3})\s+(.+)$/);
    if (m) {
      const level = m[1].length;
      const text = m[2].trim().replace(/[`*_~]/g, '');
      headings.push({ level, text, id: slugifyHeading(m[2]) });
    }
  }
  return headings;
}

function estimateReadingTime(md) {
  const words = md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#>*_`[\]()]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return { words, minutes: Math.max(1, Math.round(words / 220)) };
}

function buildTocHtml(headings) {
  if (headings.length < 3) return '';
  const items = headings
    .map((h) => `<li class="toc-l${h.level}"><a href="#${h.id}">${escapeHtml(h.text)}</a></li>`)
    .join('\n');
  return `<details class="toc">
        <summary>Table of contents</summary>
        <ul>
${items}
        </ul>
    </details>`;
}

function buildPostPage(post) {
  const url = `${SITE_URL}/blog/${post.slug}/`;
  const ogImage = post.cover ? `${SITE_URL}${post.cover}` : `${SITE_URL}/favicon.png`;
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: post.title,
      description: post.description,
      url,
      mainEntityOfPage: { '@type': 'WebPage', '@id': url },
      datePublished: `${post.date}T00:00:00Z`,
      dateModified: `${post.updated || post.date}T00:00:00Z`,
      wordCount: post.words,
      image: ogImage,
      author: {
        '@type': 'Person',
        name: AUTHOR_NAME,
        url: SITE_URL,
        sameAs: [
          'https://github.com/sanskar10100',
          'https://linkedin.com/in/sanskar10100',
          'https://g.dev/sanskar10100',
        ],
      },
      publisher: {
        '@type': 'Person',
        name: AUTHOR_NAME,
        url: SITE_URL,
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: AUTHOR_NAME, item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/blog/` },
        { '@type': 'ListItem', position: 3, name: post.title, item: url },
      ],
    },
  ];

  const updatedNote =
    post.updated && post.updated !== post.date
      ? ` &middot; Updated ${formatDate(post.updated)}`
      : '';

  const readNote = ` &middot; ${post.minutes} min read`;

  const coverHtml = post.cover
    ? `<figure><img src="${escapeHtml(post.cover)}" alt="${escapeHtml(post.title)}" /></figure>`
    : '';

  const tocHtml = buildTocHtml(post.headings);

  return `<!doctype html>
<html lang="en">
<head>
    <title>${escapeHtml(post.title)} — ${AUTHOR_NAME}</title>
    <meta charset="utf-8" />
    <link rel="icon" href="/favicon.png" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <link rel="manifest" href="/manifest.json" />
    <link rel="canonical" href="${url}" />
    <link rel="alternate" type="application/rss+xml" title="${escapeHtml(SITE_TITLE)}" href="/blog/feed.xml" />
    <meta name="description" content="${escapeHtml(post.description)}" />
    <meta property="og:title" content="${escapeHtml(post.title)}" />
    <meta property="og:description" content="${escapeHtml(post.description)}" />
    <meta property="og:type" content="article" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${ogImage}" />
    <meta property="article:published_time" content="${post.date}T00:00:00Z" />
    <meta property="article:modified_time" content="${post.updated || post.date}T00:00:00Z" />
    <meta property="article:author" content="${AUTHOR_NAME}" />
    <meta name="twitter:card" content="${post.cover ? 'summary_large_image' : 'summary'}" />
    <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
    <style>
        ${BASE_CSS}
        .post-meta {
            font-size: 0.9rem;
            opacity: 0.7;
            margin: -8px 0 24px 0;
        }
        .toc {
            margin: 0 0 24px 0;
            padding: 10px 14px;
            border-radius: 8px;
            border: 1px solid color-mix(in srgb, currentColor 15%, transparent);
            background: color-mix(in srgb, currentColor 4%, transparent);
            font-size: 0.92rem;
        }
        .toc summary {
            cursor: pointer;
            font-weight: 600;
        }
        .toc ul {
            margin: 8px 0 0 0;
            padding-left: 18px;
        }
        .toc li {
            margin: 4px 0;
        }
        .toc .toc-l3 {
            margin-left: 14px;
            font-size: 0.88rem;
            opacity: 0.9;
        }
        .post-footer {
            margin-top: 32px;
            font-size: 0.9rem;
            opacity: 0.8;
        }
    </style>
</head>
<body>
    <nav>
        <a href="/">&larr; ${AUTHOR_NAME}</a> / <a href="/blog/">Blog</a>
    </nav>
    <article>
        <h1>${escapeHtml(post.title)}</h1>
        <p class="post-meta"><time datetime="${post.date}">${formatDate(post.date)}</time>${updatedNote}${readNote}</p>
        ${coverHtml}
        ${tocHtml}
        ${post.html}
    </article>
    <hr />
    <footer class="post-footer">
        <a href="/blog/">&larr; All articles</a> &middot; <a href="/blog/${post.slug}/index.md">View as Markdown</a> &middot; <a href="/blog/feed.xml">RSS</a>
    </footer>
</body>
</html>
`;
}

function buildBlogIndex(posts) {
  const itemsHtml = posts
    .map((p) => {
      const searchData = escapeHtml(`${p.title} ${p.description} ${(p.tags || []).join(' ')} ${p.source || ''} ${p.date}`.toLowerCase());
      const href = p.externalUrl ? escapeHtml(p.externalUrl) : `/blog/${p.slug}/`;
      const linkAttrs = p.externalUrl ? ' target="_blank" rel="noopener"' : '';
      const sourceBadge = p.source ? ` &middot; ${escapeHtml(p.source)} &#8599;` : p.externalUrl ? ' &#8599;' : '';
      return `    <div class="post-item" data-search="${searchData}">
        <div class="post-date"><time datetime="${p.date}">${formatDate(p.date)}</time>${sourceBadge}</div>
        <div class="post-title"><a href="${href}"${linkAttrs}>${escapeHtml(p.title)}</a></div>
        <p class="post-desc">${escapeHtml(p.description)}</p>
    </div>`;
    })
    .join('\n');

  return `<!doctype html>
<html lang="en">
<head>
    <title>Blog — ${AUTHOR_NAME}</title>
    <meta charset="utf-8" />
    <link rel="icon" href="/favicon.png" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <link rel="manifest" href="/manifest.json" />
    <link rel="canonical" href="${SITE_URL}/blog/" />
    <link rel="alternate" type="application/rss+xml" title="${escapeHtml(SITE_TITLE)}" href="/blog/feed.xml" />
    <meta name="description" content="${escapeHtml(SITE_DESC)}" />
    <meta property="og:title" content="Blog — ${AUTHOR_NAME}" />
    <meta property="og:description" content="${escapeHtml(SITE_DESC)}" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${SITE_URL}/blog/" />
    <meta property="og:image" content="${SITE_URL}/favicon.png" />
    <meta name="twitter:card" content="summary" />
    <style>
        ${BASE_CSS}
        .header-row {
            display: flex;
            align-items: baseline;
            justify-content: space-between;
            gap: 12px;
        }
        .rss-link {
            font-size: 0.9rem;
            opacity: 0.75;
        }
        #search {
            width: 100%;
            box-sizing: border-box;
            padding: 8px 12px;
            margin: 8px 0 24px 0;
            font: inherit;
            font-size: 0.95rem;
            border-radius: 6px;
            border: 1px solid color-mix(in srgb, currentColor 25%, transparent);
            background: transparent;
            color: inherit;
        }
        .post-item {
            margin-bottom: 24px;
        }
        .post-date {
            font-size: 0.9rem;
            opacity: 0.7;
            margin-bottom: 2px;
        }
        .post-title {
            font-size: 1.15rem;
            font-weight: 600;
            margin: 0 0 4px 0;
        }
        .post-desc {
            font-size: 0.95rem;
            opacity: 0.85;
            margin: 0;
        }
        #empty {
            display: none;
            opacity: 0.7;
        }
    </style>
</head>
<body>
    <nav>
        <a href="/">&larr; ${AUTHOR_NAME}</a>
    </nav>
    <div class="header-row">
        <h1>Blog</h1>
        <a class="rss-link" href="/blog/feed.xml">RSS</a>
    </div>
    <input type="search" id="search" placeholder="Search articles..." aria-label="Search articles" />
    <div id="posts">
${itemsHtml}
    </div>
    <p id="empty">No matching articles.</p>
    <script>
        (function () {
            var input = document.getElementById('search');
            var items = Array.prototype.slice.call(document.querySelectorAll('.post-item'));
            var empty = document.getElementById('empty');
            input.addEventListener('input', function () {
                var q = input.value.trim().toLowerCase();
                var visible = 0;
                items.forEach(function (el) {
                    var match = !q || el.getAttribute('data-search').indexOf(q) !== -1;
                    el.style.display = match ? '' : 'none';
                    if (match) visible++;
                });
                empty.style.display = visible === 0 ? 'block' : 'none';
            });
        })();
    </script>
</body>
</html>
`;
}

function buildRss(posts) {
  const now = new Date().toUTCString();
  const items = posts
    .map((p) => {
      const url = p.externalUrl || `${SITE_URL}/blog/${p.slug}/`;
      const pubDate = new Date(`${p.date}T00:00:00Z`).toUTCString();
      const contentTag = p.externalUrl
        ? ''
        : `\n      <content:encoded><![CDATA[${p.html}]]></content:encoded>`;
      return `    <item>
      <title>${escapeXml(p.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${escapeXml(p.description)}</description>${contentTag}
    </item>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>${escapeXml(SITE_TITLE)}</title>
    <link>${SITE_URL}/blog/</link>
    <description>${escapeXml(SITE_DESC)}</description>
    <language>en</language>
    <lastBuildDate>${now}</lastBuildDate>
    <atom:link href="${SITE_URL}/blog/feed.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;
}

function buildSitemap(posts) {
  const localPosts = posts.filter((p) => !p.externalUrl);
  const latestPostDate = localPosts[0]?.updated || localPosts[0]?.date || new Date().toISOString().slice(0, 10);
  const urls = [
    { loc: `${SITE_URL}/`, lastmod: latestPostDate, priority: '1.0' },
    { loc: `${SITE_URL}/blog/`, lastmod: latestPostDate, priority: '0.9' },
    { loc: `${SITE_URL}/talks/`, lastmod: '2026-09-19', priority: '0.7' },
    { loc: `${SITE_URL}/talks/the-state-of-android-engineering/`, lastmod: '2026-09-12', priority: '0.7' },
    ...localPosts.map((p) => ({
      loc: `${SITE_URL}/blog/${p.slug}/`,
      lastmod: p.updated || p.date,
      priority: '0.8',
    })),
  ];

  const body = urls
    .map(
      (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <priority>${u.priority}</priority>
  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`;
}

function buildLlmsTxt(posts) {
  const localPosts = posts.filter((p) => !p.externalUrl);
  const externalPosts = posts.filter((p) => p.externalUrl);

  const postLines = localPosts
    .map((p) => `- [${p.title}](${SITE_URL}/blog/${p.slug}/index.md) (${p.date}): ${p.description}`)
    .join('\n');

  const externalSection = externalPosts.length
    ? `\n\n## External Articles\n\n${externalPosts
        .map((p) => `- [${p.title}](${p.externalUrl}) (${p.date}${p.source ? `, ${p.source}` : ''}): ${p.description}`)
        .join('\n')}`
    : '';

  return `# ${AUTHOR_NAME}

> Personal website and technical blog of Sanskar Agrawal, Android Engineer.

## Main Pages

- [Home](${SITE_URL}/): Bio, experience, talks, and links.
- [Blog](${SITE_URL}/blog/): All technical articles.
- [RSS Feed](${SITE_URL}/blog/feed.xml): RSS 2.0 feed of all blog posts.
- [Talks](${SITE_URL}/talks/): Past talks and presentations.

## Blog Posts (Markdown)

${postLines}${externalSection}
`;
}

function main() {
  if (!fs.existsSync(POSTS_DIR)) {
    console.error(`Posts directory not found: ${POSTS_DIR}`);
    process.exit(1);
  }

  const files = fs.readdirSync(POSTS_DIR).filter((f) => f.endsWith('.md'));
  const posts = [];

  for (const file of files) {
    const raw = fs.readFileSync(path.join(POSTS_DIR, file), 'utf8');
    const { meta, body } = parseFrontmatter(raw);
    const slug = meta.slug || file.replace(/\.md$/, '');
    const externalUrl = meta.externalUrl || '';
    const source = meta.source || '';
    const html = externalUrl ? '' : renderMarkdown(body);
    const headings = externalUrl ? [] : extractHeadings(body);
    const { words, minutes } = externalUrl ? { words: 0, minutes: 0 } : estimateReadingTime(body);
    posts.push({
      title: meta.title || slug,
      slug,
      date: meta.date || '2026-01-01',
      updated: meta.updated || meta.date || '2026-01-01',
      description: meta.description || '',
      cover: meta.cover || '',
      externalUrl,
      source,
      tags: Array.isArray(meta.tags) ? meta.tags : [],
      headings,
      words,
      minutes,
      raw,
      body,
      html,
    });
  }

  // Sort newest first
  posts.sort((a, b) => b.date.localeCompare(a.date));

  // Write individual post pages + raw markdown mirrors (local posts only)
  for (const post of posts) {
    if (post.externalUrl) continue;
    const postDir = path.join(BLOG_DIR, post.slug);
    fs.mkdirSync(postDir, { recursive: true });
    fs.writeFileSync(path.join(postDir, 'index.html'), buildPostPage(post));
    fs.writeFileSync(path.join(postDir, 'index.md'), post.raw);
  }

  // Write blog index, RSS, sitemap, llms.txt
  fs.writeFileSync(path.join(BLOG_DIR, 'index.html'), buildBlogIndex(posts));
  fs.writeFileSync(path.join(BLOG_DIR, 'feed.xml'), buildRss(posts));
  fs.writeFileSync(path.join(REPO_ROOT, 'sitemap.xml'), buildSitemap(posts));
  fs.writeFileSync(path.join(REPO_ROOT, 'llms.txt'), buildLlmsTxt(posts));

  console.log(`Built ${posts.length} posts -> blog/index.html, blog/feed.xml, sitemap.xml, llms.txt`);
}

main();
