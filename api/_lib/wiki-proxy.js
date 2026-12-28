const WIKI_USER_AGENT =
  'WikiFlow/1.0 (https://github.com/aryank11035/wikiFlow)';

const SHARED_STYLESHEETS = `
  <link rel="stylesheet" href="https://en.wikipedia.org/w/load.php?modules=skins.vector.styles&only=styles">
  <link rel="stylesheet" href="https://en.wikipedia.org/w/load.php?modules=site.styles&only=styles">
  <link rel="stylesheet" href="https://en.wikipedia.org/w/index.php?title=MediaWiki:Common.css&action=raw&ctype=text/css">
  <style>
    /* Hide scrollbar inside iframe */
    ::-webkit-scrollbar {
      display: none;
    }
    html {
      transition: background-color 200ms ease, color 200ms ease;
    }
    body {
      -ms-overflow-style: none;
      scrollbar-width: none;
      padding: 20px;
      margin: 0;
      font-family: sans-serif;
      font-weight: normal;
      line-height: 32px;
      font-size: 1rem;
      transition: background-color 200ms ease, color 200ms ease;
    }

    /* Dark mode theme synced from WikiFlow */
    html.wikiflow-dark,
    html.wikiflow-dark body {
      background-color: #181818 !important;
      color: #e5e5e5 !important;
      color-scheme: dark;
    }

    html.wikiflow-dark h1,
    html.wikiflow-dark h2,
    html.wikiflow-dark h3,
    html.wikiflow-dark h4,
    html.wikiflow-dark h5,
    html.wikiflow-dark h6 {
      color: #f5f5f5 !important;
      border-color: #3a3a3a !important;
    }

    html.wikiflow-dark a {
      color: #7eb6ff !important;
    }
    html.wikiflow-dark a:visited {
      color: #c4a1ff !important;
    }
    html.wikiflow-dark a.new {
      color: #ff8a8a !important;
    }

    html.wikiflow-dark table,
    html.wikiflow-dark th,
    html.wikiflow-dark td,
    html.wikiflow-dark .infobox,
    html.wikiflow-dark .wikitable,
    html.wikiflow-dark .navbox,
    html.wikiflow-dark .navbox-inner,
    html.wikiflow-dark .navbox-subgroup,
    html.wikiflow-dark .navbox-list,
    html.wikiflow-dark .sidebar,
    html.wikiflow-dark .vertical-navbox,
    html.wikiflow-dark .catlinks,
    html.wikiflow-dark .toc,
    html.wikiflow-dark .thumbinner,
    html.wikiflow-dark figure,
    html.wikiflow-dark figcaption,
    html.wikiflow-dark .hatnote,
    html.wikiflow-dark .ambox,
    html.wikiflow-dark .mbox-small,
    html.wikiflow-dark .ombox,
    html.wikiflow-dark .tmbox,
    html.wikiflow-dark .fmbox,
    html.wikiflow-dark .quotebox,
    html.wikiflow-dark .mp-box,
    html.wikiflow-dark .MainPageBG,
    html.wikiflow-dark #mp-topbanner,
    html.wikiflow-dark #mp-left,
    html.wikiflow-dark #mp-right,
    html.wikiflow-dark #mp-lower,
    html.wikiflow-dark #mp-bottom,
    html.wikiflow-dark #mp-other-content,
    html.wikiflow-dark .mp-bordered {
      background-color: #222222 !important;
      color: #e5e5e5 !important;
      border-color: #3a3a3a !important;
    }

    html.wikiflow-dark th,
    html.wikiflow-dark .infobox-above,
    html.wikiflow-dark .infobox-header,
    html.wikiflow-dark .navbox-title,
    html.wikiflow-dark .navbox-group,
    html.wikiflow-dark .mp-h2 {
      background-color: #2b2b2b !important;
      color: #f5f5f5 !important;
      border-color: #404040 !important;
    }

    html.wikiflow-dark pre,
    html.wikiflow-dark code,
    html.wikiflow-dark blockquote,
    html.wikiflow-dark .mw-highlight {
      background-color: #141414 !important;
      color: #e5e5e5 !important;
      border-color: #3a3a3a !important;
    }

    html.wikiflow-dark div[style*="background"],
    html.wikiflow-dark span[style*="background"],
    html.wikiflow-dark td[style*="background"],
    html.wikiflow-dark th[style*="background"] {
      background-color: #242424 !important;
      color: #e5e5e5 !important;
      border-color: #3a3a3a !important;
    }

    html.wikiflow-dark img,
    html.wikiflow-dark video {
      background-color: transparent !important;
    }
    html.wikiflow-dark .mwe-math-fallback-image-inline,
    html.wikiflow-dark .mwe-math-fallback-image-display {
      filter: invert(1) hue-rotate(180deg);
    }

    html.wikiflow-dark hr {
      border-color: #3a3a3a !important;
    }
  </style>
`;

