"use client"

import { nodeTypes } from "@/components/nodes/home-nodes/home-nodes"
import ReactFlowCanvas from "@/components/react-flow-canvas/react-flow-canvas"

export default function Home() {
  return (
    <main className="w-full h-dvh">
     <ReactFlowCanvas nodeTypes={nodeTypes} />
    </main>
  )
}