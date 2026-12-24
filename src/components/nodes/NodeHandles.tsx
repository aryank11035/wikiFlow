import { Handle, Position } from '@xyflow/react';
import { memo, type CSSProperties } from 'react';

const handleStyle: CSSProperties = {
  width: '10px',
  height: '10px',
  borderRadius: '2px',
  opacity: 0,
  pointerEvents: 'none',
};

const HANDLE_SIDES = [
  { side: 'top', position: Position.Top },
  { side: 'bottom', position: Position.Bottom },
  { side: 'left', position: Position.Left },
  { side: 'right', position: Position.Right },
] as const;

interface NodeHandlesProps {
  hover?: boolean;
  wrapSourceHandles?: boolean;
}

export const NodeHandles = memo(({ wrapSourceHandles = false }: NodeHandlesProps) => {
  const sourceHandles = HANDLE_SIDES.map(({ side, position }) => (
    <Handle
      key={`${side}-source`}
      type="source"
      position={position}
      id={`${side}-source`}
      isConnectable={false}
      style={{
        ...handleStyle,
        [side]: 0,
      }}
    />
  ));

  return (
    <>
      {HANDLE_SIDES.map(({ side, position }) => (
        <Handle
          key={`${side}-target`}
          type="target"
          position={position}
          id={`${side}-target`}
          isConnectable={false}
          style={{
            ...handleStyle,
            [side]: 0,
          }}
        />
      ))}

      {wrapSourceHandles ? (
        <div className="absolute flex items-center justify-center w-full h-full pointer-events-none">
          {sourceHandles}
        </div>
      ) : (
        sourceHandles
      )}
    </>
  );
});
