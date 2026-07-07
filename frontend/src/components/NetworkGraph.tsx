"use client";

import { useEffect, useRef } from "react";

interface GraphNode {
  id: string;
  label: string;
  type: string;
  risk?: string;
  status?: string;
}

interface GraphEdge {
  source: string;
  target: string;
  label: string;
  weight?: number;
}

interface NetworkGraphProps {
  data: { nodes: GraphNode[]; edges: GraphEdge[] } | null;
  onNodeClick: (node: GraphNode) => void;
}

const NODE_COLORS: Record<string, { bg: string; border: string }> = {
  "Fraud Ring": { bg: "#fecdd3", border: "#fda4af" },
  "Bank Account": { bg: "#fef3c7", border: "#fcd34d" },
  "Phone Number": { bg: "#c7d2fe", border: "#a5b4fc" },
  Victim: { bg: "#a7f3d0", border: "#6ee7b7" },
};

function GraphSkeleton() {
  return (
    <div className="w-full h-[calc(100%-2.6rem)] flex items-center justify-center bg-slate-50/50">
      <div className="relative w-64 h-64">
        {/* Skeleton nodes */}
        {[
          { x: 50, y: 30, size: 18 },
          { x: 130, y: 80, size: 14 },
          { x: 40, y: 140, size: 16 },
          { x: 180, y: 150, size: 12 },
          { x: 110, y: 200, size: 15 },
          { x: 200, y: 60, size: 13 },
        ].map((node, i) => (
          <div
            key={i}
            className="absolute rounded-full animate-skeleton-pulse"
            style={{
              left: node.x,
              top: node.y,
              width: node.size * 2,
              height: node.size * 2,
              background: "linear-gradient(135deg, #e2e8f0, #f1f5f9)",
              animationDelay: `${i * 0.2}s`,
            }}
          />
        ))}
        {/* Skeleton edges */}
        <svg className="absolute inset-0 w-full h-full" style={{ zIndex: 0 }}>
          {[
            [68, 48, 144, 94],
            [56, 158, 124, 214],
            [148, 94, 194, 164],
            [214, 74, 148, 94],
          ].map(([x1, y1, x2, y2], i) => (
            <line
              key={i}
              x1={x1} y1={y1} x2={x2} y2={y2}
              stroke="#e2e8f0"
              strokeWidth={1.5}
              strokeDasharray="4 4"
              className="animate-skeleton-pulse"
              style={{ animationDelay: `${i * 0.3}s` }}
            />
          ))}
        </svg>
        <p className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-xs text-slate-500">
          Loading network…
        </p>
      </div>
    </div>
  );
}

export default function NetworkGraph({ data, onNodeClick }: NetworkGraphProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const networkRef = useRef<any>(null);

  useEffect(() => {
    if (!data || !containerRef.current) return;

    let mounted = true;
    const container = containerRef.current;

    async function init() {
      try {
        const vis = await import("vis-network");
        const { DataSet } = await import("vis-data");

        if (!mounted || !container || !data) return;

        const nodes = new DataSet(
          data.nodes.map((n) => ({
            id: n.id,
            label: n.label,
            title: `${n.type}: ${n.label}`,
            color: {
              background: NODE_COLORS[n.type]?.bg || "#e8ecf1",
              border: NODE_COLORS[n.type]?.border || "#94a3b8",
              highlight: { background: "#eef2ff", border: "#818cf8" },
            },
            borderWidth: 2,
            size: n.type === "Fraud Ring" ? 22 : n.type === "Victim" ? 14 : 18,
            font: { color: "#475569", size: 10 },
            shape: n.type === "Fraud Ring" ? "diamond" : n.type === "Victim" ? "dot" : "square",
          }))
        );

        const edges = new DataSet(
          data.edges.map((e, i) => ({
            id: `edge-${i}`,
            from: e.source,
            to: e.target,
            label: e.label,
            color: { color: "#cbd5e1", highlight: "#818cf8", hover: "#818cf8" },
            width: (e.weight || 0.5) * 1.5,
            font: { color: "#94a3b8", size: 9 },
            smooth: { enabled: true, type: "curvedCW", roundness: 0.2 },
            arrows: { to: { enabled: true, scaleFactor: 0.5 } },
          }))
        );

        container.style.background = "#fafbfc";
        const network = new vis.Network(container, { nodes, edges }, {
          nodes: { borderWidth: 2 },
          edges: { smooth: true },
          physics: {
            solver: "forceAtlas2Based",
            forceAtlas2Based: {
              gravitationalConstant: -40,
              centralGravity: 0.005,
              springLength: 200,
              springConstant: 0.02,
              damping: 0.4,
            },
            stabilization: { iterations: 100 },
          },
          interaction: {
            hover: true,
            tooltipDelay: 200,
            navigationButtons: true,
            keyboard: true,
          },
        });

        networkRef.current = network;

        network.on("click", (params: any) => {
          if (params.nodes.length > 0) {
            const nodeId = params.nodes[0];
            const node = data.nodes.find((n) => n.id === nodeId);
            if (node) onNodeClick(node);
          }
        });
      } catch {
        // vis-network not available
      }
    }

    init();

    return () => {
      mounted = false;
      if (networkRef.current) {
        networkRef.current.destroy();
        networkRef.current = null;
      }
    };
  }, [data, onNodeClick]);

  if (!data) {
    return <GraphSkeleton />;
  }

  return (
    <div
      ref={containerRef}
      className="network-container h-[calc(100%-2.6rem)]"
    />
  );
}
