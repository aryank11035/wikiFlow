import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

interface BlurModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  icon?: ReactNode;
  className?: string;
  children: ReactNode;
}

const BACKDROP_VARIANTS = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.26, ease: [0.22, 1, 0.36, 1] as const },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.28, ease: [0.4, 0, 0.2, 1] as const },
  },
};

export const BlurBackdrop = () => (
  <motion.div
    aria-hidden="true"
    variants={BACKDROP_VARIANTS}
    style={{
      backdropFilter: 'blur(10px)',
      WebkitBackdropFilter: 'blur(10px)',
      willChange: 'opacity',
    }}
    className="absolute inset-0 bg-white/35 dark:bg-black/45 pointer-events-none"
  />
);

const cardVariants = {
  hidden: { y: 400 },
  visible: {
    y: 2,
    transition: { type: 'spring' as const, stiffness: 300, damping: 32 },
  },
  exit: {
    y: 400,
    transition: { type: 'spring' as const, stiffness: 300, damping: 32 },
  },
};

export const BlurModal = ({
  isOpen,
  onClose,
  title,
  icon,
  className = 'max-w-md',
  children,
}: BlurModalProps) => {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="blur-modal-root"
          initial="hidden"
          animate="visible"
          exit="exit"
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end justify-center "
        >
          <BlurBackdrop />

          <motion.div
            variants={cardVariants}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className={`relative w-full  border border-b-0 border-neutral-300 dark:border-neutral-700 rounded-sm inset-shadow-sm inset-shadow-neutral-300/80 dark:inset-shadow-neutral-950/60 bg-white/85 dark:bg-neutral-900/90 backdrop-blur-md shadow-xl p-5 ${className}`}
          >
            <div className="flex items-center justify-between mb-4 shrink-0">
              <div className="flex items-center gap-2 text-neutral-800 dark:text-neutral-100">
                {icon}
                <h2 className="text-base font-semibold">{title}</h2>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={onClose}
                className="text-neutral-500 dark:text-neutral-400 hover:text-black dark:hover:text-white duration-200 cursor-pointer"
              >
                <X className="size-5" strokeWidth={1.5} />
              </button>
            </div>

            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};
