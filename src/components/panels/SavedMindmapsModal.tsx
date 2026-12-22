import { useReactFlow } from '@xyflow/react';
import { FolderOpen, Trash2 } from 'lucide-react';
import { useState } from 'react';
import {
  deleteSavedMindmap,
  formatDefaultMindmapTitle,
  loadSavedMindmaps,
  type SavedMindmap,
} from '../../helpers/mindmap-storage';
import { playSfx } from '../../helpers/sfx';
import type { WikiFlowEdge, WikiFlowNode } from '../../types/flow';
import { BlurModal } from './BlurModal';

interface SavedMindmapsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SavedMindmapsModal = ({
  isOpen,
  onClose,
}: SavedMindmapsModalProps) => {
  return (
    <BlurModal
      isOpen={isOpen}
      onClose={onClose}
      title="Saved mindmaps"
      icon={<FolderOpen className="size-5" strokeWidth={1.5} />}
      className="max-w-lg max-h-[80vh] flex flex-col"
    >
      <SavedMindmapsModalContent onClose={onClose} />
    </BlurModal>
  );
};

const SavedMindmapsModalContent = ({ onClose }: { onClose: () => void }) => {
  const { setNodes, setEdges, setViewport, fitView } = useReactFlow<
    WikiFlowNode,
    WikiFlowEdge
  >();
  const [mindmaps, setMindmaps] = useState<SavedMindmap[]>(() =>
    loadSavedMindmaps()
  );

  const handleOpenMindmap = (map: SavedMindmap) => {
    const { nodes = [], edges = [], viewport } = map.flow;
    setNodes(nodes);
    setEdges(edges);

    if (viewport) {
      setViewport(viewport, { duration: 300 });
    } else {
      requestAnimationFrame(() => fitView({ duration: 300 }));
    }

    onClose();
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    playSfx('delete');
    setMindmaps(deleteSavedMindmap(id));
  };

  if (mindmaps.length === 0) {
    return (
      <div className="py-12 text-center text-sm text-neutral-500 dark:text-neutral-400 border border-dashed border-neutral-300 dark:border-neutral-700 rounded-sm">
        No saved mindmaps yet. Click the Save button on the menu bar to save
        your current canvas.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2 overflow-y-auto pr-1 no-scrollbar">
      {mindmaps.map((map) => (
        <div
          key={map.id}
          role="button"
          tabIndex={0}
          onClick={() => handleOpenMindmap(map)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleOpenMindmap(map);
            }
          }}
          className="flex items-center justify-between gap-3 px-3 py-2.5 border border-neutral-300 dark:border-neutral-700 rounded-sm bg-white/70 dark:bg-neutral-800/60 hover:bg-white dark:hover:bg-neutral-800 hover:border-neutral-500 dark:hover:border-neutral-500 duration-200 cursor-pointer"
        >
          <div className="min-w-0">
            <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 truncate">
              {map.title}
            </p>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {formatDefaultMindmapTitle(new Date(map.savedAt))} ·{' '}
              {map.flow.nodes.length}{' '}
              {map.flow.nodes.length === 1 ? 'node' : 'nodes'} ·{' '}
              {map.flow.edges.length}{' '}
              {map.flow.edges.length === 1 ? 'link' : 'links'}
            </p>
          </div>
          <button
            type="button"
            aria-label={`Delete ${map.title}`}
            title="Delete"
            onClick={(e) => handleDelete(e, map.id)}
            className="p-1 text-neutral-700 dark:text-neutral-300 hover:text-red-600 dark:hover:text-red-400 duration-200 cursor-pointer shrink-0"
          >
            <Trash2 className="size-4" strokeWidth={1.5} />
          </button>
        </div>
      ))}
    </div>
  );
};
