import { NodeResizeControl, useReactFlow } from '@xyflow/react';
import { memo, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Play, StickyNote, X } from 'lucide-react';
import { AnimatedNodePanel } from '../panels/AnimatedNodePanel';
import { NodeActionPanelContext } from '../panels/NodeSidePanel';
import { NodeHandles } from './NodeHandles';
import { useDeleteNode } from '../../helpers/delete-node';
import { fitFontSizeToContainer } from '../../helpers/fit-font-size';
import { playSfx } from '../../helpers/sfx';
import {
  formatTimestamp,
  VIDEO_SEEK_EVENT,
  type VideoTimestamp,
} from '../../helpers/video-utils';

const STICKY_COLORS = [
  {
    id: 'yellow',
    label: 'Yellow',
    bgClass: 'bg-yellow-200',
    borderClass: 'border-yellow-500/50',
    closeClass: 'text-yellow-600/60 hover:text-yellow-700',
    swatchFill: '#fde047',
    swatchStroke: '#ca8a04',
  },
  {
    id: 'pink',
    label: 'Pink',
    bgClass: 'bg-pink-200',
    borderClass: 'border-pink-400/60',
    closeClass: 'text-pink-600/60 hover:text-pink-700',
    swatchFill: '#f9a8d4',
    swatchStroke: '#db2777',
  },
  {
    id: 'blue',
    label: 'Blue',
    bgClass: 'bg-sky-200',
    borderClass: 'border-sky-400/60',
    closeClass: 'text-sky-600/60 hover:text-sky-700',
    swatchFill: '#7dd3fc',
    swatchStroke: '#0284c7',
  },
  {
    id: 'green',
    label: 'Green',
    bgClass: 'bg-emerald-200',
    borderClass: 'border-emerald-400/60',
    closeClass: 'text-emerald-600/60 hover:text-emerald-700',
    swatchFill: '#6ee7b7',
    swatchStroke: '#059669',
  },
  {
    id: 'purple',
    label: 'Purple',
    bgClass: 'bg-violet-200',
    borderClass: 'border-violet-400/60',
    closeClass: 'text-violet-600/60 hover:text-violet-700',
    swatchFill: '#c4b5fd',
    swatchStroke: '#7c3aed',
  },
  {
    id: 'orange',
    label: 'Orange',
    bgClass: 'bg-orange-200',
    borderClass: 'border-orange-400/60',
    closeClass: 'text-orange-600/60 hover:text-orange-700',
    swatchFill: '#fdba74',
    swatchStroke: '#ea580c',
  },
  {
    id: 'gray',
    label: 'Gray',
    bgClass: 'bg-neutral-200',
    borderClass: 'border-neutral-400/70',
    closeClass: 'text-neutral-600/70 hover:text-neutral-800',
    swatchFill: '#d4d4d4',
    swatchStroke: '#525252',
  },
] as const;

type StickyColorId = (typeof STICKY_COLORS)[number]['id'];

interface StickyNodeData {
  text?: string;
  color?: string;
  timestamp?: VideoTimestamp;
  isCollapsed?: boolean;
}

export const StickyNode = memo(
  ({ data, id }: { data: StickyNodeData; id: string }) => {
    const deleteNode = useDeleteNode();
    const { updateNodeData } = useReactFlow();
    const { activeNodeId } = useContext(NodeActionPanelContext);

    const [hover, setHover] = useState(false);
    const [stickyInput, setStickyInput] = useState<string>(data?.text ?? '');
    const [isEditing, setIsEditing] = useState(false);
    const [fontSize, setFontSize] = useState(14);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    const showColorPanel = activeNodeId === id && !data?.isCollapsed;

    const activeColor =
      STICKY_COLORS.find((c) => c.id === data?.color) ?? STICKY_COLORS[0];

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

    const handleColorChange = (colorId: StickyColorId) => {
      if (colorId === activeColor.id) return;
      playSfx('click');
      updateNodeData(id, { color: colorId });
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
      <div className="relative w-full h-full">
        {/* Shadow sits below both panels and note body */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-0 pointer-events-none shadow-xl rounded-xs"
        />

        {/* Note body always renders above bottom edge panels */}
        <div className="relative z-20 w-full h-full">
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
            ref={containerRef}
            className={`absolute inset-0 z-10 ${activeColor.bgClass} w-full h-full text-neutral-700 font-semibold flex flex-col border ${activeColor.borderClass} rounded-xs transition-colors duration-200`}
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
            onDoubleClick={handleDoubleClick}
          >
            <button
              type="button"
              aria-label="Delete note"
              onClick={() => deleteNode(id)}
              className={`${activeColor.closeClass} p-1 text-center flex items-center justify-center duration-200 cursor-pointer w-fit self-end h-fit`}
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
        </div>

        {data?.timestamp && (
          <div className="absolute left-0 top-full mt-2 z-10 pointer-events-none">
            <AnimatedNodePanel
              side="bottom"
              visible={!data.isCollapsed}
              offset={44}
              className="h-fit w-fit"
            >
              <button
                type="button"
                onClick={handleTimestampClick}
                aria-label={`Jump to ${formatTimestamp(data.timestamp.seconds)}`}
                title={`Jump to ${formatTimestamp(data.timestamp.seconds)}`}
                className="flex items-center px-2.5 py-1 gap-1.5 text-xs font-medium whitespace-nowrap text-neutral-700 dark:text-neutral-200 hover:text-black dark:hover:text-white duration-200 cursor-pointer"
              >
                <Play className="size-3" strokeWidth={2} />
                <span>{formatTimestamp(data.timestamp.seconds)}</span>
              </button>
            </AnimatedNodePanel>
          </div>
        )}

        <div
          className={`absolute left-1/2 -translate-x-1/2 top-full z-10 pointer-events-none ${
            data?.timestamp ? 'mt-10' : 'mt-2'
          }`}
        >
          <AnimatedNodePanel
            side="bottom"
            visible={showColorPanel}
            offset={data?.timestamp ? 76 : 44}
            className="h-fit w-fit flex items-center gap-1.5 px-2 py-1"
          >
            {STICKY_COLORS.map((swatch) => {
              const isSelected = swatch.id === activeColor.id;
              return (
                <button
                  key={swatch.id}
                  type="button"
                  aria-label={`Set note color to ${swatch.label}`}
                  aria-pressed={isSelected}
                  title={swatch.label}
                  onClick={() => handleColorChange(swatch.id)}
                  className={`flex items-center justify-center rounded-xs cursor-pointer transition-transform duration-150 ${
                    isSelected
                      ? 'scale-120'
                      : 'opacity-85 hover:opacity-100 hover:scale-110'
                  }`}
                >
                  <StickyNote
                    className="size-3.5"
                    fill={swatch.swatchFill}
                    stroke={swatch.swatchStroke}
                    strokeWidth={1.5}
                  />
                </button>
              );
            })}
          </AnimatedNodePanel>
        </div>
      </div>
    );
  }
);
