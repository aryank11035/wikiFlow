const PORT = Number(process.env.PORT) || 3001;
const SERVER_ORIGIN = (process.env.SERVER_ORIGIN || `http://localhost:${PORT}`).replace(
  /\/+$/,
  ''
);
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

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

async function sendFormattedHtml(response, res, { includeHeadingScript = false } = {}) {
  const html = await response.text();
  const headingScript = includeHeadingScript
    ? `<script src="${SERVER_ORIGIN}/helpers/load-heading.js" type="module"></script>`
    : '';

  const injection = `
    ${SHARED_STYLESHEETS}
    <script>window.__WIKIFLOW_CLIENT_ORIGIN__ = ${JSON.stringify(CLIENT_ORIGIN)};</script>
    <script src="${SERVER_ORIGIN}/helpers/click-event.js" type="module"></script>
    ${headingScript}
  </head>`;

  const styledHtml = html.replace('</head>', injection);
  res.setHeader('Content-type', 'text/html');
  res.send(styledHtml);
}

export function SendHTMLFormat(mainPageResponse, res) {
  return sendFormattedHtml(mainPageResponse, res, { includeHeadingScript: false });
}

export function SendHTMLFormatforTitle(titlePageResponse, res) {
  return sendFormattedHtml(titlePageResponse, res, { includeHeadingScript: true });
}
