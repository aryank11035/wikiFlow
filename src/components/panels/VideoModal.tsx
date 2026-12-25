import { AnimatePresence, motion } from 'framer-motion';
import { Globe, Plus, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import {
  parseWebVideoUrl,
  type VideoSourceData,
} from '../../helpers/video-utils';
import {
  AnimatedPillToggle,
  type PillToggleOption,
} from './AnimatedPillToggle';
import { BlurModal } from './BlurModal';

type Tab = 'computer' | 'web';

const TAB_OPTIONS: readonly PillToggleOption<Tab>[] = [
  { id: 'computer', label: 'From Computer', icon: Upload },
  { id: 'web', label: 'Other (Web / YT)', icon: Globe },
];

interface VideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (source: VideoSourceData) => void;
}

export const VideoModal = ({ isOpen, onClose, onSubmit }: VideoModalProps) => {
  return (
    <BlurModal
      isOpen={isOpen}
      onClose={onClose}
      title="Add video"
      hideHeader
      className="w-full max-w-md"
    >
      <VideoModalContent onClose={onClose} onSubmit={onSubmit} />
    </BlurModal>
  );
};

const VideoModalContent = ({
  onClose,
  onSubmit,
}: {
  onClose: () => void;
  onSubmit: (source: VideoSourceData) => void;
}) => {
  const [tab, setTab] = useState<Tab>('computer');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [urlInput, setUrlInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('video/')) {
      setError('Please select a valid video file.');
      setSelectedFile(null);
      return;
    }
    setError(null);
    setSelectedFile(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (tab === 'computer') {
      if (!selectedFile) {
        setError('Choose a video file from your computer.');
        return;
      }
      onSubmit({
        kind: 'file',
        file: selectedFile,
        title: selectedFile.name,
      });
      onClose();
      return;
    }

    const { source, error: parseError } = parseWebVideoUrl(urlInput);
    if (parseError || !source) {
      setError(parseError || 'Invalid video URL.');
      return;
    }

    onSubmit(source);
    onClose();
  };

  return (
    <motion.form layout onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <AnimatedPillToggle
          options={TAB_OPTIONS}
          value={tab}
          onChange={(nextTab) => {
            setTab(nextTab);
            setError(null);
          }}
          layoutId="video-modal-tab-pill"
          className="flex-1"
        />

        <button
          type="submit"
          aria-label="Add video"
          title="Add video"
          className="w-15 py-1.5 shrink-0 flex items-center justify-center text-white bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 hover:bg-black dark:hover:bg-white rounded-sm duration-200 cursor-pointer"
        >
          <Plus className="size-5" strokeWidth={1.75} />
        </button>
      </div>

      {tab === 'computer' ? (
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="video/*"
            className="hidden"
            onChange={handleFileChange}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full border border-neutral-300 dark:border-neutral-700 hover:border-neutral-500 dark:hover:border-neutral-500 rounded-sm px-3 py-2 text-sm bg-white/80 dark:bg-neutral-800/80 duration-200 flex items-center gap-2 cursor-pointer text-left"
          >
            <Upload
              className="size-4 shrink-0 text-neutral-500 dark:text-neutral-400"
              strokeWidth={1.5}
            />
            {selectedFile ? (
              <span className="font-medium text-neutral-800 dark:text-neutral-100 truncate">
                {selectedFile.name}
              </span>
            ) : (
              <span className="text-neutral-400 dark:text-neutral-500 truncate">
                Click to choose a video file
              </span>
            )}
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-1.5">
          <input
            type="text"
            inputMode="url"
            value={urlInput}
            onChange={(e) => {
              setUrlInput(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Paste YouTube or video URL (https://...)"
            autoFocus
            className="w-full border border-neutral-300 dark:border-neutral-700 focus:border-neutral-500 dark:focus:border-neutral-500 rounded-sm px-3 py-2 text-sm outline-none bg-white/80 dark:bg-neutral-800/80 text-neutral-800 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500"
          />  
        </div>
      )}

      <AnimatePresence initial={false}>
        {error && (
          <motion.div
            key="video-modal-error"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.form>
  );
};
