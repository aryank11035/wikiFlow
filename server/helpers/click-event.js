let NODE_ID = null;

const CLIENT_ORIGIN =
  window.__WIKIFLOW_CLIENT_ORIGIN__ || 'http://localhost:5173';

window.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  NODE_ID = params.get('nodeId') || 'mainPageNode';
});

document.addEventListener('click', (e) => {
  const clickedElement = e.target;

  if (clickedElement.tagName === 'A') {
    e.preventDefault();
    const title = clickedElement.getAttribute('title');
    if (!title) return;

    window.parent.postMessage(
      {
        type: 'WIKI_LINK_CLICKED',
        title,
        sourceNodeId: NODE_ID,
      },
      CLIENT_ORIGIN
    );
    return;
  }

  if (clickedElement.tagName === 'IMG') {
    e.preventDefault();
    const src = clickedElement.getAttribute('src');
    if (!src) return;

    window.parent.postMessage(
      {
        type: 'WIKI_IMG_CLICKED',
        src,
        sourceNodeId: NODE_ID,
      },
      CLIENT_ORIGIN
    );
    return;
  }

  e.preventDefault();
  e.stopPropagation();
});
