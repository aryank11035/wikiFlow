import { useReactFlow } from '@xyflow/react';
import { memo, useContext, useRef, useState } from 'react';
import { StickyNote } from 'lucide-react';
import { getNoteColor, NOTE_COLORS, type NoteColorId } from '../../helpers/note-colors';
import { playSfx } from '../../helpers/sfx';
import type { ShapeData } from '../../types/flow';
import { AnimatedNodePanel } from '../panels/AnimatedNodePanel';
import { NodeActionPanelContext } from '../panels/NodeSidePanel';

interface ShapeNodeData {
  shape?: ShapeData;
  color?: string;
  isCollapsed?: boolean;
}

export const ShapeNode = memo(
  ({ id, data }: { id: string; data: ShapeNodeData }) => {
    const { updateNodeData } = useReactFlow();
    const { activeNodeId } = useContext(NodeActionPanelContext);

    const shape: ShapeData = data?.shape ?? { kind: 'rectangle', name: 'Shape' };
    const activeColor = getNoteColor(data?.color);

    const [isEditingName, setIsEditingName] = useState(false);
    const [nameValue, setNameValue] = useState(shape.name ?? '');
    const inputRef = useRef<HTMLInputElement>(null);

    const showColorPanel = activeNodeId === id && !data?.isCollapsed;

    const handleColorChange = (colorId: NoteColorId) => {
      if (colorId === activeColor.id) return;
      playSfx('click');
      updateNodeData(id, { color: colorId });
    };

    const startEditingName = (e: React.MouseEvent) => {
      e.stopPropagation();
      setIsEditingName(true);
      setTimeout(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      }, 0);
    };

    const commitName = () => {
      setIsEditingName(false);
      updateNodeData(id, {
        shape: { ...shape, name: nameValue.trim() },
      });
    };

    return (
      <div className="relative w-full h-full">
        {/* Shape SVG body: solid colored border with transparent tinted interior */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full overflow-visible"
        >
          {(shape.kind === 'square' || shape.kind === 'rectangle') && (
            <rect
              x={0}
              y={0}
              width={100}
              height={100}
              rx={2}
              fill={activeColor.tintFill}
              stroke={activeColor.strokeHex}
              strokeWidth={2}
              vectorEffect="non-scaling-stroke"
            />
          )}

          {shape.kind === 'circle' && (
            <ellipse
              cx={50}
              cy={50}
              rx={50}
              ry={50}
              fill={activeColor.tintFill}
              stroke={activeColor.strokeHex}
              strokeWidth={2}
              vectorEffect="non-scaling-stroke"
            />
          )}

          {shape.kind === 'triangle' && (
            <polygon
              points="50,0 100,100 0,100"
              fill={activeColor.tintFill}
              stroke={activeColor.strokeHex}
              strokeWidth={2}
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          )}
        </svg>

        {/* Editable top-left label in matching shape color */}
        <div
          className="absolute bottom-full left-0 mb-1 max-w-full z-10"
          onDoubleClick={startEditingName}
        >
          {isEditingName ? (
            <input
              ref={inputRef}
              type="text"
              value={nameValue}
              onChange={(e) => setNameValue(e.target.value)}
              onBlur={commitName}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === 'Escape') {
                  commitName();
                }
              }}
              placeholder="Shape name"
              style={{ color: activeColor.strokeHex }}
              className="nodrag nopan bg-transparent outline-none text-xs font-semibold border-b border-current px-0.5 min-w-16"
            />
          ) : (
            <span
              onClick={startEditingName}
              style={{ color: activeColor.strokeHex }}
              title="Click to rename shape"
              className="nodrag block text-xs font-semibold truncate cursor-text px-0.5 select-none"
            >
              {shape.name || 'Shape'}
            </span>
          )}
        </div>

        {/* Overflow-hidden clip box strictly below the shape so the hidden panel
            can NEVER be seen through the shape's transparent interior */}
        <div className="absolute left-1/2 -translate-x-1/2 top-full pt-2 pb-1 px-1 overflow-hidden z-10 pointer-events-none">
          <AnimatedNodePanel
            side="bottom"
            visible={showColorPanel}
            offset={48}
            className="h-fit w-fit flex items-center gap-1.5 px-2 py-1"
          >
            {NOTE_COLORS.map((swatch) => {
              const isSelected = swatch.id === activeColor.id;
              return (
                <button
                  key={swatch.id}
                  type="button"
                  aria-label={`Set shape color to ${swatch.label}`}
                  aria-pressed={isSelected}
                  title={swatch.label}
                  onClick={() => handleColorChange(swatch.id)}
                  className={`flex items-center justify-center rounded-xs cursor-pointer transition-transform duration-150 ${
                    isSelected
                      ? 'scale-120'
                      : 'opacity-85 hover:opacity-100 hover:scale-110'
                  }`}
                >
                  <StickyNote
                    className="size-3.5"
                    fill={swatch.swatchFill}
                    stroke={swatch.swatchStroke}
                    strokeWidth={1.5}
                  />
                </button>
              );
            })}
          </AnimatedNodePanel>
        </div>
      </div>
    );
  }
);
