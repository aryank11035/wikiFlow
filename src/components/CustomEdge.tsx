
import { memo } from 'react';
import { BaseEdge, getBezierPath, Position, type EdgeProps } from '@xyflow/react';

const END_OFFSET = 6;
const SQUARE_SIZE = 5;

function offsetPoint(x: number, y: number, position: Position, amount: number) {
  switch (position) {
    case Position.Top:
      return { x, y: y - amount };
    case Position.Bottom:
      return { x, y: y + amount };
    case Position.Left:
      return { x: x - amount, y };
    case Position.Right:
      return { x: x + amount, y };
    default:
      return { x, y };
  }
}

const CustomClickableEdge = memo(function CustomClickableEdge({ 

  sourceX, 
  sourceY, 
  targetX, 
  targetY, 
  sourcePosition, 
  targetPosition, 
  style = {}, 
  markerEnd,
  selected
}: EdgeProps) {
  const start = offsetPoint(sourceX, sourceY, sourcePosition, END_OFFSET);
  const end = offsetPoint(targetX, targetY, targetPosition, END_OFFSET);

  const [edgePath] = getBezierPath({
    sourceX: start.x,
    sourceY: start.y,
    sourcePosition,
    targetX: end.x,
    targetY: end.y,
    targetPosition,
  });

  const edgeStyle = selected 
    ? { 
        ...style, 
        stroke: '#4299e1', 
        strokeWidth: 2,
        strokeDasharray: '5, 5', 
      } 
    : {
        ...style,
        stroke: '#b1b1b7',
        strokeWidth: 2,
      };

  const half = SQUARE_SIZE / 2;
  const squareFill = selected ? '#4299e1' : '#b1b1b7';

  return (
    <>
      <BaseEdge path={edgePath} markerEnd={markerEnd} style={edgeStyle} interactionWidth={30}
/>
      {selected && (
        <BaseEdge 
        interactionWidth={30}

          path={edgePath} 
          style={{
            stroke: '#4299e1', 
            strokeWidth: 2,
            strokeOpacity: 0.5,
            strokeDasharray: '5, 5',
            opacity: style.opacity,
          }} 
        />
      )}
      <g
        style={{
          opacity: style.opacity,
          transition: style.transition,
          pointerEvents: 'none',
        }}
      >
        <rect
          x={start.x - half}
          y={start.y - half}
          width={SQUARE_SIZE}
          height={SQUARE_SIZE}
          rx={1}
          fill={squareFill}
        />
        <rect
          x={end.x - half}
          y={end.y - half}
          width={SQUARE_SIZE}
          height={SQUARE_SIZE}
          rx={1}
          fill={squareFill}
        />
      </g>
    </>
  );
})

export default CustomClickableEdge;