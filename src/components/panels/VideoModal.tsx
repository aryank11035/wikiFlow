import { Globe, Upload, Video } from 'lucide-react';
import { useRef, useState } from 'react';
import {
  extractYouTubeId,
  parseWebVideoUrl,
  type VideoSourceData,
} from '../../helpers/video-utils';
import { BlurModal } from './BlurModal';

type Tab = 'computer' | 'web';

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
      icon={<Video className="size-5" strokeWidth={1.5} />}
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

  const isYouTubePreview = tab === 'web' && !!extractYouTubeId(urlInput.trim());

  return (
    <>
      <div className="flex border border-neutral-300 dark:border-neutral-700 rounded-sm p-1 gap-1 mb-4 bg-neutral-100/70 dark:bg-neutral-800/70">
        <button
          type="button"
          onClick={() => {
            setTab('computer');
            setError(null);
          }}
          className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 text-sm rounded-xs duration-200 cursor-pointer ${
            tab === 'computer'
              ? 'bg-white dark:bg-neutral-700 text-black dark:text-white font-medium shadow-xs border border-neutral-200 dark:border-neutral-600'
              : 'text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white'
          }`}
        >
          <Upload className="size-4" strokeWidth={1.5} />
          <span>From Computer</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setTab('web');
            setError(null);
          }}
          className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 text-sm rounded-xs duration-200 cursor-pointer ${
            tab === 'web'
              ? 'bg-white dark:bg-neutral-700 text-black dark:text-white font-medium shadow-xs border border-neutral-200 dark:border-neutral-600'
              : 'text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white'
          }`}
        >
          <Globe className="size-4" strokeWidth={1.5} />
          <span>Other (Web / YT)</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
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
              className="w-full h-32 border border-dashed border-neutral-400 dark:border-neutral-600 hover:border-neutral-600 dark:hover:border-neutral-400 rounded-sm bg-neutral-50/70 dark:bg-neutral-800/50 hover:bg-neutral-100/80 dark:hover:bg-neutral-800 duration-200 flex flex-col items-center justify-center gap-2 cursor-pointer px-4 text-center"
            >
              <Upload
                className="size-6 text-neutral-500 dark:text-neutral-400"
                strokeWidth={1.5}
              />
              {selectedFile ? (
                <span className="text-sm font-medium text-neutral-800 dark:text-neutral-100 break-all">
                  {selectedFile.name}
                </span>
              ) : (
                <span className="text-sm text-neutral-600 dark:text-neutral-400">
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
            {isYouTubePreview && (
              <p className="text-xs text-neutral-600 dark:text-neutral-400">
                YouTube video detected
              </p>
            )}
          </div>
        )}

        {error && (
          <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
        )}

        <div className="flex justify-end gap-2 mt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 text-sm text-neutral-600 dark:text-neutral-300 hover:text-black dark:hover:text-white border border-neutral-300 dark:border-neutral-700 rounded-sm duration-200 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-1.5 text-sm font-medium text-white bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 hover:bg-black dark:hover:bg-white rounded-sm duration-200 cursor-pointer"
          >
            Add video
          </button>
        </div>
      </form>
    </>
  );
};
