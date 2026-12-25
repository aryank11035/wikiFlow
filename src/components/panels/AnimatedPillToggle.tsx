import { AnimatePresence, motion } from 'framer-motion';
import { useId, type ComponentType } from 'react';

export interface PillToggleOption<T extends string = string> {
  id: T;
  label: string;
  icon: ComponentType<{ className?: string; strokeWidth?: number }>;
}

interface AnimatedPillToggleProps<T extends string> {
  options: readonly PillToggleOption<T>[];
  value: T;
  onChange: (value: T) => void;
  layoutId?: string;
  className?: string;
}

const PILL_SPRING = {
  type: 'spring' as const,
  stiffness: 600,
  damping: 50,
};

const LABEL_TRANSITION = {
  duration: 0.22,
  ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
};

/**
 * Reusable expanding pill toggle where the active option displays its icon +
 * label (sliding in from the right) and inactive options shrink to icon width.
 */
export function AnimatedPillToggle<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  className = '',
}: AnimatedPillToggleProps<T>) {
  const generatedId = useId();
  const pillLayoutId = layoutId ?? `animated-pill-toggle-${generatedId}`;

  return (
    <motion.div
      layout
      role="tablist"
      className={`flex items-center rounded-sm gap-1 bg-neutral-100/70 dark:bg-neutral-800/70 ${className}`}
    >
      {options.map(({ id, label, icon: Icon }) => {
        const isActive = value === id;
        return (
          <motion.button
            layout
            key={id}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-label={label}
            title={label}
            onClick={() => onChange(id)}
            transition={PILL_SPRING}
            className={`relative flex items-center justify-center py-1.5 text-sm rounded-xs cursor-pointer transition-colors duration-200 ${
              isActive
                ? 'flex-1 gap-1.5 px-3 text-black dark:text-white font-medium'
                : 'shrink-0 flex-none px-7 text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={pillLayoutId}
                style={{ originX: 0.5, originY: 0.5 }}
                transition={PILL_SPRING}
                className="absolute inset-0 bg-white dark:bg-neutral-700 rounded-xs shadow-xs border border-neutral-200 dark:border-neutral-600"
              />
            )}
            <motion.span
              layout="position"
              className="relative z-10 flex items-center shrink-0"
            >
              <Icon className="size-4" strokeWidth={1.5} />
            </motion.span>
            <span className="relative z-10 overflow-hidden">
              <AnimatePresence mode="popLayout">
                {isActive && (
                  <motion.span
                    key={id}
                    initial={{ x: 24, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: 24, opacity: 0 }}
                    transition={LABEL_TRANSITION}
                    className="block whitespace-nowrap"
                  >
                    {label}
                  </motion.span>
                )}
              </AnimatePresence>
            </span>
          </motion.button>
        );
      })}
    </motion.div>
  );
}
