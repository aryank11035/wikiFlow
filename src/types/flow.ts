import type { Edge, Node } from '@xyflow/react';
import type { VideoSourceData, VideoTimestamp } from '../helpers/video-utils';

export type WikiFlowNodeType =
  | 'mainPageNode'
  | 'titlePageNode'
  | 'imagePageNode'
  | 'aboutNode'
  | 'stickyNode'
  | 'uploadNode'
  | 'videoNode';

export interface WikiFlowNodeData extends Record<string, unknown> {
  label: string;
  data?: string;
  text?: string;
  color?: string;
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
