import { motion } from 'framer-motion';
import { BookOpen, BoxSelect, Search, StickyNote } from 'lucide-react';
import { useNodeAction } from '../../helpers/create-node';

interface MenuPanelProps {
  handleMainPage: () => void;
  enableShift: () => void;
  isAnyModalOpen: boolean;
  onOpenSearch: () => void;
}

const TOOLBAR_PANEL_CLASS =
  'relative h-fit w-fit border border-b-0 border-neutral-300 dark:border-neutral-700 rounded-t-sm inset-shadow-sm inset-shadow-neutral-300/80 dark:inset-shadow-neutral-950/60 bg-white/65 dark:bg-neutral-900/65 backdrop-blur-md flex items-center p-1 px-2 gap-4 duration-200';

const TOOLBAR_BUTTON_CLASS =
  'size-10 flex items-center justify-center text-neutral-700 dark:text-neutral-300 hover:text-black dark:hover:text-white duration-200 cursor-pointer';

export const MenuPanel = ({
  handleMainPage,
  enableShift,
  isAnyModalOpen,
  onOpenSearch,
}: MenuPanelProps) => {
  const { createNewNode } = useNodeAction();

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
      className="w-fit h-fit flex items-end"
      animate={{ y: isAnyModalOpen ? 80 : 0 }}
      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
    >
      <div className={TOOLBAR_PANEL_CLASS}>
        <div className="size-10 flex items-center justify-center">
          <img src="/Logo.svg" alt="logo" className="size-6 opacity-80 dark:invert" />
        </div>
        <button
          type="button"
          aria-label="Open Wikipedia Main Page"
          title="Open Wikipedia Main Page"
          className={TOOLBAR_BUTTON_CLASS}
          onClick={handleMainPage}
        >
          <BookOpen className="size-6" strokeWidth={1.5} />
        </button>
        <div className="border-l border-l-neutral-300 dark:border-l-neutral-800 size-1 h-9" />
        <button
          type="button"
          aria-label="Search Wikipedia"
          title="Search Wikipedia"
          className={TOOLBAR_BUTTON_CLASS}
          onClick={onOpenSearch}
        >
          <Search className="size-6" strokeWidth={1.5} />
        </button>
        <button
          type="button"
          aria-label="Add sticky note"
          title="Add sticky note"
          className={TOOLBAR_BUTTON_CLASS}
          onClick={createNoteNode}
        >
          <StickyNote className="size-6" strokeWidth={1.5} />
        </button>
        <button
          type="button"
          id="enable-shift"
          aria-label="Enable box selection"
          title="Enable box selection"
          className={TOOLBAR_BUTTON_CLASS}
          onClick={enableShift}
        >
          <BoxSelect className="size-6" strokeWidth={1.5} />
        </button>
      </div>
    </motion.div>
  );
};
