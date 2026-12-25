import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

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

const SPRING_TRANSITION = {
  type: 'spring' as const,
  stiffness: 300,
  damping: 32,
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

export interface BlurModalWrapperProps {
  isOpen: boolean;
  onClose: () => void;
  label: string;
  offsetY?: number;
  className?: string;
  children: ReactNode;
}

/**
 * Reusable bottom-sheet modal wrapper that owns the blurred backdrop,
 * Escape/outside-click dismissal, and spring translate-Y animation while
 * leaving width sizing completely to the consuming component.
 */
export const BlurModalWrapper = ({
  isOpen,
  onClose,
  label,
  offsetY = 400,
  className = '',
  children,
}: BlurModalWrapperProps) => {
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

  const cardVariants = {
    hidden: { y: offsetY },
    visible: { y: 1, transition: SPRING_TRANSITION },
    exit: { y: offsetY, transition: SPRING_TRANSITION },
  };

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="blur-modal-root"
          initial="hidden"
          animate="visible"
          exit="exit"
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end justify-center"
        >
          <BlurBackdrop />

          <motion.div
            variants={cardVariants}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            className={`relative border border-b-0 rounded-b-none border-neutral-300 dark:border-neutral-700 rounded-sm inset-shadow-sm inset-shadow-neutral-300/80 dark:inset-shadow-neutral-950/60 bg-white/85 dark:bg-neutral-900/90 backdrop-blur-md shadow-xl p-2.5 ${className}`}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};
