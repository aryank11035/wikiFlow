import { NodeResizeControl, useReactFlow } from '@xyflow/react';
import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { Play, X } from 'lucide-react';
import { AnimatedNodePanel } from '../panels/AnimatedNodePanel';
import { NodeHandles } from './NodeHandles';
import { useDeleteNode } from '../../helpers/delete-node';
import { fitFontSizeToContainer } from '../../helpers/fit-font-size';
import {
  formatTimestamp,
  VIDEO_SEEK_EVENT,
  type VideoTimestamp,
} from '../../helpers/video-utils';

interface StickyNodeData {
  text?: string;
  timestamp?: VideoTimestamp;
  isCollapsed?: boolean;
}

export const StickyNode = memo(
  ({ data, id }: { data: StickyNodeData; id: string }) => {
    const deleteNode = useDeleteNode();
    const { updateNodeData } = useReactFlow();

    const [hover, setHover] = useState(false);
    const [stickyInput, setStickyInput] = useState<string>(data?.text ?? '');
    const [isEditing, setIsEditing] = useState(false);
    const [fontSize, setFontSize] = useState(14);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    const recomputeFontSize = useCallback(() => {
      const container = containerRef.current;
      if (!textareaRef.current || !container) return;

      const nextSize = fitFontSizeToContainer({
        text: stickyInput,
        containerWidth: container.clientWidth,
        containerHeight: container.clientHeight,
      });
      setFontSize(nextSize);
    }, [stickyInput]);

    useEffect(() => {
      recomputeFontSize();
    }, [recomputeFontSize]);

    const handleDoubleClick = () => {
      setIsEditing(true);
      setTimeout(() => {
        textareaRef.current?.focus();
      }, 0);
    };

    const handleBlur = () => {
      setIsEditing(false);
    };

    const handleTimestampClick = () => {
      if (!data?.timestamp) return;
      window.dispatchEvent(
        new CustomEvent(VIDEO_SEEK_EVENT, {
          detail: {
            videoNodeId: data.timestamp.videoNodeId,
            seconds: data.timestamp.seconds,
          },
        })
      );
    };

    return (
      <>
        <NodeResizeControl
          style={{ background: 'transparent' }}
          minWidth={150}
          minHeight={100}
          maxHeight={300}
          maxWidth={280}
          onResize={recomputeFontSize}
        />

        <NodeHandles hover={hover} wrapSourceHandles />

        <div
          aria-hidden="true"
          className="absolute inset-0 z-0 pointer-events-none shadow-xl rounded-xs"
        />

        <div
          ref={containerRef}
          className="absolute inset-0 z-20 bg-yellow-200 w-full h-full text-neutral-600 font-semibold flex flex-col border border-yellow-500/50 rounded-xs"
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
          onDoubleClick={handleDoubleClick}
        >
          <button
            type="button"
            aria-label="Delete note"
            onClick={() => deleteNode(id)}
            className="text-yellow-500/50 p-1 text-center flex items-center justify-center hover:text-yellow-600 duration-300 cursor-pointer w-fit self-end h-fit"
          >
            <X size={15} />
          </button>
          <textarea
            ref={textareaRef}
            readOnly={!isEditing}
            placeholder="write something.."
            style={{ fontSize: `${fontSize}px`, lineHeight: '1.4' }}
            className={`grow p-2 outline-0 border-0 bg-transparent overflow-hidden resize-none w-full placeholder:text-sm ${
              !isEditing ? 'pointer-events-none' : ''
            }`}
            onChange={(e) => {
              const nextValue = e.target.value;
              setStickyInput(nextValue);
              updateNodeData(id, { text: nextValue });
            }}
            value={stickyInput}
            onBlur={handleBlur}
          />
        </div>

        {data?.timestamp && (
          <AnimatedNodePanel
            side="bottom"
            visible={!data.isCollapsed}
            offset={44}
            className="absolute left-0 top-full mt-2 z-10 h-fit w-fit"
          >
            <button
              type="button"
              onClick={handleTimestampClick}
              aria-label={`Jump to ${formatTimestamp(data.timestamp.seconds)}`}
              title={`Jump to ${formatTimestamp(data.timestamp.seconds)}`}
              className="flex items-center px-2.5 py-1 gap-1.5 text-xs font-medium text-neutral-700 dark:text-neutral-200 hover:text-black dark:hover:text-white duration-200 cursor-pointer"
            >
              <Play className="size-3" strokeWidth={2} />
              <span>{formatTimestamp(data.timestamp.seconds)}</span>
            </button>
          </AnimatedNodePanel>
        )}
      </>
    );
  }
);
