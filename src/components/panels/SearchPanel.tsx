import { Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createNodeId, useNodeAction } from '../../helpers/create-node';

interface WikiSearchResult {
  title: string;
  description?: string;
}

export const SearchPanel = () => {
  const [search, setSearch] = useState('');
  const [searchedTitle, setSearchedTitle] = useState<WikiSearchResult[] | undefined>();
  const { createNewNode } = useNodeAction();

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
  };

  return (
    <>
      <div className="h-fit w-140 border border-neutral-300 dark:border-neutral-700 rounded-sm inset-shadow-sm inset-shadow-neutral-300/80 dark:inset-shadow-neutral-950/60 dark:bg-neutral-900/70 backdrop-blur-md relative flex items-center px-2 py-2 justify-between duration-200">
        <input
          className="absolute inset-0 outline-none px-10 font-light bg-transparent text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-500"
          placeholder="Search Wikipedia..."
          onChange={(e) => {
            const nextValue = e.target.value;
            setSearch(nextValue);
            if (nextValue.trim().length < 2) {
              setSearchedTitle(undefined);
            }
          }}
          value={search}
        />
        <Search className="size-6 text-neutral-300 dark:text-neutral-500" strokeWidth={1.1} />
        {searchedTitle && (
          <X
            className="size-6 text-neutral-300 dark:text-neutral-500 cursor-pointer hover:text-neutral-500 dark:hover:text-neutral-200 duration-200 z-20"
            strokeWidth={1.1}
            onClick={() => setSearchedTitle(undefined)}
          />
        )}
      </div>

      {searchedTitle && (
        <div className="h-70 overflow-y-auto w-140 border border-neutral-300 dark:border-neutral-700 rounded-sm inset-shadow-sm inset-shadow-neutral-300/80 dark:inset-shadow-neutral-950/60 dark:bg-neutral-900/80 backdrop-blur-md relative flex items-center px-2 py-2 mt-7 flex-col duration-200">
          {searchedTitle.map(({ title, description }) => (
            <button
              type="button"
              className="flex flex-col w-full py-2 cursor-pointer px-2 hover:bg-white/30 dark:hover:bg-white/10 rounded-sm duration-200 active:scale-98"
              key={title}
              onClick={() => onTitleClick(title)}
            >
              <h1 className="text-xl text-left w-full font-semibold text-neutral-900 dark:text-neutral-100">{title}</h1>
              <p className="text-neutral-500 dark:text-neutral-400 text-sm text-left">{description}</p>
              <div className="w-full border-t border-t-neutral-400 dark:border-t-neutral-700 mt-3" />
            </button>
          ))}
        </div>
      )}
    </>
  );
};
