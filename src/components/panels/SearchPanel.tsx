import { AnimatePresence, motion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { createNodeId, useNodeAction } from '../../helpers/create-node';
import { BlurBackdrop } from './BlurModal';

interface WikiSearchResult {
  title: string;
  description?: string;
}

interface SearchPanelProps {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
}

export const SearchPanel = ({ isOpen, onOpen, onClose }: SearchPanelProps) => {
  const [search, setSearch] = useState('');
  const [searchedTitle, setSearchedTitle] = useState<WikiSearchResult[] | undefined>();
  const inputRef = useRef<HTMLInputElement>(null);
  const { createNewNode } = useNodeAction();

  useEffect(() => {
    if (!isOpen) return;

    inputRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    const query = search.trim();
    if (query.length < 2) return;

    const controller = new AbortController();
    const handler = setTimeout(async () => {
      try {
        const response = await fetch(
          `https://api.wikimedia.org/core/v1/wikipedia/en/search/title?q=${encodeURIComponent(query)}&limit=10`,
          { signal: controller.signal }
        );

        if (!response.ok) return;
        const json = (await response.json()) as { pages?: WikiSearchResult[] };
        setSearchedTitle(json.pages ?? undefined);
      } catch {
        // Ignore aborted or failed lookup requests
      }
    }, 100);

    return () => {
      clearTimeout(handler);
      controller.abort();
    };
  }, [search]);

  const onTitleClick = (title: string) => {
    setSearch('');
    setSearchedTitle(undefined);
    createNewNode({
      id: createNodeId(`title-${title.replace(/\s+/g, '-')}`),
      position: { x: 600, y: 100 },
      label: title,
      type: 'titlePageNode',
      title,
    });
    onClose();
  };

  const searchBox = (
    <div
      className="flex flex-col items-center"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="relative h-10 min-[1600px]:h-12 w-105 min-[1600px]:w-140 border border-t-0 border-neutral-300 dark:border-neutral-700 rounded-b-sm inset-shadow-sm inset-shadow-neutral-300/80 dark:inset-shadow-neutral-950/60 bg-white/65 dark:bg-neutral-900/65 backdrop-blur-md flex items-center px-2.5 min-[1600px]:px-3 justify-between duration-200">
        <input
          ref={inputRef}
          className="absolute inset-0 outline-none px-10 min-[1600px]:px-12 text-sm min-[1600px]:text-base font-light bg-transparent text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-500"
          placeholder="Search Wikipedia..."
          onFocus={() => {
            if (!isOpen) onOpen();
          }}
          onChange={(e) => {
            const nextValue = e.target.value;
            setSearch(nextValue);
            if (!isOpen) onOpen();
            if (nextValue.trim().length < 2) {
              setSearchedTitle(undefined);
            }
          }}
          value={search}
        />
        <Search
          className="size-5 min-[1600px]:size-6 text-neutral-700 dark:text-neutral-300 pointer-events-none"
          strokeWidth={1.5}
        />
        {(search || searchedTitle) && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              setSearch('');
              setSearchedTitle(undefined);
              inputRef.current?.focus();
            }}
            className="text-neutral-700 dark:text-neutral-300 cursor-pointer hover:text-black dark:hover:text-white duration-200 z-20"
          >
            <X className="size-5 min-[1600px]:size-6" strokeWidth={1.5} />
          </button>
        )}
      </div>

      {isOpen && searchedTitle && (
        <div className="h-60 min-[1600px]:h-70 overflow-y-auto no-scrollbar w-105 min-[1600px]:w-140 border border-neutral-300 dark:border-neutral-700 rounded-sm inset-shadow-sm inset-shadow-neutral-300/80 dark:inset-shadow-neutral-950/60 bg-white/75 dark:bg-neutral-900/80 backdrop-blur-md relative flex items-center px-2 py-2 mt-2.5 min-[1600px]:mt-3 flex-col duration-200 shadow-xl">
          {searchedTitle.map(({ title, description }) => (
            <button
              type="button"
              className="flex flex-col w-full py-1.5 min-[1600px]:py-2 cursor-pointer px-2.5 min-[1600px]:px-3 hover:bg-neutral-200/70 dark:hover:bg-white/10 rounded-sm duration-200 active:scale-98"
              key={title}
              onClick={() => onTitleClick(title)}
            >
              <h1 className="text-base min-[1600px]:text-lg text-left w-full font-semibold text-neutral-900 dark:text-neutral-100">
                {title}
              </h1>
              <p className="text-neutral-500 dark:text-neutral-400 text-xs text-left">
                {description}
              </p>
            </button>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <>
      {!isOpen && searchBox}

      {createPortal(
        <AnimatePresence>
          {isOpen && (
            <motion.div
              key="search-panel-blur"
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={onClose}
              className="fixed inset-0 z-50 flex items-start justify-center pt-0"
            >
              <BlurBackdrop />
              <div className="relative">{searchBox}</div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </>
  );
};
