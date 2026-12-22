import { handleWikiPageRequest } from './_lib/wiki-proxy.js';

export async function GET(request) {
  return handleWikiPageRequest(request, 'Main_Page', {
    includeHeadingScript: false,
  });
}
