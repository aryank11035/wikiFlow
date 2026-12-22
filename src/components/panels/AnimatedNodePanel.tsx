import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

export type PanelEdge = 'top' | 'bottom' | 'left' | 'right';

export const NODE_PANEL_CLASS =
  'nodrag nopan border border-neutral-300 dark:border-neutral-700 rounded-sm inset-shadow-sm inset-shadow-neutral-300/80 dark:inset-shadow-neutral-950/60 backdrop-blur-md bg-white/80 dark:bg-neutral-900/80';

const DEFAULT_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const DEFAULT_OFFSETS: Record<PanelEdge, number> = {
  top: 36,
  bottom: 36,
  left: 28,
  right: 28,
};

function getHiddenOffset(side: PanelEdge, offset: number) {
  switch (side) {
    case 'bottom':
      return { x: 0, y: -offset };
    case 'top':
      return { x: 0, y: offset };
    case 'left':
      return { x: offset, y: 0 };
    case 'right':
      return { x: -offset, y: 0 };
  }
}

export interface AnimatedNodePanelProps {
  side?: PanelEdge;
  visible?: boolean;
  offset?: number;
  duration?: number;
  className?: string;
  children: ReactNode;
}

/**
 * Reusable panel wrapper for any node (current or future).
 * Slides smoothly out from behind the given edge of the parent node
 * when `visible` is true, and tucks back under it when false.
 */
export const AnimatedNodePanel = ({
  side = 'bottom',
  visible = true,
  offset,
  duration = 0.4,
  className = '',
  children,
}: AnimatedNodePanelProps) => {
  const hiddenCoords = getHiddenOffset(side, offset ?? DEFAULT_OFFSETS[side]);
  const hiddenState = {
    ...hiddenCoords,
    opacity: 0,
    pointerEvents: 'none' as const,
  };
  const visibleState = {
    x: 0,
    y: 0,
    opacity: 1,
    pointerEvents: 'auto' as const,
  };

  return (
    <motion.div
      initial={hiddenState}
      animate={visible ? visibleState : hiddenState}
      transition={{ duration, ease: DEFAULT_EASE }}
      className={`${NODE_PANEL_CLASS} ${className}`}
    >
      {children}
    </motion.div>
  );
};
