import { useCallback } from 'react';
import { useReactFlow } from '@xyflow/react';
import { StickyNote } from 'lucide-react';
import { useNodeAction } from '../../helpers/create-node';

const NOTE_WIDTH = 240;
const NOTE_HEIGHT = 150;
const NOTE_GAP_X = 80;
const NOTE_GAP_Y = 30;

interface AddNoteButtonProps {
  sourceNodeId: string;
  getCurrentTime?: () => number;
}

export const AddNoteButton = ({
  sourceNodeId,
  getCurrentTime,
}: AddNoteButtonProps) => {
  const { getNode, getEdges, setEdges } = useReactFlow();
  const { createNewNode } = useNodeAction();

  const handleAddNote = useCallback(() => {
    const currentNode = getNode(sourceNodeId);
    const baseX = currentNode?.position.x ?? 0;
    const baseY = currentNode?.position.y ?? 0;

    // Count existing notes created to the left of this video so new ones stack cleanly
    const existingLeftNotes = getEdges().filter(
      (edge) =>
        edge.source === sourceNodeId &&
        edge.sourceHandle === 'left-source' &&
        edge.target.startsWith('stickyNode-')
    ).length;

    const noteId = `stickyNode-${Date.now()}`;
    const seconds = Math.max(0, Math.floor(getCurrentTime?.() ?? 0));

    createNewNode({
      id: noteId,
      position: {
        x: baseX - NOTE_WIDTH - NOTE_GAP_X,
        y: baseY + existingLeftNotes * (NOTE_HEIGHT + NOTE_GAP_Y + 32),
      },
      label: 'stickyNode',
      type: 'stickyNode',
      title: 'stickyNode',
      style: { width: NOTE_WIDTH, height: NOTE_HEIGHT },
      extraData: {
        text: '',
        timestamp: {
          seconds,
          videoNodeId: sourceNodeId,
        },
      },
    });

    setEdges((edges) => [
      ...edges,
      {
        id: `${sourceNodeId}-${noteId}`,
        source: sourceNodeId,
        sourceHandle: 'left-source',
        target: noteId,
        targetHandle: 'right-target',
        type: 'customEdge',
      },
    ]);
  }, [createNewNode, getCurrentTime, getEdges, getNode, setEdges, sourceNodeId]);

  return (
    <button
      type="button"
      onClick={handleAddNote}
      aria-label="Add a note"
      title="Add a note"
      className="flex items-center justify-center text-neutral-700 dark:text-neutral-300 hover:text-black dark:hover:text-white duration-200 cursor-pointer"
    >
      <StickyNote className="size-4" strokeWidth={1.5} />
    </button>
  );
};
