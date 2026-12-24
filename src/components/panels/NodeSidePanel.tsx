import { createContext, useCallback, useContext } from 'react';
import { useReactFlow } from '@xyflow/react';
import {
  Copy,
  Layers,
  Link2,
  StickyNote,
  Trash2,
  UnfoldHorizontal,
} from 'lucide-react';
import { createNodeId, useNodeAction } from '../../helpers/create-node';
import { useDeleteNode } from '../../helpers/delete-node';
import { playSfx } from '../../helpers/sfx';
import { TOGGLE_TREE_COLLAPSE_EVENT } from '../../helpers/use-collapse-nodes';
import type { WikiFlowNodeData, WikiFlowNodeType } from '../../types/flow';
import { AnimatedNodePanel } from './AnimatedNodePanel';

const NOTE_WIDTH = 240;
const NOTE_HEIGHT = 150;
const NOTE_GAP_X = 80;
const NOTE_GAP_Y = 30;

const ACTION_BUTTON_CLASS =
  'w-full flex items-center gap-1.5 text-[11px] font-medium whitespace-nowrap text-neutral-700 dark:text-neutral-300 hover:text-black dark:hover:text-white duration-200 cursor-pointer';

export const NodeActionPanelContext = createContext<{
  activeNodeId: string | null;
  connectingFromNodeId: string | null;
  closePanel: () => void;
  startConnect: (nodeId: string) => void;
}>({
  activeNodeId: null,
  connectingFromNodeId: null,
  closePanel: () => {},
  startConnect: () => {},
});

interface NodeSidePanelProps {
  nodeId: string;
  visible: boolean;
  canStack?: boolean;
  isTreeCollapsed?: boolean;
  onClose: () => void;
}

