import { motion } from 'framer-motion';
import { RotateCw } from 'lucide-react';
import { playSfx } from '../../helpers/sfx';

interface WikiPageLoaderProps {
  title?: string;
}

export const WikiPageLoader = ({ title }: WikiPageLoaderProps) => {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={title ? `Loading ${title}` : 'Loading Wikipedia'}
      className="absolute inset-0 z-10 flex items-center justify-center rounded-xs bg-neutral-100 dark:bg-neutral-900"
    >
      <motion.img
        src="/Logo.svg"
        alt=""
        initial={{ rotate: 0, opacity: 0.25 }}
        animate={{ rotate: 360, opacity: [0.25, 1, 0.25] }}
        transition={{
          rotate: { duration: 1.8, ease: 'linear', repeat: Infinity },
          opacity: { duration: 1.6, ease: 'easeInOut', repeat: Infinity },
        }}
        className="size-10 dark:invert select-none pointer-events-none"
      />
    </div>
  );
};

interface WikiPageErrorProps {
  title?: string;
  onRetry: () => void;
}

export const WikiPageError = ({ title, onRetry }: WikiPageErrorProps) => {
  return (
    <div
      role="alert"
      aria-label={title ? `Failed to load ${title}` : 'Failed to load page'}
      className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 rounded-xs bg-neutral-100 dark:bg-neutral-900"
    >
      <img
        src="/Logo.svg"
        alt=""
        className="size-10 opacity-35 dark:invert select-none pointer-events-none"
      />
      <button
        type="button"
        aria-label="Retry"
        title="Retry"
        onClick={() => {
          playSfx('click');
          onRetry();
        }}
        className="nodrag nopan flex items-center justify-center p-2 border border-neutral-300 dark:border-neutral-700 rounded-sm bg-white/80 dark:bg-neutral-800/80 hover:bg-white dark:hover:bg-neutral-800 hover:border-neutral-500 dark:hover:border-neutral-500 text-neutral-700 dark:text-neutral-200 hover:text-black dark:hover:text-white duration-200 cursor-pointer"
      >
        <RotateCw className="size-4" strokeWidth={1.5} />
      </button>
    </div>
  );
};
