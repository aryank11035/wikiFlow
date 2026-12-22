import { useReactFlow, type Edge, type Node } from '@xyflow/react';
import { useCallback, useEffect, useRef } from 'react';
import { playPopSfx } from './pop-sfx';

export const NODE_EXIT_DURATION_MS = 200;

const exitingNodeTimers = new Map<string, ReturnType<typeof setTimeout>>();

function scheduleNodeRemoval(
  ids: string[],
  setNodes: ReturnType<typeof useReactFlow>['setNodes'],
  setEdges: ReturnType<typeof useReactFlow>['setEdges']
) {
  const newIds = ids.filter((id) => !exitingNodeTimers.has(id));
  if (newIds.length === 0) return;

  playPopSfx('exit', newIds.join(','));
  const idSet = new Set(newIds);

  // Trigger scale-out exit animation and fade connected edges
  setNodes((nodes: Node[]) =>
    nodes.map((node) =>
      idSet.has(node.id)
        ? {
            ...node,
            selected: false,
            data: { ...node.data, isExiting: true },
          }
        : node
    )
  );

  setEdges((edges: Edge[]) =>
    edges.map((edge) =>
      idSet.has(edge.source) || idSet.has(edge.target)
        ? {
            ...edge,
            style: {
              ...edge.style,
              opacity: 0,
              transition: `opacity ${NODE_EXIT_DURATION_MS}ms ease-in`,
            },
          }
        : edge
    )
  );

  const timer = setTimeout(() => {
    for (const id of newIds) {
      exitingNodeTimers.delete(id);
    }
    setNodes((nodes: Node[]) => nodes.filter((node) => !idSet.has(node.id)));
    setEdges((edges: Edge[]) =>
      edges.filter((edge) => !idSet.has(edge.source) && !idSet.has(edge.target))
    );
  }, NODE_EXIT_DURATION_MS);

  for (const id of newIds) {
    exitingNodeTimers.set(id, timer);
  }
}

export function useDeleteNode() {
  const { setEdges, setNodes } = useReactFlow();

  return useCallback(
    (id: string) => {
      scheduleNodeRemoval([id], setNodes, setEdges);
    },
    [setEdges, setNodes]
  );
}

export const useDeleteActions = () => {
  const { setEdges, setNodes } = useReactFlow();
  const selectedNodeIdsRef = useRef<string[]>([]);
  const selectedEdgeIdsRef = useRef<string[]>([]);

  // Single keydown listener for the entire component lifecycle
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Delete') return;

      const nodeIds = selectedNodeIdsRef.current;
      const edgeIds = selectedEdgeIdsRef.current;

      if (edgeIds.length > 0) {
        const edgeIdSet = new Set(edgeIds);
        setEdges((prevEdges) =>
          prevEdges.filter((edge) => !edgeIdSet.has(edge.id))
        );
        selectedEdgeIdsRef.current = [];
      }

      if (nodeIds.length > 0) {
        scheduleNodeRemoval(nodeIds, setNodes, setEdges);
        selectedNodeIdsRef.current = [];
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [setEdges, setNodes]);

  const deleteEdge = useCallback((ids: string[]) => {
    selectedEdgeIdsRef.current = ids;
  }, []);

  const deleteNode = useCallback((ids: string[]) => {
    selectedNodeIdsRef.current = ids;
  }, []);

  return { deleteEdge, deleteNode };
};
