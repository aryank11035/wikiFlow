import { memo, useState } from 'react';
import { CloseBar } from '../Closebar';
import { IFrameNode } from './IFrameNode';
import { NodeHandles } from './NodeHandles';
import type { WikiFlowNodeData } from '../../types/flow';

export const TitlePageNode = memo(
  ({ id, data }: { id: string; data: WikiFlowNodeData }) => {
    const [hover, setHover] = useState(false);
    const title = data?.data;
    if (!title) return null;

    return (
      <div
        className="w-fit h-fit shadow-xl relative"
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
      >
        <CloseBar id={id} />
        <div className="relative w-fit h-fit bg-neutral-100/90 dark:bg-neutral-900/90 border-b border-l border-r border-neutral-300 dark:border-neutral-700 rounded-b-xs p-4 inset-shadow-sm inset-shadow-neutral-300/80 dark:inset-shadow-neutral-950/60 duration-200">
          <IFrameNode
            linkpage={`title?title=${encodeURIComponent(title)}`}
            nodeId={id}
            mainpage={false}
            title={title}
          />
        </div>
        <NodeHandles hover={hover} />
      </div>
    );
  }
);
