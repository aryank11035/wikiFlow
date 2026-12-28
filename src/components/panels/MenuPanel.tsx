import { motion } from 'framer-motion';
import {
  BookOpen,
  Circle,
  RectangleHorizontal,
  Search,
  Shapes,
  Square,
  StickyNote,
  Triangle,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNodeAction } from '../../helpers/create-node';
import { playSfx } from '../../helpers/sfx';
import type { ShapeKind } from '../../types/flow';
import { ClippedNodePanel } from './ClippedNodePanel';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';

interface MenuPanelProps {
  handleMainPage: () => void;
  isAnyModalOpen: boolean;
  onOpenSearch: () => void;
  onSelectShape: (kind: ShapeKind) => void;
}

const TOOLBAR_PANEL_CLASS =
  'relative h-fit w-fit border border-b-0 border-neutral-300 dark:border-neutral-700 rounded-t-sm inset-shadow-sm inset-shadow-neutral-300/80 dark:inset-shadow-neutral-950/60 bg-white/65 dark:bg-neutral-900/65 backdrop-blur-md flex items-center p-1 px-1.5 min-[1600px]:px-2 gap-2 min-[1600px]:gap-4 duration-200';

const TOOLBAR_BUTTON_CLASS =
  'size-8 min-[1600px]:size-10 flex items-center justify-center text-neutral-700 dark:text-neutral-300 hover:text-black dark:hover:text-white duration-200 cursor-pointer';

const SHAPE_OPTIONS: ReadonlyArray<{
  kind: ShapeKind;
  label: string;
  icon: typeof Square;
}> = [
  { kind: 'square', label: 'Square', icon: Square },
  { kind: 'rectangle', label: 'Rectangle', icon: RectangleHorizontal },
  { kind: 'circle', label: 'Circle', icon: Circle },
  { kind: 'triangle', label: 'Triangle', icon: Triangle },
];

export const MenuPanel = ({
  handleMainPage,
  isAnyModalOpen,
  onOpenSearch,
  onSelectShape,
}: MenuPanelProps) => {
  const { createNewNode } = useNodeAction();
  const [isShapesOpen, setIsShapesOpen] = useState(false);
  const shapesWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isShapesOpen) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (!shapesWrapRef.current?.contains(e.target as Node)) {
        setIsShapesOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsShapesOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isShapesOpen]);

  const createNoteNode = () => {
    createNewNode({
      id: `stickNode-${Date.now()}`,
      position: { x: 600, y: 100 },
      label: 'stickyNode',
      type: 'stickyNode',
      title: 'stickyNode',
      style: { width: 240, height: 150 },
    });
  };

  return (
    <motion.div
      ref={shapesWrapRef}
      className="relative w-fit h-fit flex items-end"
      animate={{ y: isAnyModalOpen ? 80 : 0 }}
      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
    >
      <ClippedNodePanel
        side="top"
        visible={isShapesOpen && !isAnyModalOpen}
        offset={80}
        duration={0.4}
        containerClassName="absolute bottom-full right-0 z-0"
        className="h-fit w-fit flex items-center p-1 gap-1"
      >
        {SHAPE_OPTIONS.map(({ kind, label, icon: Icon }) => (
          <Tooltip key={kind}>
            <TooltipTrigger asChild>
              <button
                type="button"
                aria-label={label}
                onClick={() => {
                  playSfx('click');
                  setIsShapesOpen(false);
                  onSelectShape(kind);
                }}
                className="size-7 min-[1600px]:size-8 flex items-center justify-center rounded-xs text-neutral-700 dark:text-neutral-300 hover:text-black dark:hover:text-white hover:bg-neutral-200/70 dark:hover:bg-neutral-700/60 duration-150 cursor-pointer"
              >
                <Icon className="size-4 min-[1600px]:size-5" strokeWidth={1.5} />
              </button>
            </TooltipTrigger>
            <TooltipContent side="top">{label}</TooltipContent>
          </Tooltip>
        ))}
      </ClippedNodePanel>

      <div className={`${TOOLBAR_PANEL_CLASS} z-10`}>
        <div className="size-8 min-[1600px]:size-10 flex items-center justify-center">
          <img
            src="/Logo.svg"
            alt="logo"
            className="size-5 min-[1600px]:size-6 opacity-80 dark:invert"
          />
        </div>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              aria-label="Open Wikipedia Main Page"
              className={TOOLBAR_BUTTON_CLASS}
              onClick={handleMainPage}
            >
              <BookOpen className="size-5 min-[1600px]:size-6" strokeWidth={1.5} />
            </button>
          </TooltipTrigger>
          <TooltipContent side="top">Open Wikipedia Main Page</TooltipContent>
        </Tooltip>
        <div className="border-l border-l-neutral-300 dark:border-l-neutral-800 size-1 h-7 min-[1600px]:h-9" />
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              aria-label="Search Wikipedia"
              className={TOOLBAR_BUTTON_CLASS}
              onClick={onOpenSearch}
            >
              <Search className="size-5 min-[1600px]:size-6" strokeWidth={1.5} />
            </button>
          </TooltipTrigger>
          <TooltipContent side="top">Search Wikipedia</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              aria-label="Add sticky note"
              className={TOOLBAR_BUTTON_CLASS}
              onClick={createNoteNode}
            >
              <StickyNote className="size-5 min-[1600px]:size-6" strokeWidth={1.5} />
            </button>
          </TooltipTrigger>
          <TooltipContent side="top">Add sticky note</TooltipContent>
        </Tooltip>
        <Tooltip open={isShapesOpen ? false : undefined}>
          <TooltipTrigger asChild>
            <button
              type="button"
              aria-label="Create shape"
              onClick={() => {
                playSfx('click');
                setIsShapesOpen((prev) => !prev);
              }}
              className={TOOLBAR_BUTTON_CLASS}
            >
              <Shapes className="size-5 min-[1600px]:size-6" strokeWidth={1.5} />
            </button>
          </TooltipTrigger>
          <TooltipContent side="top">Create shape</TooltipContent>
        </Tooltip>
      </div>
    </motion.div>
  );
};
