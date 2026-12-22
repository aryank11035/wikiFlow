import type { ReactFlowJsonObject } from '@xyflow/react';
import type { WikiFlowEdge, WikiFlowNode } from '../types/flow';

export const MINDMAPS_STORAGE_KEY = 'wikiflow-saved-mindmaps';

export interface SavedMindmap {
  id: string;
  title: string;
  savedAt: string;
  flow: ReactFlowJsonObject<WikiFlowNode, WikiFlowEdge>;
}

export function formatDefaultMindmapTitle(date: Date = new Date()): string {
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

function sanitizeNodesForStorage(nodes: WikiFlowNode[]): {
  nodes: WikiFlowNode[];
  skippedLocalFiles: number;
} {
  let skippedLocalFiles = 0;
  const sanitized: WikiFlowNode[] = [];

  for (const node of nodes) {
    // Drop nodes that are mid-exit animation
    if (node.data?.isExiting) continue;

    // Local File objects cannot be serialized into localStorage
    if (node.type === 'uploadNode' && node.data?.pdf instanceof File) {
      skippedLocalFiles += 1;
      continue;
    }

    if (
      node.type === 'videoNode' &&
      node.data?.video?.kind === 'file'
    ) {
      skippedLocalFiles += 1;
      continue;
    }

    const nextData = { ...node.data };
    delete nextData.isExiting;

    sanitized.push({
      ...node,
      selected: false,
      data: nextData,
    });
  }

  return { nodes: sanitized, skippedLocalFiles };
}

export function loadSavedMindmaps(): SavedMindmap[] {
  if (typeof window === 'undefined') return [];

  try {
    const raw = window.localStorage.getItem(MINDMAPS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as SavedMindmap[];
  } catch {
    return [];
  }
}

function persistMindmaps(maps: SavedMindmap[]): void {
  window.localStorage.setItem(MINDMAPS_STORAGE_KEY, JSON.stringify(maps));
}

export function saveMindmap(
  rawTitle: string,
  flow: ReactFlowJsonObject<WikiFlowNode, WikiFlowEdge>
): { saved: SavedMindmap; skippedLocalFiles: number } {
  const now = new Date();
  const title = rawTitle.trim() || formatDefaultMindmapTitle(now);

  const { nodes, skippedLocalFiles } = sanitizeNodesForStorage(flow.nodes);
  const keptNodeIds = new Set(nodes.map((node) => node.id));
  const edges = flow.edges.filter(
    (edge) => keptNodeIds.has(edge.source) && keptNodeIds.has(edge.target)
  );

  const saved: SavedMindmap = {
    id: `mindmap-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title,
    savedAt: now.toISOString(),
    flow: {
      nodes,
      edges,
      viewport: flow.viewport,
    },
  };

  const existing = loadSavedMindmaps();
  persistMindmaps([saved, ...existing]);

  return { saved, skippedLocalFiles };
}

export function deleteSavedMindmap(id: string): SavedMindmap[] {
  const next = loadSavedMindmaps().filter((map) => map.id !== id);
  try {
    persistMindmaps(next);
  } catch {
    // Ignore storage write errors
  }
  return next;
}
