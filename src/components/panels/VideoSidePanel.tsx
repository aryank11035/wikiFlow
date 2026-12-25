import { useCallback, useContext } from 'react';
import { useReactFlow } from '@xyflow/react';
import { Copy, Layers, Link2, Trash2, UnfoldHorizontal } from 'lucide-react';
import { useNodeAction } from '../../helpers/create-node';
import { useDeleteNode } from '../../helpers/delete-node';
import { playSfx } from '../../helpers/sfx';
import { TOGGLE_TREE_COLLAPSE_EVENT } from '../../helpers/use-collapse-nodes';
import type { WikiFlowNodeData, WikiFlowNodeType } from '../../types/flow';
import { AnimatedNodePanel } from './AnimatedNodePanel';
import { NodeActionPanelContext } from '../provider/node-action-panel-context';

interface VideoSidePanelProps {
  nodeId: string;
  visible?: boolean;
  isTreeCollapsed?: boolean;
  embedded?: boolean;
}

export const VideoSidePanel = ({
  nodeId,
  visible = true,
  isTreeCollapsed = false,
  embedded = false,
}: VideoSidePanelProps) => {
  const { getNode } = useReactFlow();
  const { createNewNode } = useNodeAction();
  const deleteNode = useDeleteNode();
  const { startConnect } = useContext(NodeActionPanelContext);

  const handleConnect = useCallback(() => {
    playSfx('toggle');
    startConnect(nodeId);
  }, [nodeId, startConnect]);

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

  const content = (
    <div className="w-28 flex flex-col items-stretch p-1.5 px-2 gap-1.5">
      <button
        type="button"
        onClick={handleToggleTree}
        aria-label={isTreeCollapsed ? 'Unstack tree' : 'Stack tree'}
        title={isTreeCollapsed ? 'Unstack tree' : 'Stack tree'}
        className="w-full flex items-center gap-1.5 text-[11px] font-medium whitespace-nowrap text-neutral-700 dark:text-neutral-300 hover:text-black dark:hover:text-white duration-200 cursor-pointer"
      >
        {isTreeCollapsed ? (
          <UnfoldHorizontal className="size-3.5 shrink-0" strokeWidth={1.5} />
        ) : (
          <Layers className="size-3.5 shrink-0" strokeWidth={1.5} />
        )}
        <span>{isTreeCollapsed ? 'Unstack tree' : 'Stack tree'}</span>
      </button>

      <div className="border-t border-t-neutral-300 dark:border-t-neutral-700 w-full" />

      <button
        type="button"
        onClick={handleConnect}
        aria-label="Connect node"
        title="Connect to another node"
        className="w-full flex items-center gap-1.5 text-[11px] font-medium whitespace-nowrap text-neutral-700 dark:text-neutral-300 hover:text-black dark:hover:text-white duration-200 cursor-pointer"
      >
        <Link2 className="size-3.5 shrink-0" strokeWidth={1.5} />
        <span>Connect</span>
      </button>

      <div className="border-t border-t-neutral-300 dark:border-t-neutral-700 w-full" />

      <button
        type="button"
        onClick={handleDuplicate}
        aria-label="Duplicate video"
        title="Duplicate"
        className="w-full flex items-center gap-1.5 text-[11px] font-medium whitespace-nowrap text-neutral-700 dark:text-neutral-300 hover:text-black dark:hover:text-white duration-200 cursor-pointer"
      >
        <Copy className="size-3.5 shrink-0" strokeWidth={1.5} />
        <span>Duplicate</span>
      </button>

      <div className="border-t border-t-neutral-300 dark:border-t-neutral-700 w-full" />

      <button
        type="button"
        onClick={handleDelete}
        aria-label="Delete video"
        title="Delete"
        className="w-full flex items-center gap-1.5 text-[11px] font-medium whitespace-nowrap text-neutral-700 dark:text-neutral-300 hover:text-red-600 dark:hover:text-red-400 duration-200 cursor-pointer"
      >
        <Trash2 className="size-3.5 shrink-0" strokeWidth={1.5} />
        <span>Delete</span>
      </button>
    </div>
  );

  if (embedded) {
    return content;
  }

  return (
    <AnimatedNodePanel
      side="left"
      visible={visible}
      offset={124}
      className="absolute right-full mr-2 top-0 z-10 h-fit w-fit"
    >
      {content}
    </AnimatedNodePanel>
  );
};
