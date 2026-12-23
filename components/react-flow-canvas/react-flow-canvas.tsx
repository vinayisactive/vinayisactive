"use client"

import {
   ReactFlow,
    type Edge,
    type Node,
    type NodeMouseHandler,
    ReactFlowProvider,
    useReactFlow,
    useNodesState,
    NodeTypes,
    Controls,
    Panel,
} from "@xyflow/react"

import { useCallback, useEffect, useState } from "react"
import '@xyflow/react/dist/style.css'; 
import { DepthBackground } from "./depth-background"
import { GrowEdge, arrivalDelay } from "./grow-edge"
import { desktopNodes, desktopEdges, mobileNodes, mobileEdges } from "@/components/nodes/home-nodes/home-nodes-config"
import { COMPACT_TIMELINE_WIDTH } from "@/components/nodes/home-nodes/github-activity"
import { DetailSheet } from "@/components/nodes/home-nodes/home-nodes"
import { FaGithub } from "react-icons/fa"
import { COMPACT_QUERY, REDUCED_MOTION_QUERY, useMediaQuery } from "@/hooks/use-media-query";

// Phones and tablets: leave room for the nav under the flow.
const COMPACT_PADDING = { top: "12px", left: "12px", right: "12px", bottom: "76px" } as const;

const edgeTypes = { grow: GrowEdge };

const navButtonClass = "relative flex items-center justify-center h-9 first:rounded-l-[11px] last:rounded-r-[11px] text-black hover:bg-black hover:text-white focus-visible:z-10 transition-colors duration-150";

/** Times each card to appear when its line reaches it; the intro, with no line in, comes first. */
function withArrival(nodes: Node[], edges: Edge[]): Node[] {
  return nodes.map((node) => {
    const incoming = edges.find((edge) => edge.target === node.id);
    const delay = incoming ? arrivalDelay(Number(incoming.data?.step ?? 0)) : 0;
    return { ...node, style: { ...node.style, "--appear": `${delay}ms` } };
  });
}

function Flow({ nodeTypes, isCompact }: { nodeTypes: NodeTypes; isCompact: boolean }) {
  const { fitView, setCenter } = useReactFlow();
  const prefersReducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const cameraDuration = prefersReducedMotion ? 0 : 800;
  const [nodes, , onNodesChange] = useNodesState<Node>(isCompact ? withArrival(mobileNodes, mobileEdges) : withArrival(desktopNodes, desktopEdges))
  const edges = isCompact ? mobileEdges : desktopEdges;
  const [openNode, setOpenNode] = useState<Node | null>(null);

  const showHome = useCallback(() => {
    fitView({ duration: cameraDuration, padding: isCompact ? COMPACT_PADDING : 0.08, maxZoom: isCompact ? 1.2 : undefined });
  }, [isCompact, fitView, cameraDuration]);

  useEffect(() => {
    const timer = setTimeout(showHome, 100);
    return () => clearTimeout(timer);
  }, [showHome]);

  const onNodeClick = useCallback<NodeMouseHandler>((_event, node) => {
    if (isCompact) {
      if (node.type === "job" || node.type === "projectCompact") setOpenNode(node);
      return;
    }
    const x = node.position.x + (node.measured?.width ?? 0) / 2;
    const y = node.position.y + (node.measured?.height ?? 0) / 2;
    const zoom = Math.min(1.2, (window.innerWidth - 48) / (node.measured?.width ?? 1)); // wide cards must still fit
    setCenter(x, y, { zoom, duration: cameraDuration });
  }, [isCompact, setCenter, cameraDuration]);

  const onPaneClick = useCallback(() => {
    if (!isCompact) showHome();
  }, [isCompact, showHome]);

  // Focus camera on a specific node by id
  const focusNode = useCallback((id: string) => {
    const node = nodes.find(n => n.id === id);
    if (!node) return;
    // On compact screens the activity days hang outside the GitHub node; frame them too.
    const width = (node.measured?.width ?? 300) + (isCompact && id === 'git' ? COMPACT_TIMELINE_WIDTH : 0);
    const x = node.position.x + width / 2;
    const y = node.position.y + (node.measured?.height ?? 200) / 2;
    const zoom = Math.min(isCompact ? 1.1 : 1.3, (window.innerWidth - 48) / width);
    setCenter(x, y, { zoom, duration: cameraDuration });
  }, [nodes, isCompact, setCenter, cameraDuration]);

  return (
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodesChange={onNodesChange}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        nodesDraggable={false}
        nodesConnectable={false}
        edgesFocusable={false}
        deleteKeyCode={null}
        fitView={!isCompact}
        minZoom={isCompact ? 0.4 : 0.1}
        maxZoom={5}
        fitViewOptions={{
          padding: 0.08,
          duration: cameraDuration,
        }}
        proOptions={{ hideAttribution: true }}
      >
        <DepthBackground />
        {/* Touch screens pinch to zoom. */}
        {!isCompact && <Controls showInteractive={false} className="float! rounded-xl! overflow-hidden bg-white! text-black!" />}

        {/* ── Nav Widget — always visible ── */}
        <Panel position="bottom-right" className="mb-6 mr-4">
          <div
            role="navigation"
            aria-label="Canvas sections"
            className="flex items-center bg-white float rounded-xl!"
          >

            {isCompact && (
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


        {openNode && <DetailSheet node={openNode} onClose={() => setOpenNode(null)} />}
      </ReactFlow>
  )
}

export default function ReactFlowCanvas({ nodeTypes }: { nodeTypes: NodeTypes }) {
  const isCompact = useMediaQuery(COMPACT_QUERY);

  return (
    // Keyed so crossing the breakpoint starts from that layout's own nodes and viewport.
    <ReactFlowProvider key={isCompact ? "compact" : "desktop"}>
      <Flow nodeTypes={nodeTypes} isCompact={isCompact} />
    </ReactFlowProvider>
  )
}
