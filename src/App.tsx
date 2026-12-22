import './App.css';
import '@xyflow/react/dist/style.css';

import {
  addEdge,
  Panel,
  ReactFlow,
  SelectionMode,
  useEdgesState,
  useNodesState,
} from '@xyflow/react';
import type { Connection, Edge, Node } from '@xyflow/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { MainPageNode } from './components/nodes/MainPageNode';
import { TitlePageNode } from './components/nodes/TitlePageNode';
import { ImagePageNode } from './components/nodes/ImgPageNode';
import { AboutNode } from './components/nodes/AboutNode';
import { StickyNode } from './components/nodes/StickyNode';
import { UploadNode } from './components/nodes/UploadNode';
import { VideoNode } from './components/nodes/VideoNode';
import { withNodeAnimation } from './components/nodes/withNodeAnimation';
import { MenuPanel } from './components/panels/MenuPanel';
import { SearchPanel } from './components/panels/SearchPanel';
import { SideToolsPanel } from './components/panels/SideToolsPanel';
import { ThemePill } from './components/panels/ThemePill';
import { ZoomPanel } from './components/panels/ZoomPanel';
import { ThemeContext } from './components/provider/theme-context';
import CustomClickableEdge from './components/CustomEdge';
import { OffsetConnectionLine } from './components/CustomConnectionLine';
import { calculateBestHandles } from './helpers/calculate-best-handles';
import { useNodeAction } from './helpers/create-node';
import { useDeleteActions } from './helpers/delete-node';
import { useCollapseNodes } from './helpers/use-collapse-nodes';
import { useCtrlPan } from './helpers/use-ctrl-pan';
import { useFlowInteractions } from './helpers/use-flow-interactions';
import { useIframeBridge } from './helpers/use-iframe-bridge';
import type { WikiFlowEdge, WikiFlowNode } from './types/flow';

const nodeTypes = {
  mainPageNode: withNodeAnimation(MainPageNode),
  titlePageNode: withNodeAnimation(TitlePageNode),
  imagePageNode: withNodeAnimation(ImagePageNode),
  aboutNode: withNodeAnimation(AboutNode),
  stickyNode: withNodeAnimation(StickyNode),
  uploadNode: withNodeAnimation(UploadNode),
  videoNode: withNodeAnimation(VideoNode),
};

const edgeTypes = {
  customEdge: CustomClickableEdge,
};

const initialNodes: WikiFlowNode[] = [
  {
    id: 'mainPageNode',
    position: { x: -200, y: 0 },
    data: { label: 'mainPageNode' },
    type: 'mainPageNode',
  },
  {
    id: 'stickyNode',
    position: { x: 1000, y: 500 },
    style: {
      width: 240,
      height: 150,
    },
    data: {
      label: 'stickyNode',
      text: 'Drag the canvas to move, Scroll + Ctrl to zoom',
    },
    type: 'stickyNode',
  },
];

const initialEdges: WikiFlowEdge[] = [];

const proOptions = { hideAttribution: true };
const fitViewOptions = { padding: 0.25 };
const THEME_STORAGE_KEY = 'wikiflow-theme';

function getInitialDarkMode(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
  } catch {
    return false;
  }
}

