import { useReactFlow } from "@xyflow/react";
import { ZoomIn, ZoomOut } from "lucide-react";

export const ZoomPanel = () => {
    const { zoomIn, zoomOut } = useReactFlow();

    return (
        <div className="h-fit w-fit border border-neutral-300 dark:border-neutral-700 rounded-sm inset-shadow-sm inset-shadow-neutral-300/80 dark:inset-shadow-neutral-950/60 dark:bg-neutral-900/70 backdrop-blur-md flex flex-col items-center p-2 gap-2 duration-200">
            <button
                type="button"
                aria-label="Zoom in"
                title="Zoom in"
                onClick={() => zoomIn({ duration: 200 })}
                className="size-10 flex items-center justify-center text-neutral-700 dark:text-neutral-300 hover:text-black dark:hover:text-white duration-200 cursor-pointer"
            >
                <ZoomIn className="size-6" strokeWidth={1.5} />
            </button>
            <div className="border-t border-t-neutral-300 dark:border-t-neutral-700 w-8" />
            <button
                type="button"
                aria-label="Zoom out"
                title="Zoom out"
                onClick={() => zoomOut({ duration: 200 })}
                className="size-10 flex items-center justify-center text-neutral-700 dark:text-neutral-300 hover:text-black dark:hover:text-white duration-200 cursor-pointer"
            >
                <ZoomOut className="size-6" strokeWidth={1.5} />
            </button>
        </div>
    );
};
