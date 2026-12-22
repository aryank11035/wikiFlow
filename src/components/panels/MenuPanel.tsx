import { Plus, Search, Video } from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';
import { FaWikipediaW } from 'react-icons/fa';
import { useNodeAction } from '../../helpers/create-node';
import type { VideoSourceData } from '../../helpers/video-utils';
import { VideoModal } from './VideoModal';

interface MenuPanelProps {
  handleMainPage: () => void;
  enableShift: () => void;
}

export const MenuPanel = ({ handleMainPage, enableShift }: MenuPanelProps) => {
  const { createNewNode } = useNodeAction();
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const openFileInput = () => {
    fileInputRef.current?.click();
  };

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

  const loadFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    createNewNode({
      id: `upload-${file.name}-${Date.now()}`,
      position: { x: 1000, y: 100 },
      label: file.name,
      type: 'uploadNode',
      pdf: file,
    });
    e.target.value = '';
  };

  const handleVideoSubmit = (video: VideoSourceData) => {
    createNewNode({
      id: `video-${Date.now()}`,
      position: { x: 600, y: 120 },
      label: video.title,
      type: 'videoNode',
      title: video.title,
      extraData: { video },
    });
  };

  return (
    <>
      <div className="w-fit h-fit flex gap-2">
        <div className="h-fit w-fit border border-neutral-300 dark:border-neutral-700 rounded-sm inset-shadow-sm inset-shadow-neutral-300/80 dark:inset-shadow-neutral-950/60 dark:bg-neutral-900/70 backdrop-blur-md flex items-center p-2 px-4 gap-4 duration-200">
          <div className="h-full flex items-center justify-center">
            <img src="/Logo.svg" alt="logo" className="size-10 dark:invert" />
          </div>
          <button
            type="button"
            aria-label="Open Wikipedia Main Page"
            title="Open Wikipedia Main Page"
            className="h-full flex items-center justify-center text-neutral-700 dark:text-neutral-300 hover:text-black dark:hover:text-white duration-200 cursor-pointer"
            onClick={handleMainPage}
          >
            <FaWikipediaW className="size-10" />
          </button>
          <div className="border-l border-l-neutral-300 dark:border-l-neutral-700 size-1 h-9" />
          <div>
            <Search className="size-10 text-neutral-600 dark:text-neutral-300 cursor-pointer" strokeWidth={1.5} />
          </div>
          <button
            type="button"
            aria-label="Add sticky note"
            title="Add sticky note"
            className="h-full flex items-center justify-center text-neutral-700 dark:text-neutral-300 hover:text-black dark:hover:text-white duration-400 cursor-pointer"
            onClick={createNoteNode}
          >
            <img src="/sticky-note.png" alt="Add sticky note" className="size-10" />
          </button>
          <button
            type="button"
            id="enable-shift"
            aria-label="Enable box selection"
            title="Enable box selection"
            className="h-full flex items-center justify-center text-neutral-700 dark:text-neutral-300 hover:text-black dark:hover:text-white duration-400 cursor-pointer"
            onClick={enableShift}
          >
            <div className="size-10 relative">
              <div className="absolute top-1 left-1 size-7 bg-[#4299e1]/30 border-dashed border-[#4299e1] border-2 rounded-sm" />
              <Plus className="size-5 absolute -bottom-1 -right-1" strokeWidth={2} />
            </div>
          </button>
          <button
            type="button"
            aria-label="Upload PDF"
            title="Upload PDF"
            className="relative size-10 cursor-pointer group duration-200"
            onClick={openFileInput}
          >
            <img src="/sticky-note2.png" alt="Upload PDF" className="size-10" />
          </button>
          <button
            type="button"
            aria-label="Add video"
            title="Add video"
            className="h-full flex items-center justify-center text-neutral-700 dark:text-neutral-300 hover:text-black dark:hover:text-white duration-200 cursor-pointer"
            onClick={() => setIsVideoModalOpen(true)}
          >
            <Video className="size-9" strokeWidth={1.5} />
          </button>
          <input
            type="file"
            id="fileInput"
            style={{ display: 'none' }}
            ref={fileInputRef}
            onChange={loadFile}
          />
        </div>
      </div>
      <VideoModal
        isOpen={isVideoModalOpen}
        onClose={() => setIsVideoModalOpen(false)}
        onSubmit={handleVideoSubmit}
      />
    </>
  );
};
