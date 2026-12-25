import type { ReactNode } from 'react';
import { AnimatedNodePanel, type PanelEdge } from './AnimatedNodePanel';

const CLIP_PADDING_CLASS: Record<PanelEdge, string> = {
  top: 'pb-2 pt-1 px-1',
  bottom: 'pt-2 pb-1 px-1',
  left: 'pr-2 pl-1 pb-2',
  right: 'pl-2 pr-1 pb-2',
};

export interface ClippedNodePanelProps {
  side: PanelEdge;
  visible: boolean;
  offset?: number;
  duration?: number;
  /** Positioning classes for the outer overflow-hidden clip box (e.g. `absolute right-full top-0 z-0`). */
  containerClassName?: string;
  /** Layout classes for the inner animated panel (e.g. `h-fit w-28 flex flex-col p-1.5 gap-1.5`). */
  className?: string;
  children: ReactNode;
}

/**
 * Reusable edge-clipped animated panel.
 * Wraps `AnimatedNodePanel` in an `overflow-hidden` clip container anchored
 * outside the parent edge so hidden panels never bleed through transparent
 * nodes, images, shapes, or translucent toolbars.
 */
export const ClippedNodePanel = ({
  side,
  visible,
  offset,
  duration,
  containerClassName = '',
  className = '',
  children,
}: ClippedNodePanelProps) => {
  return (
    <div
      className={`overflow-hidden pointer-events-none ${CLIP_PADDING_CLASS[side]} ${containerClassName}`}
    >
      <AnimatedNodePanel
        side={side}
        visible={visible}
        offset={offset}
        duration={duration}
        className={`relative ${className}`}
      >
        {children}
      </AnimatedNodePanel>
    </div>
  );
};
