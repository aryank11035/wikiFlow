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
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MainPageNode } from './components/nodes/MainPageNode';
import { TitlePageNode } from './components/nodes/TitlePageNode';
import { ImagePageNode } from './components/nodes/ImgPageNode';
import { AboutNode } from './components/nodes/AboutNode';
import { StickyNode } from './components/nodes/StickyNode';
import { UploadNode } from './components/nodes/UploadNode';
import { VideoNode } from './components/nodes/VideoNode';
import { ShapeNode } from './components/nodes/ShapeNode';
import { withNodeAnimation } from './components/nodes/withNodeAnimation';
import { MenuPanel } from './components/panels/MenuPanel';
import { NodeActionPanelContext } from './components/provider/node-action-panel-context';
import { SearchPanel } from './components/panels/SearchPanel';
import { ShapeDrawOverlay } from './components/panels/ShapeDrawOverlay';
import { SideToolsPanel } from './components/panels/SideToolsPanel';
import { ThemePill } from './components/panels/ThemePill';
import { ZoomPanel } from './components/panels/ZoomPanel';
import { ThemeContext } from './components/provider/theme-context';
import CustomClickableEdge from './components/CustomEdge';
import { OffsetConnectionLine } from './components/CustomConnectionLine';
import { calculateBestHandles } from './helpers/calculate-best-handles';
import { createNodeId, useNodeAction } from './helpers/create-node';
import { useDeleteActions } from './helpers/delete-node';
import { playPopSfx } from './helpers/pop-sfx';
import { playSfx } from './helpers/sfx';
import { useCollapseNodes } from './helpers/use-collapse-nodes';
import { useCtrlPan } from './helpers/use-ctrl-pan';
import { useFlowInteractions } from './helpers/use-flow-interactions';
import { useIframeBridge } from './helpers/use-iframe-bridge';
import type { ShapeData, ShapeKind, WikiFlowEdge, WikiFlowNode } from './types/flow';

