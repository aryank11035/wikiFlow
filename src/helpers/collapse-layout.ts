import type { Edge, Node } from '@xyflow/react';

export type Side = 'left' | 'right' | 'top' | 'bottom';

export interface SavedNodeState {
  position: { x: number; y: number };
  zIndex?: number;
  isRoot?: boolean;
}

export interface AnimationTarget {
  id: string;
  from: { x: number; y: number };
  to: { x: number; y: number };
  zIndex?: number;
  hideBehindParent?: boolean;
}

export interface FlowGraph {
  nodeMap: Map<string, Node>;
  childrenByParent: Map<string, string[]>;
  neighborsByNode: Map<string, string[]>;
  hasParent: Set<string>;
  validEdges: Edge[];
}

const TAB_STEP = 44;
// Alternating deeper/shallower offsets so adjacent tabs never align uniformly
const PEEK_PATTERN = [48, 18, 36, 22, 54, 14];
const SIDES: readonly Side[] = ['left', 'right', 'top', 'bottom'];

export function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function getVariablePeek(nodeId: string, index: number, sideSeed: number): number {
  const hash = hashString(nodeId);
  const base = PEEK_PATTERN[(sideSeed + index) % PEEK_PATTERN.length];
  const jitter = (hash % 7) - 3; // -3px..+3px subtle variation
  return Math.max(12, base + jitter);
}

export function getChildSide(
  rootCenterX: number,
  rootCenterY: number,
  childCenterX: number,
  childCenterY: number
): Side {
  const dx = childCenterX - rootCenterX;
  const dy = childCenterY - rootCenterY;

  if (Math.abs(dx) >= Math.abs(dy)) {
    return dx < 0 ? 'left' : 'right';
  }
  return dy < 0 ? 'top' : 'bottom';
}

export function getPeekPosition(
  side: Side,
  rootX: number,
  rootY: number,
  rootWidth: number,
  rootHeight: number,
  childWidth: number,
  childHeight: number,
  peek: number,
  tabOffset: number
): { x: number; y: number } {
  const rootCenterX = rootX + rootWidth / 2;
  const rootCenterY = rootY + rootHeight / 2;

  switch (side) {
    case 'left':
      return {
        x: rootX - peek,
        y: rootCenterY - childHeight / 2 + tabOffset,
      };
    case 'right':
      return {
        x: rootX + rootWidth - childWidth + peek,
        y: rootCenterY - childHeight / 2 + tabOffset,
      };
    case 'top':
      return {
        x: rootCenterX - childWidth / 2 + tabOffset,
        y: rootY - peek,
      };
    case 'bottom':
      return {
        x: rootCenterX - childWidth / 2 + tabOffset,
        y: rootY + rootHeight - childHeight + peek,
      };
  }
}

export function buildFlowGraph(nodes: Node[], edges: Edge[]): FlowGraph {
  const nodeMap = new Map<string, Node>();
  for (const node of nodes) {
    nodeMap.set(node.id, node);
  }

  const childrenByParent = new Map<string, string[]>();
  const neighborsByNode = new Map<string, string[]>();
  const hasParent = new Set<string>();
  const validEdges: Edge[] = [];

  const addNeighbor = (from: string, to: string) => {
    const list = neighborsByNode.get(from) ?? [];
    if (!list.includes(to)) {
      list.push(to);
      neighborsByNode.set(from, list);
    }
  };

  for (const edge of edges) {
    const sourceNode = nodeMap.get(edge.source);
    const targetNode = nodeMap.get(edge.target);
    if (!sourceNode || !targetNode) continue;
    if (sourceNode.type === 'shapeNode' || targetNode.type === 'shapeNode') continue;
    if (edge.source === edge.target) continue;
    validEdges.push(edge);
    hasParent.add(edge.target);
    const list = childrenByParent.get(edge.source) ?? [];
    if (!list.includes(edge.target)) {
      list.push(edge.target);
    }
    childrenByParent.set(edge.source, list);
    addNeighbor(edge.source, edge.target);
    addNeighbor(edge.target, edge.source);
  }

  return { nodeMap, childrenByParent, neighborsByNode, hasParent, validEdges };
}

