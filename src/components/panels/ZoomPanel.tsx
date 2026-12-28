import { useReactFlow } from '@xyflow/react';
import { ZoomIn, ZoomOut } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';

export const ZoomPanel = () => {
  const { zoomIn, zoomOut } = useReactFlow();

  return (
    <div className="relative h-fit w-fit border border-r-0 border-t-0 border-neutral-300 dark:border-neutral-700 rounded-bl-sm inset-shadow-sm inset-shadow-neutral-300/80 dark:inset-shadow-neutral-950/60 bg-white/65 dark:bg-neutral-900/65 backdrop-blur-md flex flex-col items-center p-1 gap-1 min-[1600px]:gap-2 duration-200">
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            aria-label="Zoom in"
            onClick={() => zoomIn({ duration: 200 })}
            className="size-8 min-[1600px]:size-10 flex items-center justify-center text-neutral-700 dark:text-neutral-300 hover:text-black dark:hover:text-white duration-200 cursor-pointer"
          >
            <ZoomIn className="size-5 min-[1600px]:size-6" strokeWidth={1.5} />
          </button>
        </TooltipTrigger>
        <TooltipContent side="left">Zoom in</TooltipContent>
      </Tooltip>
      <div className="border-t border-t-neutral-300 dark:border-t-neutral-800 w-6 min-[1600px]:w-8" />
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            aria-label="Zoom out"
            onClick={() => zoomOut({ duration: 200 })}
            className="size-8 min-[1600px]:size-10 flex items-center justify-center text-neutral-700 dark:text-neutral-300 hover:text-black dark:hover:text-white duration-200 cursor-pointer"
          >
            <ZoomOut className="size-5 min-[1600px]:size-6" strokeWidth={1.5} />
          </button>
        </TooltipTrigger>
        <TooltipContent side="left">Zoom out</TooltipContent>
      </Tooltip>
    </div>
  );
};
