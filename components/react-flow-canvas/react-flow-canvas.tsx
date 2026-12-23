"use client"

import {
   ReactFlow,
    applyEdgeChanges,
    applyNodeChanges,
    addEdge,
    NodeChange,
    EdgeChange,
    Connection,
    type CoordinateExtent,
    type Edge,
    type Node,
    type NodeMouseHandler,
    ReactFlowProvider,
    useReactFlow,
    NodeTypes,
    Controls,
    Panel,
} from "@xyflow/react"

import { useCallback, useEffect, useState, useContext } from "react"
import '@xyflow/react/dist/style.css'; 
import { DepthBackground } from "./depth-background"
import { GrowEdge } from "./grow-edge"
import { desktopNodes, desktopEdges, mobileNodes, mobileEdges } from "@/components/nodes/home-nodes/home-nodes-config"
import { DebugContext } from '@/components/nodes/home-nodes/debug-context'
import { saveNodeCoordinates } from "@/app/actions"
import { FaGithub } from "react-icons/fa"
import { isOnCanvasEditingAllowed } from "@/static/constant-vals";
import { MOBILE_QUERY, REDUCED_MOTION_QUERY, useMediaQuery } from "@/hooks/use-media-query";

// Phone layout: one column, locked horizontally so vertical swipes don't drift.
const MOBILE_COLUMN = 327;
const MOBILE_GUTTER = 24;
const mobileBottom = Math.max(...mobileNodes.map((n) => n.position.y)) + 400;
const mobileExtent: CoordinateExtent = [
  [-MOBILE_GUTTER, -MOBILE_GUTTER],
  [MOBILE_COLUMN + MOBILE_GUTTER, mobileBottom],
];
const mobileZoom = () => Math.min(1.25, window.innerWidth / (MOBILE_COLUMN + MOBILE_GUTTER * 2));

const edgeTypes = { grow: GrowEdge };

const navButtonClass = "relative flex items-center justify-center h-9 first:rounded-l-[11px] last:rounded-r-[11px] text-black hover:bg-black hover:text-white focus-visible:z-10 transition-colors duration-150";

