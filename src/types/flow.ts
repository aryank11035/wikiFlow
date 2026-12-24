import type { Edge, Node } from '@xyflow/react';
import type { VideoSourceData, VideoTimestamp } from '../helpers/video-utils';

export type ShapeKind = 'square' | 'rectangle' | 'circle' | 'triangle';

export interface ShapeData {
  kind: ShapeKind;
  name?: string;
}

export type WikiFlowNodeType =
  | 'mainPageNode'
  | 'titlePageNode'
  | 'imagePageNode'
  | 'aboutNode'
  | 'stickyNode'
  | 'uploadNode'
  | 'videoNode'
  | 'shapeNode';

export interface WikiFlowNodeData extends Record<string, unknown> {
  label: string;
  data?: string;
  text?: string;
  color?: string;
  shape?: ShapeData;
  pdf?: File;
  video?: VideoSourceData;
  timestamp?: VideoTimestamp;
  isCollapsed?: boolean;
  isHiddenBehindParent?: boolean;
  isTreeCollapsed?: boolean;
  isExiting?: boolean;
}

export type WikiFlowNode = Node<WikiFlowNodeData, WikiFlowNodeType>;
export type WikiFlowEdge = Edge;

export interface CreateNodeOptions {
  id: string;
  position: { x: number; y: number };
  label: string;
  type: WikiFlowNodeType;
  title?: string;
  style?: { width: number; height: number };
  pdf?: File;
  extraData?: Partial<WikiFlowNodeData>;
}