export function computeCollapsePlan(
  rootId: string,
  graph: FlowGraph,
  existingSavedNodes?: Map<string, SavedNodeState>,
  existingEdgeIds?: Set<string>
): {
  targets: AnimationTarget[];
  savedNodes: Map<string, SavedNodeState>;
  edgeIds: Set<string>;
} | null {
  const { nodeMap, neighborsByNode, validEdges } = graph;
  const rootNode = nodeMap.get(rootId);
  // Sticky notes cannot act as a stack root
  if (!rootNode || rootNode.type === 'stickyNode') return null;

  const targets: AnimationTarget[] = [];
  const savedNodes = existingSavedNodes
    ? new Map(existingSavedNodes)
    : new Map<string, SavedNodeState>();
  const visited = new Set<string>([rootId]);

  if (!savedNodes.has(rootId)) {
    savedNodes.set(rootId, {
      position: { ...rootNode.position },
      zIndex: rootNode.zIndex,
      isRoot: true,
    });
  }

  const rootWidth = rootNode.measured?.width ?? 0;
  const rootHeight = rootNode.measured?.height ?? 0;
  const rootCenterX = rootNode.position.x + rootWidth / 2;
  const rootCenterY = rootNode.position.y + rootHeight / 2;

  const groupedBySide: Record<
    Side,
    Array<{ node: Node; width: number; height: number; depth: number }>
  > = {
    left: [],
    right: [],
    top: [],
    bottom: [],
  };

  const queue: Array<{ id: string; depth: number }> = (
    neighborsByNode.get(rootId) ?? []
  ).map((id) => ({ id, depth: 1 }));

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (visited.has(current.id)) continue;
    visited.add(current.id);

    const childNode = nodeMap.get(current.id);
    if (!childNode) continue;

    if (!savedNodes.has(current.id)) {
      savedNodes.set(current.id, {
        position: { ...childNode.position },
        zIndex: childNode.zIndex,
      });
    }

    const childWidth = childNode.measured?.width ?? 0;
    const childHeight = childNode.measured?.height ?? 0;
    const childCenterX = childNode.position.x + childWidth / 2;
    const childCenterY = childNode.position.y + childHeight / 2;

    if (childNode.type === 'stickyNode') {
      const side = getChildSide(rootCenterX, rootCenterY, childCenterX, childCenterY);
      groupedBySide[side].push({
        node: childNode,
        width: childWidth,
        height: childHeight,
        depth: current.depth,
      });
    } else {
      // Non-sticky nodes scale down and hide completely behind the parent's center
      targets.push({
        id: childNode.id,
        from: { ...childNode.position },
        to: {
          x: rootCenterX - childWidth / 2,
          y: rootCenterY - childHeight / 2,
        },
        zIndex: Math.max(1, 30 - current.depth),
        hideBehindParent: true,
      });
    }

    for (const nextId of neighborsByNode.get(current.id) ?? []) {
      if (!visited.has(nextId)) {
        queue.push({ id: nextId, depth: current.depth + 1 });
      }
    }
  }

  // Spread each side's children along the edge like sticky-note page tabs in a book
  for (const side of SIDES) {
    const items = groupedBySide[side];
    if (items.length === 0) continue;

    items.sort((a, b) =>
      side === 'left' || side === 'right'
        ? a.node.position.y - b.node.position.y
        : a.node.position.x - b.node.position.x
    );

    const isHorizontalEdge = side === 'left' || side === 'right';
    const edgeSpan = isHorizontalEdge ? rootHeight : rootWidth;
    const maxChildSpan = Math.max(
      ...items.map((item) => (isHorizontalEdge ? item.height : item.width))
    );
    const availableSpan = Math.max(0, edgeSpan - maxChildSpan - 16);
    const step =
      items.length > 1
        ? Math.min(
            TAB_STEP,
            availableSpan > 0 ? availableSpan / (items.length - 1) : 28
          )
        : 0;

    const sideSeed = hashString(`${rootId}:${side}`);

    items.forEach((item, index) => {
      const slot = index - (items.length - 1) / 2;
      const tabOffset = slot * step;
      const peek = getVariablePeek(item.node.id, index, sideSeed);

      targets.push({
        id: item.node.id,
        from: { ...item.node.position },
        to: getPeekPosition(
          side,
          rootNode.position.x,
          rootNode.position.y,
          rootWidth,
          rootHeight,
          item.width,
          item.height,
          peek,
          tabOffset
        ),
        zIndex: Math.max(1, 50 - item.depth - index),
      });
    });
  }

  if (targets.length === 0) return null;

  // Also collapse any shape that holds one or more of the stacked child nodes
  const getNodeSize = (node: Node) => ({
    width:
      node.measured?.width ??
      (typeof node.style?.width === 'number' ? node.style.width : 0),
    height:
      node.measured?.height ??
      (typeof node.style?.height === 'number' ? node.style.height : 0),
  });

  const collapsedChildIds = new Set(targets.map((t) => t.id));
  const collapsedChildCenters = Array.from(collapsedChildIds)
    .map((id) => nodeMap.get(id))
    .filter((node): node is Node => Boolean(node))
    .map((node) => {
      const { width, height } = getNodeSize(node);
      return {
        x: node.position.x + width / 2,
        y: node.position.y + height / 2,
      };
    });

  for (const candidate of nodeMap.values()) {
    if (candidate.type !== 'shapeNode' || collapsedChildIds.has(candidate.id)) {
      continue;
    }

    const { width: shapeW, height: shapeH } = getNodeSize(candidate);
    const minX = candidate.position.x;
    const maxX = minX + shapeW;
    const minY = candidate.position.y;
    const maxY = minY + shapeH;

    const containsCollapsedChild = collapsedChildCenters.some(
      (c) => c.x >= minX && c.x <= maxX && c.y >= minY && c.y <= maxY
    );
    if (!containsCollapsedChild) continue;

    if (!savedNodes.has(candidate.id)) {
      savedNodes.set(candidate.id, {
        position: { ...candidate.position },
        zIndex: candidate.zIndex,
      });
    }

    targets.push({
      id: candidate.id,
      from: { ...candidate.position },
      to: {
        x: rootCenterX - shapeW / 2,
        y: rootCenterY - shapeH / 2,
      },
      zIndex: 1,
      hideBehindParent: true,
    });
  }

  const edgeIds = existingEdgeIds ? new Set(existingEdgeIds) : new Set<string>();
  for (const edge of validEdges) {
    if (visited.has(edge.source) && visited.has(edge.target)) {
      edgeIds.add(edge.id);
    }
  }

  return { targets, savedNodes, edgeIds };
}