function Flow({ nodeTypes, isMobile }: { nodeTypes: NodeTypes; isMobile: boolean }) {
  const { showCoordinates, setShowCoordinates } = useContext(DebugContext);
  const { fitView, setCenter, setViewport } = useReactFlow();
  const prefersReducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const cameraDuration = prefersReducedMotion ? 0 : 800;
  const [nodes, setNodes] = useState<Node[]>(isMobile ? mobileNodes : desktopNodes)
  const [edges, setEdges] = useState<Edge[]>(isMobile ? mobileEdges : desktopEdges)
  const [isSaving, setIsSaving] = useState(false);

  // Phones scroll a column, so "home" is its top; elsewhere it is the whole graph.
  const showOnMobile = useCallback((y: number) => {
    const zoom = mobileZoom();
    setViewport({ x: (window.innerWidth - MOBILE_COLUMN * zoom) / 2, y: (MOBILE_GUTTER - y) * zoom, zoom }, { duration: cameraDuration });
  }, [setViewport, cameraDuration]);

  const showHome = useCallback(() => {
    if (isMobile) showOnMobile(0);
    else fitView({ duration: cameraDuration, padding: 0.08 });
  }, [isMobile, showOnMobile, fitView, cameraDuration]);

  useEffect(() => {
    const timer = setTimeout(showHome, 100);
    return () => clearTimeout(timer);
  }, [showHome]);

  const onNodeClick = useCallback<NodeMouseHandler>((_event, node) => {
    if (isMobile) return; // cards already fill the screen; a tap shouldn't move the reader
    const x = node.position.x + (node.measured?.width ?? 0) / 2;
    const y = node.position.y + (node.measured?.height ?? 0) / 2;
    setCenter(x, y, { zoom: 1.2, duration: cameraDuration });
  }, [isMobile, setCenter, cameraDuration]);

  const onPaneClick = useCallback(() => {
    if (!isMobile) showHome();
  }, [isMobile, showHome]);

  const onSavePositions = useCallback(async () => {
    setIsSaving(true);
    try {
      const positions = nodes.map(n => ({ id: n.id, x: n.position.x, y: n.position.y }));
      await saveNodeCoordinates(positions, isMobile ? 'mobile' : 'desktop');
      alert('✅ Positions saved to source code!');
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'An unexpected error occurred.';
      alert('Failed to save: ' + message);
    } finally {
      setIsSaving(false);
    }
  }, [nodes, isMobile]);

  // Focus camera on a specific node by id
  const focusNode = useCallback((id: string) => {
    const node = nodes.find(n => n.id === id);
    if (!node) return;
    if (isMobile) return showOnMobile(node.position.y - (id === 'git' ? 36 : 0)); // clear the GitHub pill
    const x = node.position.x + (node.measured?.width ?? 300) / 2;
    const y = node.position.y + (node.measured?.height ?? 200) / 2;
    setCenter(x, y, { zoom: 1.3, duration: cameraDuration });
  }, [nodes, isMobile, showOnMobile, setCenter, cameraDuration]);

  const onNodesChange = useCallback(
    (changes: NodeChange<Node>[]) =>
      setNodes((nodesSnapshot) => applyNodeChanges(changes, nodesSnapshot)),
    []
  )

  const onEdgesChange = useCallback(
    (changes: EdgeChange<Edge>[]) =>
      setEdges((edgesSnapshot) => applyEdgeChanges(changes, edgesSnapshot)),
    []
  )

  const onConnect = useCallback(
    (params: Connection) =>
      setEdges((edgesSnapshot) =>
        addEdge(params, edgesSnapshot)
      ),
    []
  )

  return (
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        nodesDraggable={isOnCanvasEditingAllowed}
        nodesConnectable={isOnCanvasEditingAllowed}
        edgesFocusable={isOnCanvasEditingAllowed}
        deleteKeyCode={isOnCanvasEditingAllowed ? undefined : null}
        translateExtent={isMobile ? mobileExtent : undefined}
        fitView={!isMobile}
        minZoom={isMobile ? 0.5 : 0.1}
        maxZoom={5}
        fitViewOptions={{
          padding: 0.08,
          duration: cameraDuration,
        }}
        proOptions={{ hideAttribution: true }}
      >
        <DepthBackground />
        <Controls showFitView={!isMobile} showInteractive={isOnCanvasEditingAllowed} className="float! rounded-xl! overflow-hidden bg-white! text-black!" />

        {/* ── Nav Widget — always visible ── */}
        <Panel position="bottom-right" className="mb-6 mr-4">
          <div
            role="navigation"
            aria-label="Canvas sections"
            className="flex items-center bg-white float rounded-xl!"
          >

            {isMobile && (
              <button
                onClick={showHome}
                aria-label="Me, back to intro"
                className={`${navButtonClass} px-3 border-r border-(--hairline) font-mono text-xs font-bold tracking-widest uppercase`}
              >
                Me
              </button>
            )}

            {/* GitHub icon */}
            <button
              onClick={() => focusNode('git')}
              title="GitHub"
              aria-label="Go to GitHub activity"
              className={`${navButtonClass} w-9`}
            >
              <FaGithub size={16} />
            </button>

            {/* X / Twitter icon */}
            <button
              onClick={() => focusNode('twitter')}
              title="Twitter / X"
              aria-label="Go to Twitter / X"
              className={`${navButtonClass} w-9 border-l border-(--hairline)`}
            >
              <svg width="13" height="13" viewBox="0 0 1200 1227" fill="currentColor" aria-hidden="true">
                <path d="M714.163 519.284L1160.89 0H1055.03L667.137 450.887L357.328 0H0L468.492 681.821L0 1226.37H105.866L515.491 750.218L842.672 1226.37H1200L714.163 519.284ZM569.165 687.828L521.697 619.934L144.011 79.6944H306.615L611.412 515.685L658.88 583.579L1055.08 1150.3H892.476L569.165 687.828Z"/>
              </svg>
            </button>

            {/* Experience button */}
            <button
              onClick={() => focusNode('e3')}
              title="Experience"
              aria-label="Go to experience"
              className={`${navButtonClass} px-3 border-l border-(--hairline) font-mono text-xs font-bold tracking-widest uppercase`}
            >
              Exp
            </button>

          </div>
        </Panel>


        {isOnCanvasEditingAllowed && (
          <Panel position="bottom-left" className="mb-4 ml-20 flex gap-2">
            <button 
              onClick={showHome}
              className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-black font-mono text-xs font-black text-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-0.5 hover:-translate-x-0.5 hover:shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] transition-all"
            >
              Reset
            </button>
            <button 
              onClick={() => setShowCoordinates(!showCoordinates)}
              className={`flex items-center gap-2 px-4 py-2 border-2 border-black font-mono text-xs font-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-0.5 hover:-translate-x-0.5 transition-all ${
                showCoordinates ? 'bg-black text-white' : 'bg-white text-black'
              }`}
            >
              {showCoordinates ? 'Hide XY' : 'Show XY'}
            </button>
            {showCoordinates && (
              <>
                <button 
                  onClick={onSavePositions}
                  disabled={isSaving}
                  className="flex items-center gap-2 px-6 py-3 bg-red-600 border-2 border-black font-mono text-sm font-black text-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 hover:-translate-x-1 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all active:translate-x-1 active:translate-y-1 active:shadow-none disabled:opacity-50"
                >
                  {isSaving ? 'Saving to Code...' : 'Save Exact Positions to Code'}
                </button>
              </>
            )}
          </Panel>
        )}
      </ReactFlow>
  )
}

export default function ReactFlowCanvas({ nodeTypes }: { nodeTypes: NodeTypes }) {
  const [showCoordinates, setShowCoordinates] = useState(false);
  const isMobile = useMediaQuery(MOBILE_QUERY);

  return (
    <DebugContext.Provider value={{ showCoordinates, setShowCoordinates }}>
      {/* Keyed so crossing the breakpoint starts from that layout's own nodes and viewport. */}
      <ReactFlowProvider key={isMobile ? "mobile" : "desktop"}>
          <Flow nodeTypes={nodeTypes} isMobile={isMobile} />
      </ReactFlowProvider>
    </DebugContext.Provider>
  )
}
