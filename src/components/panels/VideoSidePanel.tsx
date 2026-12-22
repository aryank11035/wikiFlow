import { useCallback } from 'react';
import { useReactFlow } from '@xyflow/react';
import { Copy, Layers, Trash2, UnfoldHorizontal } from 'lucide-react';
import { useNodeAction } from '../../helpers/create-node';
import { useDeleteNode } from '../../helpers/delete-node';
import { TOGGLE_TREE_COLLAPSE_EVENT } from '../../helpers/use-collapse-nodes';
import type { WikiFlowNodeData, WikiFlowNodeType } from '../../types/flow';
import { AnimatedNodePanel } from './AnimatedNodePanel';

interface VideoSidePanelProps {
  nodeId: string;
  visible?: boolean;
  isTreeCollapsed?: boolean;
}

export const VideoSidePanel = ({
  nodeId,
  visible = true,
  isTreeCollapsed = false,
}: VideoSidePanelProps) => {
  const { getNode } = useReactFlow();
  const { createNewNode } = useNodeAction();
  const deleteNode = useDeleteNode();

  const handleToggleTree = useCallback(() => {
    window.dispatchEvent(
      new CustomEvent(TOGGLE_TREE_COLLAPSE_EVENT, {
        detail: { rootId: nodeId },
      })
    );
  }, [nodeId]);

  const handleDuplicate = useCallback(() => {
    const currentNode = getNode(nodeId);
    if (!currentNode) return;

    const rawData = (currentNode.data as Partial<WikiFlowNodeData>) ?? {};
    const restData: Partial<WikiFlowNodeData> = { ...rawData };
    delete restData.isCollapsed;
    delete restData.isTreeCollapsed;

    createNewNode({
      id: `video-${Date.now()}`,
      position: {
        x: currentNode.position.x + 60,
        y: currentNode.position.y + 60,
      },
      label: restData.label || 'videoNode',
      type: (currentNode.type as WikiFlowNodeType) || 'videoNode',
      title: restData.data || undefined,
      extraData: restData,
    });
  }, [createNewNode, getNode, nodeId]);

  const handleDelete = useCallback(() => {
    deleteNode(nodeId);
  }, [deleteNode, nodeId]);

  return (
    <AnimatedNodePanel
      side="left"
      visible={visible}
      offset={28}
      className="absolute right-full mr-2 top-0 z-0 h-fit w-fit flex flex-col items-center p-2 px-1.5 gap-2"
    >
      <button
        type="button"
        onClick={handleToggleTree}
        aria-label={isTreeCollapsed ? 'Unstack tree' : 'Stack tree'}
        title={isTreeCollapsed ? 'Unstack tree' : 'Stack tree'}
        className="flex items-center justify-center text-neutral-700 dark:text-neutral-300 hover:text-black dark:hover:text-white duration-200 cursor-pointer"
      >
        {isTreeCollapsed ? (
          <UnfoldHorizontal className="size-4" strokeWidth={1.75} />
        ) : (
          <Layers className="size-4" strokeWidth={1.75} />
        )}
      </button>

      <div className="border-t border-t-neutral-300 dark:border-t-neutral-700 w-5" />

      <button
        type="button"
        onClick={handleDuplicate}
        aria-label="Duplicate video"
        title="Duplicate"
        className="flex items-center justify-center text-neutral-700 dark:text-neutral-300 hover:text-black dark:hover:text-white duration-200 cursor-pointer"
      >
        <Copy className="size-4" strokeWidth={1.75} />
      </button>

      <div className="border-t border-t-neutral-300 dark:border-t-neutral-700 w-5" />

      <button
        type="button"
        onClick={handleDelete}
        aria-label="Delete video"
        title="Delete"
        className="flex items-center justify-center text-neutral-700 dark:text-neutral-300 hover:text-red-600 dark:hover:text-red-400 duration-200 cursor-pointer"
      >
        <Trash2 className="size-4" strokeWidth={1.75} />
      </button>
    </AnimatedNodePanel>
  );
};
