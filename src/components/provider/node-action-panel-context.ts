import { createContext } from 'react';

export interface NodeActionPanelContextValue {
  activeNodeId: string | null;
  connectingFromNodeId: string | null;
  closePanel: () => void;
  startConnect: (nodeId: string) => void;
}

export const NodeActionPanelContext = createContext<NodeActionPanelContextValue>({
  activeNodeId: null,
  connectingFromNodeId: null,
  closePanel: () => {},
  startConnect: () => {},
});
