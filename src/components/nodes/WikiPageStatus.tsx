import { motion } from 'framer-motion';
import { RotateCw } from 'lucide-react';
import { playSfx } from '../../helpers/sfx';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';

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
      aria-label={title ? `Failed to load ${title}` : 'Error loading page'}
      className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 rounded-xs bg-neutral-100 dark:bg-neutral-900"
    >
      <div className="flex flex-col items-center gap-2 select-none pointer-events-none">
        <span
          aria-hidden="true"
          className="text-6xl font-light leading-none tracking-tight text-neutral-500/80 dark:text-neutral-400/80"
        >
          :{'<'}
        </span>
        <p className="text-xs font-medium tracking-tight text-neutral-500 dark:text-neutral-400">
          Error loading
        </p>
      </div>
      
    </div>
  );
};