export const NodeSidePanel = ({
  nodeId,
  visible,
  canStack = true,
  isTreeCollapsed = false,
  onClose,
}: NodeSidePanelProps) => {
  const { getNode, getEdges, setEdges } = useReactFlow();
  const { createNewNode } = useNodeAction();
  const deleteNode = useDeleteNode();
  const { startConnect } = useContext(NodeActionPanelContext);

  const handleConnect = useCallback(() => {
    playSfx('toggle');
    startConnect(nodeId);
  }, [nodeId, startConnect]);

  const handleToggleTree = useCallback(() => {
    playSfx('toggle');
    window.dispatchEvent(
      new CustomEvent(TOGGLE_TREE_COLLAPSE_EVENT, {
        detail: { rootId: nodeId },
      })
    );
  }, [nodeId]);

  const handleCreateNote = useCallback(() => {
    const currentNode = getNode(nodeId);
    if (!currentNode) return;

    const existingLeftNotes = getEdges().filter(
      (edge) =>
        edge.source === nodeId &&
        edge.sourceHandle === 'left-source' &&
        edge.target.startsWith('stickyNode-')
    ).length;

    const noteId = createNodeId('stickyNode');

    createNewNode({
      id: noteId,
      position: {
        x: currentNode.position.x - NOTE_WIDTH - NOTE_GAP_X,
        y: currentNode.position.y + existingLeftNotes * (NOTE_HEIGHT + NOTE_GAP_Y),
      },
      label: 'stickyNode',
      type: 'stickyNode',
      title: 'stickyNode',
      style: { width: NOTE_WIDTH, height: NOTE_HEIGHT },
      extraData: { text: '' },
    });

    setEdges((edges) => [
      ...edges,
      {
        id: `${nodeId}-${noteId}`,
        source: nodeId,
        sourceHandle: 'left-source',
        target: noteId,
        targetHandle: 'right-target',
        type: 'customEdge',
      },
    ]);

    onClose();
  }, [createNewNode, getEdges, getNode, nodeId, onClose, setEdges]);

  const handleDuplicate = useCallback(() => {
    const currentNode = getNode(nodeId);
    if (!currentNode) return;

    const restData: Partial<WikiFlowNodeData> = {
      ...((currentNode.data as Partial<WikiFlowNodeData>) ?? {}),
    };
    delete restData.isCollapsed;
    delete restData.isTreeCollapsed;
    delete restData.isExiting;

    const nodeType = (currentNode.type as WikiFlowNodeType) || 'stickyNode';
    const width =
      typeof currentNode.style?.width === 'number'
        ? currentNode.style.width
        : undefined;
    const height =
      typeof currentNode.style?.height === 'number'
        ? currentNode.style.height
        : undefined;

    createNewNode({
      id: createNodeId(nodeType),
      position: {
        x: currentNode.position.x + 60,
        y: currentNode.position.y + 60,
      },
      label: restData.label || nodeType,
      type: nodeType,
      title: typeof restData.data === 'string' ? restData.data : undefined,
      style:
        width !== undefined && height !== undefined
          ? { width, height }
          : undefined,
      pdf: restData.pdf,
      extraData: restData,
    });

    onClose();
  }, [createNewNode, getNode, nodeId, onClose]);

  const handleDelete = useCallback(() => {
    deleteNode(nodeId);
    onClose();
  }, [deleteNode, nodeId, onClose]);

  return (
    <AnimatedNodePanel
      side="left"
      visible={visible}
      offset={124}
      className="absolute right-full mr-2 top-0 z-10 h-fit w-28 flex flex-col items-stretch p-1.5 px-2 gap-1.5"
    >
      {canStack && (
        <>
          <button
            type="button"
            onClick={handleToggleTree}
            aria-label={isTreeCollapsed ? 'Unstack tree' : 'Stack tree'}
            title={isTreeCollapsed ? 'Unstack tree' : 'Stack tree'}
            className={ACTION_BUTTON_CLASS}
          >
            {isTreeCollapsed ? (
              <UnfoldHorizontal className="size-3.5 shrink-0" strokeWidth={1.5} />
            ) : (
              <Layers className="size-3.5 shrink-0" strokeWidth={1.5} />
            )}
            <span>{isTreeCollapsed ? 'Unstack tree' : 'Stack tree'}</span>
          </button>

          <div className="border-t border-t-neutral-300 dark:border-t-neutral-700 w-full" />
        </>
      )}

      <button
        type="button"
        onClick={handleConnect}
        aria-label="Connect node"
        title="Connect to another node"
        className={ACTION_BUTTON_CLASS}
      >
        <Link2 className="size-3.5 shrink-0" strokeWidth={1.5} />
        <span>Connect</span>
      </button>

      <div className="border-t border-t-neutral-300 dark:border-t-neutral-700 w-full" />

      <button
        type="button"
        onClick={handleCreateNote}
        aria-label="Create new note"
        title="Create new note"
        className={ACTION_BUTTON_CLASS}
      >
        <StickyNote className="size-3.5 shrink-0" strokeWidth={1.5} />
        <span>New note</span>
      </button>

      <div className="border-t border-t-neutral-300 dark:border-t-neutral-700 w-full" />

      <button
        type="button"
        onClick={handleDuplicate}
        aria-label="Duplicate"
        title="Duplicate"
        className={ACTION_BUTTON_CLASS}
      >
        <Copy className="size-3.5 shrink-0" strokeWidth={1.5} />
        <span>Duplicate</span>
      </button>

      <div className="border-t border-t-neutral-300 dark:border-t-neutral-700 w-full" />

      <button
        type="button"
        onClick={handleDelete}
        aria-label="Delete"
        title="Delete"
        className="w-full flex items-center gap-1.5 text-[11px] font-medium whitespace-nowrap text-neutral-700 dark:text-neutral-300 hover:text-red-600 dark:hover:text-red-400 duration-200 cursor-pointer"
      >
        <Trash2 className="size-3.5 shrink-0" strokeWidth={1.5} />
        <span>Delete</span>
      </button>
    </AnimatedNodePanel>
  );
};