export default function App() {
  const [nodes, setNodes, onNodesChange] = useNodesState<WikiFlowNode>(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState<WikiFlowEdge>(initialEdges);
  const [selectionBoxEnabled, setSelectionBoxEnabled] = useState(false);
  const [activeModal, setActiveModal] = useState<
    'search' | 'video' | 'save' | 'saved' | null
  >(null);
  const [isDark, setIsDark] = useState<boolean>(getInitialDarkMode);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors (e.g., private browsing restrictions)
    }
  }, [isDark]);

  const toggleDarkMode = useCallback(() => {
    setIsDark((prev) => !prev);
  }, []);

  const nodesRef = useRef<WikiFlowNode[]>(nodes);
  const edgesRef = useRef<WikiFlowEdge[]>(edges);

  useEffect(() => {
    nodesRef.current = nodes;
  }, [nodes]);

  useEffect(() => {
    edgesRef.current = edges;
  }, [edges]);

  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const { createNewNode } = useNodeAction();
  const { deleteEdge, deleteNode } = useDeleteActions();

  const { moveCollapsedChildren } = useCollapseNodes({
    nodesRef,
    edgesRef,
    setNodes,
    setEdges,
  });
  useIframeBridge({ nodesRef, createNewNode, setEdges });

  const {
    clearAllInteractions,
    onNodeDragStart,
    onNodeDragStop,
    onConnectStart,
    onConnectEnd,
    onMoveStart,
    onMoveEnd,
  } = useFlowInteractions(wrapperRef);

  useCtrlPan(clearAllInteractions);

  const onConnect = useCallback(
    (connection: Connection) => {
      setEdges((eds) => addEdge({ ...connection, type: 'customEdge' }, eds));
    },
    [setEdges]
  );

  const handleSelectionChange = useCallback(
    (params: { nodes: Node[]; edges: Edge[] }) => {
      if (params.nodes.length === 0 && params.edges.length === 0) return;
      deleteEdge(params.edges.map((edg) => edg.id));
      deleteNode(params.nodes.map((nod) => nod.id));
    },
    [deleteEdge, deleteNode]
  );

  const onNodeDrag = useCallback(
    (_e: React.MouseEvent, draggedNode: Node) => {
      moveCollapsedChildren(draggedNode);

      setEdges((currentEdges) => {
        let changed = false;
        const nextEdges = currentEdges.map((edge) => {
          if (edge.source !== draggedNode.id && edge.target !== draggedNode.id) {
            return edge;
          }

          const sourceNode =
            edge.source === draggedNode.id
              ? draggedNode
              : nodesRef.current.find((n) => n.id === edge.source);
          const targetNode =
            edge.target === draggedNode.id
              ? draggedNode
              : nodesRef.current.find((n) => n.id === edge.target);

          if (!sourceNode || !targetNode) return edge;

          const { sourceHandle, targetHandle } = calculateBestHandles(
            sourceNode,
            targetNode
          );

          if (
            edge.sourceHandle === sourceHandle &&
            edge.targetHandle === targetHandle
          ) {
            return edge;
          }

          changed = true;
          return { ...edge, sourceHandle, targetHandle };
        });

        return changed ? nextEdges : currentEdges;
      });
    },
    [moveCollapsedChildren, setEdges]
  );

  const handleMainPage = useCallback(() => {
    createNewNode({
      id: `mainPageNode-${Date.now()}`,
      position: { x: 600, y: 100 },
      label: 'mainPageNode',
      type: 'mainPageNode',
      title: 'mainPageNode',
    });
  }, [createNewNode]);

  const onEdgeClick = useCallback(
    (_event: React.MouseEvent, edge: Edge) => {
      deleteEdge([edge.id]);
    },
    [deleteEdge]
  );

  const enableShift = useCallback(() => {
    setSelectionBoxEnabled(true);
  }, []);

  return (
    <ThemeContext.Provider value={isDark}>
    <div ref={wrapperRef} style={{ height: '100vh', width: '100%' }}>
      <ReactFlow
        colorMode={isDark ? 'dark' : 'light'}
        proOptions={proOptions}
        nodes={nodes}
        edges={edges}
        connectionLineComponent={OffsetConnectionLine}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeDragStart={onNodeDragStart}
        onNodeDrag={onNodeDrag}
        onNodeDragStop={onNodeDragStop}
        onConnectStart={onConnectStart}
        onConnectEnd={onConnectEnd}
        onMoveStart={onMoveStart}
        onMoveEnd={onMoveEnd}
        onEdgeClick={onEdgeClick}
        onSelectionChange={handleSelectionChange}
        onSelectionDrag={enableShift}
        selectionOnDrag={selectionBoxEnabled}
        panOnDrag={!selectionBoxEnabled}
        selectionMode={SelectionMode.Partial}
        zoomOnScroll={false}
        panOnScroll={true}
        minZoom={0.1}
        maxZoom={4}
        fitView
        fitViewOptions={fitViewOptions}
      >
        <Panel position="top-center">
          <SearchPanel
            isOpen={activeModal === 'search'}
            onOpen={() => setActiveModal('search')}
            onClose={() => setActiveModal(null)}
          />
        </Panel>
        <Panel position="center-left">
          <SideToolsPanel
            activeModal={
              activeModal === 'video' ||
              activeModal === 'save' ||
              activeModal === 'saved'
                ? activeModal
                : null
            }
            onOpenModal={(modal) => setActiveModal(modal)}
            onCloseModal={() => setActiveModal(null)}
          />
        </Panel>
        <Panel position="bottom-center">
          <MenuPanel
            handleMainPage={handleMainPage}
            enableShift={enableShift}
            isAnyModalOpen={activeModal !== null}
            onOpenSearch={() => setActiveModal('search')}
          />
        </Panel>
        <Panel position="top-right">
          <ZoomPanel />
        </Panel>
        <Panel position="bottom-right">
          <ThemePill isDark={isDark} onToggle={toggleDarkMode} />
        </Panel>
      </ReactFlow>
    </div>
    </ThemeContext.Provider>
  );
}