const nodeTypes = {
  mainPageNode: withNodeAnimation(MainPageNode),
  titlePageNode: withNodeAnimation(TitlePageNode),
  imagePageNode: withNodeAnimation(ImagePageNode),
  aboutNode: withNodeAnimation(AboutNode),
  stickyNode: withNodeAnimation(StickyNode),
  uploadNode: withNodeAnimation(UploadNode),
  videoNode: withNodeAnimation(VideoNode),
  shapeNode: withNodeAnimation(ShapeNode),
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
  const [selectionBoxEnabled] = useState(false);
  const [activeModal, setActiveModal] = useState<
    'search' | 'video' | 'save' | 'saved' | null
  >(null);
  const [activeShapeTool, setActiveShapeTool] = useState<ShapeKind | null>(null);
  const [actionPanelNodeId, setActionPanelNodeId] = useState<string | null>(null);
  const [connectingFromNodeId, setConnectingFromNodeId] = useState<string | null>(null);
  const [isDark, setIsDark] = useState<boolean>(getInitialDarkMode);

  const shapeDragRef = useRef<{
    shapeId: string;
    startShapePos: { x: number; y: number };
    children: Array<{ id: string; startPos: { x: number; y: number } }>;
  } | null>(null);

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

  const handleNodeDragStart = useCallback(
    (_event: React.MouseEvent, draggedNode: Node) => {
      onNodeDragStart();

      if (draggedNode.type !== 'shapeNode') {
        shapeDragRef.current = null;
        return;
      }

      const shapeW =
        draggedNode.measured?.width ??
        (typeof draggedNode.style?.width === 'number'
          ? draggedNode.style.width
          : 0);
      const shapeH =
        draggedNode.measured?.height ??
        (typeof draggedNode.style?.height === 'number'
          ? draggedNode.style.height
          : 0);

      const minX = draggedNode.position.x;
      const maxX = draggedNode.position.x + shapeW;
      const minY = draggedNode.position.y;
      const maxY = draggedNode.position.y + shapeH;

      const children = nodesRef.current
        .filter((n) => {
          if (n.id === draggedNode.id || n.type === 'shapeNode') return false;
          if (n.data?.isCollapsed) return false;
          const w =
            n.measured?.width ??
            (typeof n.style?.width === 'number' ? n.style.width : 0);
          const h =
            n.measured?.height ??
            (typeof n.style?.height === 'number' ? n.style.height : 0);
          const cx = n.position.x + w / 2;
          const cy = n.position.y + h / 2;
          return cx >= minX && cx <= maxX && cy >= minY && cy <= maxY;
        })
        .map((n) => ({ id: n.id, startPos: { ...n.position } }));

      shapeDragRef.current = {
        shapeId: draggedNode.id,
        startShapePos: { ...draggedNode.position },
        children,
      };
    },
    [onNodeDragStart]
  );

  const handleNodeDragStop = useCallback(() => {
    shapeDragRef.current = null;
    onNodeDragStop();
  }, [onNodeDragStop]);

  const onNodeDrag = useCallback(
    (_e: React.MouseEvent, draggedNode: Node) => {
      moveCollapsedChildren(draggedNode);

      const activeShapeDrag = shapeDragRef.current;
      const movedIds = new Set<string>([draggedNode.id]);
      let nextNodesSnapshot = nodesRef.current;

      if (
        activeShapeDrag &&
        activeShapeDrag.shapeId === draggedNode.id &&
        activeShapeDrag.children.length > 0
      ) {
        const dx = draggedNode.position.x - activeShapeDrag.startShapePos.x;
        const dy = draggedNode.position.y - activeShapeDrag.startShapePos.y;
        const childTargetMap = new Map(
          activeShapeDrag.children.map((child) => {
            movedIds.add(child.id);
            return [
              child.id,
              { x: child.startPos.x + dx, y: child.startPos.y + dy },
            ];
          })
        );

        nextNodesSnapshot = nodesRef.current.map((n) => {
          const target = childTargetMap.get(n.id);
          return target ? { ...n, position: target } : n;
        });

        setNodes((currentNodes) =>
          currentNodes.map((n) => {
            const target = childTargetMap.get(n.id);
            return target ? { ...n, position: target } : n;
          })
        );
      }

      setEdges((currentEdges) => {
        let changed = false;
        const nextEdges = currentEdges.map((edge) => {
          if (!movedIds.has(edge.source) && !movedIds.has(edge.target)) {
            return edge;
          }

          const sourceNode =
            edge.source === draggedNode.id
              ? draggedNode
              : nextNodesSnapshot.find((n) => n.id === edge.source);
          const targetNode =
            edge.target === draggedNode.id
              ? draggedNode
              : nextNodesSnapshot.find((n) => n.id === edge.target);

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
    [moveCollapsedChildren, setEdges, setNodes]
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

  const closeActionPanel = useCallback(() => {
    setActionPanelNodeId(null);
  }, []);

  const clearPanelAndConnect = useCallback(() => {
    setActionPanelNodeId(null);
    setConnectingFromNodeId(null);
  }, []);

  const startConnect = useCallback((nodeId: string) => {
    setActionPanelNodeId(null);
    setConnectingFromNodeId((prev) => (prev === nodeId ? null : nodeId));
  }, []);

  useEffect(() => {
    if (!actionPanelNodeId && !connectingFromNodeId) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        clearPanelAndConnect();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [actionPanelNodeId, clearPanelAndConnect, connectingFromNodeId]);

  const onNodeClick = useCallback(
    (event: React.MouseEvent, node: Node) => {
      if (connectingFromNodeId) {
        event.stopPropagation();
        if (node.type === 'shapeNode') return;
        if (connectingFromNodeId === node.id) {
          setConnectingFromNodeId(null);
          return;
        }

        const sourceNode = nodesRef.current.find((n) => n.id === connectingFromNodeId);
        if (!sourceNode) {
          setConnectingFromNodeId(null);
          return;
        }

        const { sourceHandle, targetHandle } = calculateBestHandles(
          sourceNode,
          node
        );

        setEdges((currentEdges) => {
          const alreadyConnected = currentEdges.some(
            (edge) =>
              (edge.source === sourceNode.id && edge.target === node.id) ||
              (edge.source === node.id && edge.target === sourceNode.id)
          );
          if (alreadyConnected) return currentEdges;

          return addEdge(
            {
              source: sourceNode.id,
              sourceHandle,
              target: node.id,
              targetHandle,
              type: 'customEdge',
            },
            currentEdges
          );
        });

        playSfx('success');
        setConnectingFromNodeId(null);
        return;
      }

      if (!event.shiftKey) return;
      if (node.type === 'videoNode') return;
      event.stopPropagation();
      playSfx('click');
      setActionPanelNodeId((prev) => (prev === node.id ? null : node.id));
    },
    [connectingFromNodeId, setEdges]
  );

  const nodeActionPanelValue = useMemo(
    () => ({
      activeNodeId: actionPanelNodeId,
      connectingFromNodeId,
      closePanel: closeActionPanel,
      startConnect,
    }),
    [actionPanelNodeId, closeActionPanel, connectingFromNodeId, startConnect]
  );

  const handleShapeSelect = useCallback((kind: ShapeKind) => {
    setActiveModal(null);
    setActionPanelNodeId(null);
    setConnectingFromNodeId(null);
    setActiveShapeTool(kind);
  }, []);

  const handleShapeComplete = useCallback(
    ({
      position,
      size,
      shape,
    }: {
      position: { x: number; y: number };
      size: { width: number; height: number };
      shape: ShapeData;
    }) => {
      const id = createNodeId('shape');
      const newShapeNode: WikiFlowNode = {
        id,
        position,
        style: size,
        zIndex: 0,
        type: 'shapeNode',
        data: {
          label: shape.name || shape.kind,
          color: 'yellow',
          shape,
        },
      };

      playPopSfx('enter', id, { waitForUnlock: true });
      // Prepend so newly drawn shapes always stay behind existing nodes inside them
      setNodes((currentNodes) => [newShapeNode, ...currentNodes]);
      setActiveShapeTool(null);
    },
    [setNodes]
  );

  return (
    <ThemeContext.Provider value={isDark}>
    <NodeActionPanelContext.Provider value={nodeActionPanelValue}>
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
        nodesConnectable={false}
        connectOnClick={false}
        onNodeDragStart={handleNodeDragStart}
        onNodeDrag={onNodeDrag}
        onNodeDragStop={handleNodeDragStop}
        onConnectStart={onConnectStart}
        onConnectEnd={onConnectEnd}
        onMoveStart={onMoveStart}
        onMoveEnd={onMoveEnd}
        onNodeClick={onNodeClick}
        onPaneClick={clearPanelAndConnect}
        onEdgeClick={onEdgeClick}
        onSelectionChange={handleSelectionChange}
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
            isAnyModalOpen={activeModal !== null || activeShapeTool !== null}
            onOpenSearch={() => setActiveModal('search')}
            onSelectShape={handleShapeSelect}
          />
        </Panel>
        <Panel position="top-right">
          <ZoomPanel />
        </Panel>
        <Panel position="bottom-right">
          <ThemePill isDark={isDark} onToggle={toggleDarkMode} />
        </Panel>
        <ShapeDrawOverlay
          activeShape={activeShapeTool}
          onCancel={() => setActiveShapeTool(null)}
          onComplete={handleShapeComplete}
        />
      </ReactFlow>
    </div>
    </NodeActionPanelContext.Provider>
    </ThemeContext.Provider>
  );
}
