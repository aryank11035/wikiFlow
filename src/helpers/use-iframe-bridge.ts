import { useEffect, type Dispatch, type MutableRefObject, type SetStateAction } from 'react';
import { API_ORIGIN } from '../config';
import type { CreateNodeOptions, WikiFlowEdge, WikiFlowNode } from '../types/flow';

interface UseIframeBridgeOptions {
  nodesRef: MutableRefObject<WikiFlowNode[]>;
  createNewNode: (options: CreateNodeOptions) => void;
  setEdges: Dispatch<SetStateAction<WikiFlowEdge[]>>;
}

/**
 * Listens for link and image click events forwarded from proxied Wikipedia iframes
 * and spawns connected nodes on the canvas.
 */
export function useIframeBridge({
  nodesRef,
  createNewNode,
  setEdges,
}: UseIframeBridgeOptions) {
  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      if (e.origin !== API_ORIGIN) return;
      if (!e.data || typeof e.data !== 'object') return;

      const { type, sourceNodeId } = e.data as {
        type?: string;
        sourceNodeId?: string;
        title?: string;
        src?: string;
      };
      if (!sourceNodeId) return;

      const sourceNode = nodesRef.current.find((n) => n.id === sourceNodeId);
      if (!sourceNode) return;

      if (type === 'WIKI_LINK_CLICKED' && typeof e.data.title === 'string') {
        const title = e.data.title;
        const newNodeId = `title-${title.replace(/\s+/g, '-')}-${Date.now()}`;
        const newPosition = {
          x: !sourceNodeId.includes('title')
            ? sourceNode.position.x + 1200
            : sourceNode.position.x + 100,
          y: sourceNode.position.y,
        };

        createNewNode({
          id: newNodeId,
          position: newPosition,
          label: title,
          type: 'titlePageNode',
          title,
        });
        setEdges((eds) => [
          ...eds,
          {
            id: `${sourceNodeId}-${newNodeId}`,
            source: sourceNodeId,
            sourceHandle: 'right-source',
            target: newNodeId,
            targetHandle: 'left-target',
            type: 'customEdge',
          },
        ]);
      }

      if (type === 'WIKI_IMG_CLICKED' && typeof e.data.src === 'string') {
        const src = e.data.src;
        const newNodeId = `img-${src}-${Date.now()}`;
        const newPosition = {
          x: !sourceNodeId.includes('title')
            ? sourceNode.position.x + 1200
            : sourceNode.position.x + 800,
          y: sourceNode.position.y,
        };

        createNewNode({
          id: newNodeId,
          position: newPosition,
          label: src,
          type: 'imagePageNode',
          title: src,
        });
        setEdges((eds) => [
          ...eds,
          {
            id: `${sourceNodeId}-${newNodeId}`,
            source: sourceNodeId,
            sourceHandle: 'right-source',
            target: newNodeId,
            targetHandle: 'left-target',
            type: 'customEdge',
          },
        ]);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, [createNewNode, nodesRef, setEdges]);
}
