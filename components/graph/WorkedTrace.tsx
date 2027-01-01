"use client";
import { useState } from "react";
const traces: Record<string, string[]> = {
  "floyd-warshall": [
    "Initialize d(A,C) = 5 and d(A,B) = 1.",
    "Use B as the intermediate vertex. Compare 5 with 1 + 2.",
    "Set d(A,C) = 3. No route through C improves it.",
  ],
  johnson: [
    "Add a temporary source with zero-cost arcs to every vertex.",
    "Bellman–Ford gives potentials (0, 0, 0) because every weight is positive. Remove the temporary source.",
    "Run Dijkstra from A. The path through B costs 3.",
    "Repeat from B and C. The remaining finite off-diagonal distance is d(B,C) = 2.",
  ],
  "a-star": [
    "Use h = 0 and start at A.",
    "Expand A. The tentative costs are B = 1 and C = 5.",
    "Expand B and reduce the cost of C to 3.",
    "Pop C and reconstruct A → B → C.",
  ],
  boruvka: [
    "Start with three singleton components.",
    "A and B choose AB at cost 1. C chooses BC at cost 2.",
    "Merge along AB and BC. The tree has total cost 3.",
  ],
  tarjan: [
    "Ignore weights. Discover A at time 0, then B at 1 and C at 2.",
    "The back edge CA lowers low(C) to 0. Propagate 0 to B.",
    "B cannot separate C from A. The root A has one DFS child. No articulation points exist.",
  ],
  kosaraju: [
    "Explore from A. Finish C, then B, then A.",
    "Reverse every arc. Start at A, which now has no outgoing arcs.",
    "Next B reaches only the assigned vertex A. C reaches assigned vertices A and B.",
    "Each vertex forms its own strongly connected component.",
  ],
  "ford-fulkerson": [
    "Treat weights as capacities. Start with zero flow.",
    "Send 1 through A → B → C, saturating AB.",
    "Send 5 directly through AC.",
    "Both arcs out of A are saturated. The maximum flow is 6.",
  ],
  "edmonds-karp": [
    "Use capacities and search by hop count from A.",
    "The shortest route AC carries 5 units.",
    "The next BFS finds ABC with bottleneck 1.",
    "No residual route leaves A. Total flow is 6.",
  ],
  dinic: [
    "Build levels A = 0, B = C = 1.",
    "Send 5 on AC. BC stays within one level.",
    "Rebuild levels A = 0, B = 1, C = 2 and send 1 on ABC.",
    "C is now unreachable from A in the residual graph. Maximum flow is 6.",
  ],
};
export function WorkedTrace({ slug }: { slug: string }) {
  const [step, set] = useState(0),
    steps = traces[slug];
  const directed = !["boruvka", "tarjan"].includes(slug);
  const reverse = slug === "kosaraju" && step > 0;
  const paths = reverse
    ? ["M140 48 49 118", "M250 118 160 48", "M246 132 55 132"]
    : ["M49 118 140 48", "M160 48 250 118", "M55 132 246 132"];
  return (
    <section className="surface-card p-6 rounded-2xl mt-6">
      <h2 className="font-semibold">
        Worked example · {directed ? "Directed" : "Undirected"} triangle
      </h2>
      <svg
        className="max-w-xs mx-auto"
        viewBox="0 0 300 165"
        aria-label="AB weight 1, BC weight 2, AC weight 5"
      >
        <defs>
          <marker
            id="arrow"
            markerWidth="6"
            markerHeight="6"
            refX="5"
            refY="3"
            orient="auto"
          >
            <path fill="var(--accent)" d="M0 0 6 3 0 6Z" />
          </marker>
        </defs>
        {paths.map((d, i) => (
          <path
            key={i}
            d={d}
            stroke="var(--accent)"
            strokeWidth="2"
            markerEnd={directed ? "url(#arrow)" : undefined}
          />
        ))}
        {[
          [35, 132],
          [150, 32],
          [265, 132],
        ].map(([x, y], i) => (
          <g key={i}>
            <circle
              cx={x}
              cy={y}
              r="18"
              fill="var(--disc)"
              stroke="var(--accent)"
            />
            <text x={x} y={y + 5} fill="var(--text)" textAnchor="middle">
              {"ABC"[i]}
            </text>
          </g>
        ))}
        <g fill="var(--text)">
          <text x="77" y="75">
            1
          </text>
          <text x="214" y="75">
            2
          </text>
          <text x="146" y="125">
            5
          </text>
        </g>
      </svg>
      <p className="my-4" aria-live="polite">
        {step + 1} / {steps.length} · {steps[step]}
      </p>
      <button
        className="mr-5 disabled:opacity-50"
        disabled={!step}
        onClick={() => set(step - 1)}
      >
        Previous
      </button>
      <button
        className="btn-brand rounded-lg px-4 py-2"
        onClick={() => set((step + 1) % steps.length)}
      >
        {step === steps.length - 1 ? "Reset" : "Next step"}
      </button>
    </section>
  );
}