export function resolveOrigins(requestOrHeaders) {
  const getHeader = (name) => {
    if (!requestOrHeaders) return null;
    if (typeof requestOrHeaders.headers?.get === 'function') {
      return requestOrHeaders.headers.get(name);
    }
    const raw = requestOrHeaders.headers?.[name.toLowerCase()];
    return Array.isArray(raw) ? raw[0] : raw ?? null;
  };

  const host = getHeader('x-forwarded-host') || getHeader('host');
  const proto =
    getHeader('x-forwarded-proto') ||
    (host?.startsWith('localhost') ? 'http' : 'https');
  const inferredOrigin = host ? `${proto}://${host}` : 'http://localhost:3001';

  const serverOrigin = (process.env.SERVER_ORIGIN || inferredOrigin).replace(
    /\/+$/,
    ''
  );
  const clientOrigin = (process.env.CLIENT_ORIGIN || inferredOrigin).replace(
    /\/+$/,
    ''
  );

  return { serverOrigin, clientOrigin };
}

export async function fetchWikipediaHtml(pageTitle) {
  const url = `https://en.wikipedia.org/api/rest_v1/page/html/${encodeURIComponent(pageTitle)}`;
  const response = await fetch(url, {
    headers: {
      'User-Agent': WIKI_USER_AGENT,
      Accept: 'text/html',
    },
  });

  if (!response.ok) {
    throw new Error(`Wikipedia request failed (${response.status})`);
  }

  return response.text();
}

export function formatWikipediaHtml(
  html,
  {
    serverOrigin,
    clientOrigin,
    includeHeadingScript = false,
    theme = 'light',
  }
) {
  const headingScript = includeHeadingScript
    ? `<script src="${serverOrigin}/helpers/load-heading.js" type="module"></script>`
    : '';

  const injection = `
    ${SHARED_STYLESHEETS}
    <script>window.__WIKIFLOW_CLIENT_ORIGIN__ = ${JSON.stringify(clientOrigin)};</script>
    <script src="${serverOrigin}/helpers/click-event.js" type="module"></script>
    ${headingScript}
  </head>`;

  let styledHtml = html.replace('</head>', injection);

  if (theme === 'dark') {
    styledHtml = styledHtml.replace(/<html\b([^>]*)>/i, (match, attrs) => {
      if (/\bclass\s*=\s*["']([^"']*)["']/i.test(attrs)) {
        return match.replace(
          /\bclass\s*=\s*["']([^"']*)["']/i,
          (_, classes) => `class="${classes} wikiflow-dark"`
        );
      }
      return `<html${attrs} class="wikiflow-dark">`;
    });
  }

  return styledHtml;
}

export function createWikiErrorHtml({ clientOrigin = '*' } = {}) {
  const safeOrigin = JSON.stringify(clientOrigin);
  return `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;background:transparent;overflow:hidden}</style></head><body><script>if(window.parent&&window.parent!==window){window.parent.postMessage({type:'WIKIFLOW_ERROR'},${safeOrigin});}</script></body></html>`;
}

export async function handleWikiPageRequest(
  request,
  pageTitle,
  { includeHeadingScript = false } = {}
) {
  const { serverOrigin, clientOrigin } = resolveOrigins(request);
  try {
    const html = await fetchWikipediaHtml(pageTitle);
    const { searchParams } = new URL(request.url);
    const theme = searchParams.get('theme') === 'dark' ? 'dark' : 'light';
    const styledHtml = formatWikipediaHtml(html, {
      serverOrigin,
      clientOrigin,
      includeHeadingScript,
      theme,
    });

    return new Response(styledHtml, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 's-maxage=300, stale-while-revalidate=600',
      },
    });
  } catch (error) {
    console.error(`Error fetching Wikipedia page "${pageTitle}":`, error);
    return new Response(createWikiErrorHtml({ clientOrigin }), {
      status: 500,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    });
  }
}
