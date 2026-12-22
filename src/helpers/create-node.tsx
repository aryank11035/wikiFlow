import { useCallback } from 'react';
import { useReactFlow } from '@xyflow/react';
import type { CreateNodeOptions, WikiFlowNode } from '../types/flow';
import { playPopSfx } from './pop-sfx';

export function createNodeId(prefix: string): string {
  return `${prefix}-${Date.now()}`;
}

export const useNodeAction = () => {
  const { setNodes } = useReactFlow();

  const createNewNode = useCallback(
    ({
      id,
      position,
      label,
      type,
      title,
      style,
      pdf,
      extraData,
    }: CreateNodeOptions) => {
      const newNode: WikiFlowNode = {
        id,
        position: { x: position.x, y: position.y },
        ...(style && { style }),
        data: {
          label,
          data: title ?? '',
          ...(pdf && { pdf }),
          ...(extraData || {}),
        },
        type,
      };
      playPopSfx('enter', id, { waitForUnlock: true });
      setNodes((nodes) => [...nodes, newNode]);
    },
    [setNodes]
  );

  return { createNewNode };
};
