import type { ReactNode } from 'react';
import { AnimatedNodePanel, type PanelEdge } from './AnimatedNodePanel';

export type PanelAlign = 'start' | 'center' | 'end';

export interface NodePanelHostProps {
  top?: ReactNode;
  bottom?: ReactNode;
  left?: ReactNode;
  right?: ReactNode;
  topVisible?: boolean;
  bottomVisible?: boolean;
  leftVisible?: boolean;
  rightVisible?: boolean;
  topAlign?: PanelAlign;
  bottomAlign?: PanelAlign;
  offsets?: Partial<Record<PanelEdge, number>>;
  duration?: number;
  className?: string;
  children: ReactNode;
}

const HORIZONTAL_ALIGN_CLASS: Record<PanelAlign, string> = {
  start: 'left-0',
  center: 'left-1/2 -translate-x-1/2',
  end: 'right-0',
};

/**
 * Reusable host component that places animated node panels on any edge
 * (top, bottom, left, right) strictly behind the node body so they slide
 * smoothly out from underneath, matching VideoNode's bottom panel animation.
 */
export const NodePanelHost = ({
  top,
  bottom,
  left,
  right,
  topVisible = true,
  bottomVisible = true,
  leftVisible = true,
  rightVisible = true,
  topAlign = 'center',
  bottomAlign = 'center',
  offsets,
  duration = 0.4,
  className = '',
  children,
}: NodePanelHostProps) => {
  return (
    <div className={`relative ${className}`}>
      {/* Shadow sits behind both edge panels (z-10) and node body (z-20) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-0 pointer-events-none shadow-xl rounded-xs"
      />

      {/* Node body always renders above all edge panels */}
      <div className="relative z-20 w-full h-full">{children}</div>

      {top && (
        <div
          className={`absolute bottom-full mb-2 z-10 pointer-events-none ${HORIZONTAL_ALIGN_CLASS[topAlign]}`}
        >
          <AnimatedNodePanel
            side="top"
            visible={topVisible}
            offset={offsets?.top ?? 44}
            duration={duration}
            className="h-fit w-fit flex items-center"
          >
            {top}
          </AnimatedNodePanel>
        </div>
      )}

      {bottom && (
        <div
          className={`absolute top-full mt-2 z-10 pointer-events-none ${HORIZONTAL_ALIGN_CLASS[bottomAlign]}`}
        >
          <AnimatedNodePanel
            side="bottom"
            visible={bottomVisible}
            offset={offsets?.bottom ?? 44}
            duration={duration}
            className="h-fit w-fit flex items-center"
          >
            {bottom}
          </AnimatedNodePanel>
        </div>
      )}

      {left && (
        <div className="absolute right-full top-0 mr-2 z-10 pointer-events-none">
          <AnimatedNodePanel
            side="left"
            visible={leftVisible}
            offset={offsets?.left ?? 124}
            duration={duration}
            className="h-fit w-fit flex flex-col items-stretch"
          >
            {left}
          </AnimatedNodePanel>
        </div>
      )}

      {right && (
        <div className="absolute left-full top-0 ml-2 z-10 pointer-events-none">
          <AnimatedNodePanel
            side="right"
            visible={rightVisible}
            offset={offsets?.right ?? 124}
            duration={duration}
            className="h-fit w-fit flex flex-col items-stretch"
          >
            {right}
          </AnimatedNodePanel>
        </div>
      )}
    </div>
  );
};
