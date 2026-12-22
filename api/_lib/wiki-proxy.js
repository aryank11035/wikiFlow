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
    body {
      -ms-overflow-style: none;
      scrollbar-width: none;
      padding: 20px;
      margin: 0;
      font-family: sans-serif;
      font-weight: normal;
      line-height: 32px;
      font-size: 1rem;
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
  const proto = getHeader('x-forwarded-proto') || (host?.startsWith('localhost') ? 'http' : 'https');
  const inferredOrigin = host ? `${proto}://${host}` : 'http://localhost:3001';

  const serverOrigin = (process.env.SERVER_ORIGIN || inferredOrigin).replace(/\/+$/, '');
  const clientOrigin = (process.env.CLIENT_ORIGIN || inferredOrigin).replace(/\/+$/, '');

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
  { serverOrigin, clientOrigin, includeHeadingScript = false }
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

  return html.replace('</head>', injection);
}

export async function handleWikiPageRequest(
  request,
  pageTitle,
  { includeHeadingScript = false } = {}
) {
  try {
    const html = await fetchWikipediaHtml(pageTitle);
    const { serverOrigin, clientOrigin } = resolveOrigins(request);
    const styledHtml = formatWikipediaHtml(html, {
      serverOrigin,
      clientOrigin,
      includeHeadingScript,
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
    return new Response(
      '<html><body><h1>Error loading page</h1></body></html>',
      {
        status: 500,
        headers: { 'Content-Type': 'text/html; charset=utf-8' },
      }
    );
  }
}
