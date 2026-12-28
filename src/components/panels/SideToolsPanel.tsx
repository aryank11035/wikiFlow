import { Check, FileUp, FolderOpen, Save, Video } from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useNodeAction } from '../../helpers/create-node';
import type { VideoSourceData } from '../../helpers/video-utils';
import { SavedMindmapsModal } from './SavedMindmapsModal';
import { SaveMindmapModal } from './SaveMindmapModal';
import { VideoModal } from './VideoModal';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';

interface SideToolsPanelProps {
  activeModal: 'video' | 'save' | 'saved' | null;
  onOpenModal: (modal: 'video' | 'save' | 'saved') => void;
  onCloseModal: () => void;
}

const SIDE_BUTTON_CLASS =
  'size-8 min-[1600px]:size-10 flex items-center justify-center text-neutral-700 dark:text-neutral-300 hover:text-black dark:hover:text-white duration-200 cursor-pointer';

export const SideToolsPanel = ({
  activeModal,
  onOpenModal,
  onCloseModal,
}: SideToolsPanelProps) => {
  const { createNewNode } = useNodeAction();
  const [justSaved, setJustSaved] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!justSaved) return;
    const timer = setTimeout(() => setJustSaved(false), 1600);
    return () => clearTimeout(timer);
  }, [justSaved]);

  const openFileInput = () => {
    fileInputRef.current?.click();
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
      <div className="relative h-fit w-fit border border-l-0   border-neutral-300 dark:border-neutral-700 rounded-r-sm inset-shadow-sm inset-shadow-neutral-300/80 dark:inset-shadow-neutral-950/60 bg-white/65 dark:bg-neutral-900/65 backdrop-blur-md flex flex-col items-center p-1 gap-1 min-[1600px]:gap-2 duration-200">
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              aria-label="Upload PDF"
              className={SIDE_BUTTON_CLASS}
              onClick={openFileInput}
            >
              <FileUp className="size-5 min-[1600px]:size-6" strokeWidth={1.5} />
            </button>
          </TooltipTrigger>
          <TooltipContent side="right">Upload PDF</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              aria-label="Add video"
              className={SIDE_BUTTON_CLASS}
              onClick={() => onOpenModal('video')}
            >
              <Video className="size-5 min-[1600px]:size-6" strokeWidth={1.5} />
            </button>
          </TooltipTrigger>
          <TooltipContent side="right">Add video</TooltipContent>
        </Tooltip>
        <input
          type="file"
          id="fileInput"
          style={{ display: 'none' }}
          ref={fileInputRef}
          onChange={loadFile}
        />

        <div className="border-t border-t-neutral-300 dark:border-t-neutral-800 w-6 min-[1600px]:w-8" />

        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              aria-label="Save mindmap"
              className={SIDE_BUTTON_CLASS}
              onClick={() => onOpenModal('save')}
            >
              {justSaved ? (
                <Check
                  className="size-5 min-[1600px]:size-6 text-emerald-600 dark:text-emerald-400"
                  strokeWidth={1.75}
                />
              ) : (
                <Save className="size-5 min-[1600px]:size-6" strokeWidth={1.5} />
              )}
            </button>
          </TooltipTrigger>
          <TooltipContent side="right">Save mindmap</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              aria-label="Open saved mindmaps"
              className={SIDE_BUTTON_CLASS}
              onClick={() => onOpenModal('saved')}
            >
              <FolderOpen className="size-5 min-[1600px]:size-6" strokeWidth={1.5} />
            </button>
          </TooltipTrigger>
          <TooltipContent side="right">Open saved mindmaps</TooltipContent>
        </Tooltip>
      </div>

      <VideoModal
        isOpen={activeModal === 'video'}
        onClose={onCloseModal}
        onSubmit={handleVideoSubmit}
      />
      <SaveMindmapModal
        isOpen={activeModal === 'save'}
        onClose={onCloseModal}
        onSaved={() => setJustSaved(true)}
      />
      <SavedMindmapsModal
        isOpen={activeModal === 'saved'}
        onClose={onCloseModal}
      />
    </>
  );
};
