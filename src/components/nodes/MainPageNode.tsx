import { memo, useState } from 'react';
import { IFrameNode } from './IFrameNode';
import { CloseBar } from '../Closebar';
import { NodeHandles } from './NodeHandles';

export const MainPageNode = memo(({ id }: { id: string }) => {
  const [hover, setHover] = useState(false);

  return (
    <div
      className="w-fit h-fit shadow-2xl relative"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <CloseBar id={id} />

      <div className="relative w-250 h-170 bg-neutral-100 dark:bg-neutral-900 border-b border-l border-r border-neutral-300 dark:border-neutral-700 rounded-b-xs p-4 inset-shadow-sm inset-shadow-neutral-300/80 dark:inset-shadow-neutral-950/60 duration-200">
        <IFrameNode linkpage="mainpage" nodeId={id} mainpage={true} />
      </div>

      <NodeHandles hover={hover} />
    </div>
  );
});
