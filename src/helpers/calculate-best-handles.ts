import type { Node } from '@xyflow/react';

export function calculateBestHandles(sourceNode: Node, targetNode: Node) {
  const sourceCenterX = sourceNode.position.x + (sourceNode.measured?.width || 0) / 2;
  const sourceCenterY = sourceNode.position.y + (sourceNode.measured?.height || 0) / 2;
  const targetCenterX = targetNode.position.x + (targetNode.measured?.width || 0) / 2;
  const targetCenterY = targetNode.position.y + (targetNode.measured?.height || 0) / 2;

  const deltaX = targetCenterX - sourceCenterX;
  const deltaY = targetCenterY - sourceCenterY;

  if (Math.abs(deltaX) > Math.abs(deltaY)) {
    return deltaX > 0
      ? { sourceHandle: 'right-source', targetHandle: 'left-target' }
      : { sourceHandle: 'left-source', targetHandle: 'right-target' };
  }

  return deltaY > 0
    ? { sourceHandle: 'bottom-source', targetHandle: 'top-target' }
    : { sourceHandle: 'top-source', targetHandle: 'bottom-target' };
}
