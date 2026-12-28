import { useCallback, useEffect, useRef } from 'react';
import { animate } from 'framer-motion';
import type { Edge, Node } from '@xyflow/react';
import {
  buildFlowGraph,
  computeCollapsePlan,
  type AnimationTarget,
  type SavedNodeState,
} from './collapse-layout';

export const TOGGLE_TREE_COLLAPSE_EVENT = 'WIKIFLOW_TOGGLE_TREE_COLLAPSE';

type TreePhase = 'collapsing' | 'collapsed' | 'expanding';

interface CollapsedTreeEntry {
  phase: TreePhase;
  lastRootPosition: { x: number; y: number };
  savedNodes: Map<string, SavedNodeState>;
  edgeIds: Set<string>;
  targets: Map<string, AnimationTarget>;
  animation: ReturnType<typeof animate> | null;
}

interface UseCollapseNodesOptions<TNode extends Node = Node, TEdge extends Edge = Edge> {
  nodesRef: React.MutableRefObject<TNode[]>;
  edgesRef: React.MutableRefObject<TEdge[]>;
  setNodes: React.Dispatch<React.SetStateAction<TNode[]>>;
  setEdges: React.Dispatch<React.SetStateAction<TEdge[]>>;
}

const COLLAPSE_DURATION = 1.1;
const COLLAPSE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function useCollapseNodes<TNode extends Node = Node, TEdge extends Edge = Edge>({
  nodesRef,
  edgesRef,
  setNodes,
  setEdges,
}: UseCollapseNodesOptions<TNode, TEdge>) {
  const collapsedTreesRef = useRef<Map<string, CollapsedTreeEntry>>(new Map());

  const stopAllAnimations = useCallback(() => {
    for (const entry of collapsedTreesRef.current.values()) {
      entry.animation?.stop();
      entry.animation = null;
    }
  }, []);

  const finalizeTree = useCallback(
    (rootId: string, entry: CollapsedTreeEntry) => {
      const { phase, savedNodes, edgeIds, targets } = entry;
      entry.animation = null;

      if (phase === 'collapsing') {
        entry.phase = 'collapsed';
        setNodes((nodes) =>
          nodes.map((node) => {
            if (node.id === rootId) {
              return {
                ...node,
                zIndex: 100,
                data: { ...node.data, isTreeCollapsed: true },
              };
            }
            const target = targets.get(node.id);
            if (!target) return node;
            return {
              ...node,
              position: { ...target.to },
              zIndex: target.zIndex,
              draggable: false,
              data: {
                ...node.data,
                isCollapsed: true,
                isHiddenBehindParent: Boolean(target.hideBehindParent),
              },
            };
          })
        );
        setEdges((edges) =>
          edges.map((edge) =>
            edgeIds.has(edge.id)
              ? { ...edge, style: { ...edge.style, opacity: 0 } }
              : edge
          )
        );
        return;
      }

      if (phase === 'expanding') {
        setNodes((nodes) =>
          nodes.map((node) => {
            const prev = savedNodes.get(node.id);
            if (!prev) return node;
            if (prev.isRoot) {
              return {
                ...node,
                zIndex: prev.zIndex,
                data: { ...node.data, isTreeCollapsed: false },
              };
            }
            return {
              ...node,
              position: { ...prev.position },
              zIndex: prev.zIndex,
              draggable: true,
              data: {
                ...node.data,
                isCollapsed: false,
                isHiddenBehindParent: false,
              },
            };
          })
        );
        if (edgeIds.size > 0) {
          setEdges((edges) =>
            edges.map((edge) => {
              if (!edgeIds.has(edge.id)) return edge;
              const nextStyle = { ...edge.style };
              delete nextStyle.opacity;
              return { ...edge, style: nextStyle };
            })
          );
        }
        collapsedTreesRef.current.delete(rootId);
      }
    },
    [setEdges, setNodes]
  );

  const runTreeAnimation = useCallback(
    (
      rootId: string,
      entry: CollapsedTreeEntry,
      targetMap: Map<string, AnimationTarget>
    ) => {
      const anim = animate(0, 1, {
        duration: COLLAPSE_DURATION,
        ease: COLLAPSE_EASE,
        onUpdate: (progress) => {
          if (entry.animation !== anim) return;
          setNodes((nodes) =>
            nodes.map((node) => {
              const target = targetMap.get(node.id);
              if (!target) return node;
              return {
                ...node,
                position: {
                  x: target.from.x + (target.to.x - target.from.x) * progress,
                  y: target.from.y + (target.to.y - target.from.y) * progress,
                },
              };
            })
          );
        },
        onComplete: () => {
          if (entry.animation !== anim) return;
          finalizeTree(rootId, entry);
        },
      });
      entry.animation = anim;
    },
    [finalizeTree, setNodes]
  );

  const flushInFlightTrees = useCallback(() => {
    for (const [rootId, entry] of Array.from(collapsedTreesRef.current.entries())) {
      if (entry.phase === 'collapsing' || entry.phase === 'expanding') {
        const anim = entry.animation;
        entry.animation = null;
        anim?.stop();
        finalizeTree(rootId, entry);
      }
    }
  }, [finalizeTree]);

  const collapseTree = useCallback(
    (rootId: string) => {
      const existing = collapsedTreesRef.current.get(rootId);
      if (existing && (existing.phase === 'collapsing' || existing.phase === 'collapsed')) {
        return;
      }

      if (existing) {
        const prevAnim = existing.animation;
        existing.animation = null;
        prevAnim?.stop();
      }

      const graph = buildFlowGraph(nodesRef.current, edgesRef.current);
      const plan = computeCollapsePlan(
        rootId,
        graph,
        existing?.savedNodes,
        existing?.edgeIds
      );
      if (!plan) return;

      const rootSaved = plan.savedNodes.get(rootId);
      const rootPosition = rootSaved
        ? { ...rootSaved.position }
        : { x: 0, y: 0 };

      const targetMap = new Map(plan.targets.map((t) => [t.id, t]));
      const entry: CollapsedTreeEntry = {
        phase: 'collapsing',
        lastRootPosition: rootPosition,
        savedNodes: plan.savedNodes,
        edgeIds: plan.edgeIds,
        targets: targetMap,
        animation: null,
      };
      collapsedTreesRef.current.set(rootId, entry);

      // Hide connected edges immediately as the stack animation begins
      if (plan.edgeIds.size > 0) {
        setEdges((edges) =>
          edges.map((edge) =>
            plan.edgeIds.has(edge.id)
              ? { ...edge, style: { ...edge.style, opacity: 0 } }
              : edge
          )
        );
      }

      // Layer parent above children and mark collapsed state before sliding underneath
      setNodes((nodes) =>
        nodes.map((node) => {
          if (node.id === rootId) {
            return {
              ...node,
              zIndex: 100,
              data: { ...node.data, isTreeCollapsed: true },
            };
          }
          const target = targetMap.get(node.id);
          if (target) {
            return {
              ...node,
              zIndex: target.zIndex,
              draggable: false,
              data: {
                ...node.data,
                isCollapsed: true,
                isHiddenBehindParent: Boolean(target.hideBehindParent),
              },
            };
          }
          return node;
        })
      );

      runTreeAnimation(rootId, entry, targetMap);
    },
    [edgesRef, nodesRef, runTreeAnimation, setEdges, setNodes]
  );

  const expandTree = useCallback(
    (rootId: string) => {
      const entry = collapsedTreesRef.current.get(rootId);
      if (!entry || entry.phase === 'expanding') return;

      const prevAnim = entry.animation;
      entry.animation = null;
      prevAnim?.stop();

      const { savedNodes, edgeIds } = entry;
      const targets: AnimationTarget[] = [];

      for (const node of nodesRef.current) {
        const prev = savedNodes.get(node.id);
        if (!prev || prev.isRoot) continue;
        targets.push({
          id: node.id,
          from: { ...node.position },
          to: prev.position,
          zIndex: prev.zIndex,
        });
      }

      const targetMap = new Map(targets.map((t) => [t.id, t]));
      entry.phase = 'expanding';
      entry.targets = targetMap;

      if (edgeIds.size > 0) {
        setEdges((edges) =>
          edges.map((edge) => {
            if (!edgeIds.has(edge.id)) return edge;
            const nextStyle = { ...edge.style };
            delete nextStyle.opacity;
            return { ...edge, style: nextStyle };
          })
        );
      }

      setNodes((nodes) =>
        nodes.map((node) => {
          if (node.id === rootId) {
            return { ...node, data: { ...node.data, isTreeCollapsed: false } };
          }
          const prev = savedNodes.get(node.id);
          if (!prev || prev.isRoot) return node;
          return {
            ...node,
            draggable: true,
            data: {
              ...node.data,
              isCollapsed: false,
              isHiddenBehindParent: false,
            },
          };
        })
      );

      runTreeAnimation(rootId, entry, targetMap);
    },
    [nodesRef, runTreeAnimation, setEdges, setNodes]
  );

  const toggleTree = useCallback(
    (rootId: string) => {
      const entry = collapsedTreesRef.current.get(rootId);
      if (entry && (entry.phase === 'collapsing' || entry.phase === 'collapsed')) {
        expandTree(rootId);
      } else {
        collapseTree(rootId);
      }
    },
    [collapseTree, expandTree]
  );

  const toggleCollapseAll = useCallback(() => {
    const { nodeMap, childrenByParent, neighborsByNode, hasParent, validEdges } =
      buildFlowGraph(nodesRef.current, edgesRef.current);
    if (validEdges.length === 0 && collapsedTreesRef.current.size === 0) return;

    const selectedRoots = nodesRef.current
      .filter(
        (n) =>
          n.selected &&
          n.type !== 'stickyNode' &&
          (neighborsByNode.has(n.id) || collapsedTreesRef.current.has(n.id))
      )
      .map((n) => n.id);

    if (selectedRoots.length > 0) {
      for (const rootId of selectedRoots) {
        toggleTree(rootId);
      }
      return;
    }

    const activeCollapsed = Array.from(collapsedTreesRef.current.entries()).filter(
      ([, entry]) => entry.phase === 'collapsing' || entry.phase === 'collapsed'
    );
    if (activeCollapsed.length > 0) {
      for (const [rootId] of activeCollapsed) {
        expandTree(rootId);
      }
      return;
    }

    let roots = Array.from(childrenByParent.keys()).filter(
      (id) => !hasParent.has(id) && nodeMap.get(id)?.type !== 'stickyNode'
    );
    if (roots.length === 0) {
      roots = Array.from(neighborsByNode.keys())
        .filter((id) => nodeMap.get(id)?.type !== 'stickyNode')
        .slice(0, 1);
    }

    for (const rootId of roots) {
      collapseTree(rootId);
    }
  }, [collapseTree, edgesRef, expandTree, nodesRef, toggleTree]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.repeat ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        e.key.toLowerCase() !== 'i'
      ) {
        return;
      }

      const active = document.activeElement;
      if (
        active instanceof HTMLInputElement ||
        active instanceof HTMLTextAreaElement ||
        (active instanceof HTMLElement && active.isContentEditable)
      ) {
        return;
      }

      toggleCollapseAll();
    };

    const handleToggleTreeEvent = (event: Event) => {
      const rootId = (event as CustomEvent<{ rootId?: string }>).detail?.rootId;
      if (!rootId) return;
      toggleTree(rootId);
    };

    const handleVisibilityChange = () => {
      flushInFlightTrees();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener(TOGGLE_TREE_COLLAPSE_EVENT, handleToggleTreeEvent);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener(TOGGLE_TREE_COLLAPSE_EVENT, handleToggleTreeEvent);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      flushInFlightTrees();
      stopAllAnimations();
    };
  }, [flushInFlightTrees, stopAllAnimations, toggleCollapseAll, toggleTree]);

  const moveCollapsedChildren = useCallback(
    (draggedNode: Node) => {
      const rootEntry = collapsedTreesRef.current.get(draggedNode.id);
      if (!rootEntry || rootEntry.phase === 'expanding') return;

      const dx = draggedNode.position.x - rootEntry.lastRootPosition.x;
      const dy = draggedNode.position.y - rootEntry.lastRootPosition.y;
      if (dx === 0 && dy === 0) return;

      const movedChildIds = new Set<string>();
      const stack: string[] = [draggedNode.id];
      const visitedRoots = new Set<string>();

      while (stack.length > 0) {
        const currentRootId = stack.pop()!;
        if (visitedRoots.has(currentRootId)) continue;
        visitedRoots.add(currentRootId);

        const entry = collapsedTreesRef.current.get(currentRootId);
        if (!entry || entry.phase === 'expanding') continue;

        entry.lastRootPosition = {
          x: entry.lastRootPosition.x + dx,
          y: entry.lastRootPosition.y + dy,
        };

        const rootSaved = entry.savedNodes.get(currentRootId);
        if (rootSaved) {
          rootSaved.position = {
            x: rootSaved.position.x + dx,
            y: rootSaved.position.y + dy,
          };
        }

        for (const [childId, target] of entry.targets.entries()) {
          target.from = {
            x: target.from.x + dx,
            y: target.from.y + dy,
          };
          target.to = {
            x: target.to.x + dx,
            y: target.to.y + dy,
          };

          const saved = entry.savedNodes.get(childId);
          if (saved && !saved.isRoot) {
            saved.position = {
              x: saved.position.x + dx,
              y: saved.position.y + dy,
            };
          }

          movedChildIds.add(childId);
          if (collapsedTreesRef.current.has(childId)) {
            stack.push(childId);
          }
        }
      }

      if (movedChildIds.size === 0) return;

      setNodes((nodes) =>
        nodes.map((node) => {
          if (node.id === draggedNode.id || !movedChildIds.has(node.id)) {
            return node;
          }
          return {
            ...node,
            position: {
              x: node.position.x + dx,
              y: node.position.y + dy,
            },
          };
        })
      );
    },
    [setNodes]
  );

  return { toggleTree, toggleCollapse: toggleCollapseAll, moveCollapsedChildren };
}
