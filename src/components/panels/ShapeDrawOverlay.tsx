import { useReactFlow } from '@xyflow/react';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { getNoteColor } from '../../helpers/note-colors';
import type { ShapeData, ShapeKind } from '../../types/flow';

const MIN_SHAPE_SIZE = 24;

interface Point {
  x: number;
  y: number;
}

interface DrawRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface ShapeDrawOverlayProps {
  activeShape: ShapeKind | null;
  onCancel: () => void;
  onComplete: (payload: {
    position: { x: number; y: number };
    size: { width: number; height: number };
    shape: ShapeData;
  }) => void;
}

function computeRect(start: Point, current: Point, kind: ShapeKind): DrawRect {
  const dx = current.x - start.x;
  const dy = current.y - start.y;

  if (kind === 'square') {
    const size = Math.max(Math.abs(dx), Math.abs(dy));
    return {
      x: dx < 0 ? start.x - size : start.x,
      y: dy < 0 ? start.y - size : start.y,
      width: size,
      height: size,
    };
  }

  return {
    x: Math.min(start.x, current.x),
    y: Math.min(start.y, current.y),
    width: Math.abs(dx),
    height: Math.abs(dy),
  };
}

export const ShapeDrawOverlay = ({
  activeShape,
  onCancel,
  onComplete,
}: ShapeDrawOverlayProps) => {
  const { screenToFlowPosition } = useReactFlow();
  const [rect, setRect] = useState<DrawRect | null>(null);
  const startRef = useRef<Point | null>(null);
  const activeShapeRef = useRef<ShapeKind | null>(activeShape);
  activeShapeRef.current = activeShape;

  useEffect(() => {
    if (!activeShape) {
      setRect(null);
      startRef.current = null;
      return;
    }

    const handleMouseMove = (e: MouseEvent) => {
      if (!startRef.current || !activeShapeRef.current) return;
      setRect(
        computeRect(
          startRef.current,
          { x: e.clientX, y: e.clientY },
          activeShapeRef.current
        )
      );
    };

    const handleMouseUp = (e: MouseEvent) => {
      if (!startRef.current || !activeShapeRef.current) return;
      const start = startRef.current;
      const kind = activeShapeRef.current;
      startRef.current = null;

      const finalRect = computeRect(
        start,
        { x: e.clientX, y: e.clientY },
        kind
      );
      setRect(null);

      if (finalRect.width < MIN_SHAPE_SIZE || finalRect.height < MIN_SHAPE_SIZE) {
        onCancel();
        return;
      }

      const topLeft = screenToFlowPosition({ x: finalRect.x, y: finalRect.y });
      const bottomRight = screenToFlowPosition({
        x: finalRect.x + finalRect.width,
        y: finalRect.y + finalRect.height,
      });

      const label = kind.charAt(0).toUpperCase() + kind.slice(1);
      onComplete({
        position: topLeft,
        size: {
          width: Math.max(MIN_SHAPE_SIZE, Math.round(bottomRight.x - topLeft.x)),
          height: Math.max(MIN_SHAPE_SIZE, Math.round(bottomRight.y - topLeft.y)),
        },
        shape: { kind, name: label },
      });
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        startRef.current = null;
        setRect(null);
        onCancel();
      }
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeShape, onCancel, onComplete, screenToFlowPosition]);

  if (!activeShape) return null;

  const defaultColor = getNoteColor('yellow');
  const label = activeShape.charAt(0).toUpperCase() + activeShape.slice(1);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();

    const point = { x: e.clientX, y: e.clientY };
    startRef.current = point;
    setRect({ x: point.x, y: point.y, width: 0, height: 0 });
  };

  return createPortal(
    <div
      data-shape-overlay="true"
      onMouseDown={handleMouseDown}
      className="fixed inset-0 z-50 cursor-crosshair select-none"
    >
      <div className="fixed top-16 left-1/2 -translate-x-1/2 pointer-events-none border border-neutral-300 dark:border-neutral-700 rounded-sm inset-shadow-sm inset-shadow-neutral-300/80 dark:inset-shadow-neutral-950/60 bg-white/80 dark:bg-neutral-900/80 backdrop-blur-md px-3 py-1.5 text-xs font-medium text-neutral-700 dark:text-neutral-200">
        Drag (or hold Ctrl) to draw {label} · Esc to cancel
      </div>

      <svg className="fixed inset-0 w-full h-full pointer-events-none">
        {rect && (activeShape === 'square' || activeShape === 'rectangle') && (
          <rect
            x={rect.x}
            y={rect.y}
            width={rect.width}
            height={rect.height}
            rx={4}
            fill={defaultColor.tintFill}
            stroke={defaultColor.strokeHex}
            strokeWidth={2}
          />
        )}

        {rect && activeShape === 'circle' && (
          <ellipse
            cx={rect.x + rect.width / 2}
            cy={rect.y + rect.height / 2}
            rx={rect.width / 2}
            ry={rect.height / 2}
            fill={defaultColor.tintFill}
            stroke={defaultColor.strokeHex}
            strokeWidth={2}
          />
        )}

        {rect && activeShape === 'triangle' && (
          <polygon
            points={`${rect.x + rect.width / 2},${rect.y} ${rect.x + rect.width},${rect.y + rect.height} ${rect.x},${rect.y + rect.height}`}
            fill={defaultColor.tintFill}
            stroke={defaultColor.strokeHex}
            strokeWidth={2}
            strokeLinejoin="round"
          />
        )}
      </svg>
    </div>,
    document.body
  );
};
