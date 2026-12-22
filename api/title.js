import { handleWikiPageRequest } from './_lib/wiki-proxy.js';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const title = searchParams.get('title');

  if (!title) {
    return new Response(
      '<html><body><h1>No title provided</h1></body></html>',
      {
        status: 400,
        headers: { 'Content-Type': 'text/html; charset=utf-8' },
      }
    );
  }

  return handleWikiPageRequest(request, title, {
    includeHeadingScript: true,
  });
}
