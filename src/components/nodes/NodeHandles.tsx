import { Handle, Position } from '@xyflow/react';
import { memo, type CSSProperties } from 'react';

const handleStyle: CSSProperties = {
  width: '10px',
  height: '10px',
  background: '#a3a3a3', // neutral-400
  borderColor: '#737373', // neutral-500
  borderRadius: '2px',
  zIndex: 10,
  cursor: 'pointer',
};

const HANDLE_SIDES = [
  { side: 'top', position: Position.Top },
  { side: 'bottom', position: Position.Bottom },
  { side: 'left', position: Position.Left },
  { side: 'right', position: Position.Right },
] as const;

interface NodeHandlesProps {
  hover: boolean;
  wrapSourceHandles?: boolean;
}

export const NodeHandles = memo(({ hover, wrapSourceHandles = false }: NodeHandlesProps) => {
  const sourceHandles = HANDLE_SIDES.map(({ side, position }) => (
    <Handle
      key={`${side}-source`}
      type="source"
      position={position}
      id={`${side}-source`}
      style={{
        ...handleStyle,
        [side]: hover ? 0 : 5,
        opacity: hover ? 1 : 0,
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
          style={{
            ...handleStyle,
            [side]: 5,
            opacity: 0,
          }}
        />
      ))}

      {wrapSourceHandles ? (
        <div className="absolute flex items-center justify-center w-full h-full">
          {sourceHandles}
        </div>
      ) : (
        sourceHandles
      )}
    </>
  );
});
