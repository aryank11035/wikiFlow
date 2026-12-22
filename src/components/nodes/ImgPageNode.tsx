import { memo, useState } from 'react';
import { X } from 'lucide-react';
import { NodeHandles } from './NodeHandles';
import { useDeleteNode } from '../../helpers/delete-node';
import type { WikiFlowNodeData } from '../../types/flow';

export const ImagePageNode = memo(
  ({ id, data }: { id: string; data: WikiFlowNodeData }) => {
    const [hover, setHover] = useState(false);
    const src = data?.data;
    const deleteNode = useDeleteNode();

    if (!src) return null;

    return (
      <div
        className="relative border border-neutral-100/10 rounded-sm shadow-xl"
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
      >
        {hover && (
          <button
            type="button"
            aria-label="Delete image"
            onClick={() => deleteNode(id)}
            className="absolute top-1 right-1 text-white p-1 hover:text-neutral-900 hover:bg-white duration-300 cursor-pointer bg-neutral-500/50 w-fit h-fit rounded-2xl"
          >
            <X size={20} />
          </button>
        )}

        <img src={src} alt={data?.label || 'Wikipedia image'} className="rounded-sm" />

        <NodeHandles hover={hover} />
      </div>
    );
  }
);
