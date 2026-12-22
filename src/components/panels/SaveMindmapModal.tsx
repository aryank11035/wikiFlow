import { useReactFlow, type ReactFlowJsonObject } from '@xyflow/react';
import { Save } from 'lucide-react';
import { useState } from 'react';
import {
  formatDefaultMindmapTitle,
  saveMindmap,
} from '../../helpers/mindmap-storage';
import type { WikiFlowEdge, WikiFlowNode } from '../../types/flow';
import { BlurModal } from './BlurModal';

interface SaveMindmapModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved?: (title: string) => void;
}

export const SaveMindmapModal = ({
  isOpen,
  onClose,
  onSaved,
}: SaveMindmapModalProps) => {
  return (
    <BlurModal
      isOpen={isOpen}
      onClose={onClose}
      title="Save mindmap"
      icon={<Save className="size-5" strokeWidth={1.5} />}
    >
      <SaveMindmapModalContent onClose={onClose} onSaved={onSaved} />
    </BlurModal>
  );
};

const SaveMindmapModalContent = ({
  onClose,
  onSaved,
}: {
  onClose: () => void;
  onSaved?: (title: string) => void;
}) => {
  const { toObject } = useReactFlow<WikiFlowNode, WikiFlowEdge>();
  const [snapshot] = useState<ReactFlowJsonObject<WikiFlowNode, WikiFlowEdge>>(
    () => toObject()
  );
  const [defaultTitle] = useState(() => formatDefaultMindmapTitle());
  const [title, setTitle] = useState(defaultTitle);
  const [error, setError] = useState<string | null>(null);

  const localFileCount = snapshot.nodes.filter(
    (node) =>
      (node.type === 'uploadNode' && node.data?.pdf instanceof File) ||
      (node.type === 'videoNode' && node.data?.video?.kind === 'file')
  ).length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { saved } = saveMindmap(title || defaultTitle, snapshot);
      onSaved?.(saved.title);
      onClose();
    } catch {
      setError('Could not save mindmap (browser storage may be full).');
    }
  };

  return (
    <>
      <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-3">
        {snapshot.nodes.length}{' '}
        {snapshot.nodes.length === 1 ? 'node' : 'nodes'} ·{' '}
        {snapshot.edges.length}{' '}
        {snapshot.edges.length === 1 ? 'connection' : 'connections'}
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <input
          type="text"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (error) setError(null);
          }}
          onFocus={(e) => e.target.select()}
          placeholder={defaultTitle}
          autoFocus
          className="w-full border border-neutral-300 dark:border-neutral-700 focus:border-neutral-500 dark:focus:border-neutral-500 rounded-sm px-3 py-2 text-sm outline-none bg-white/80 dark:bg-neutral-800/80 text-neutral-800 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500"
        />

        {localFileCount > 0 && (
          <p className="text-xs text-amber-600 dark:text-amber-400">
            {localFileCount} local{' '}
            {localFileCount === 1 ? 'file node' : 'file nodes'} (PDF/computer
            video) will be skipped since temporary storage cannot save local
            files.
          </p>
        )}

        {error && (
          <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
        )}

        <div className="flex justify-end gap-2 mt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 text-sm text-neutral-600 dark:text-neutral-300 hover:text-black dark:hover:text-white border border-neutral-300 dark:border-neutral-700 rounded-sm duration-200 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-1.5 text-sm font-medium text-white bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 hover:bg-black dark:hover:bg-white rounded-sm duration-200 cursor-pointer"
          >
            Save
          </button>
        </div>
      </form>
    </>
  );
};
