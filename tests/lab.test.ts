import { test } from "node:test";
import assert from "node:assert/strict";
import { analyze, simulate, sample } from "../lib/lab";
test("simple graph densities, disconnected and empty cases", () => {
  assert.equal(analyze(sample("Complete"), false).density, 1);
  assert.equal(analyze(sample("Complete"), true).density, 0.5);
  assert.equal(analyze({ nodes: [], edges: [] }, true).connected, null);
  assert.equal(
    analyze({ ...sample("Path"), edges: [] }, false).connected,
    false,
  );
  assert.equal(sample("Grid").edges.length, 12);
  assert.equal(sample("Bipartite").edges.length, 9);
});
test("direction, zero weights, and distances", () => {
  const g = sample("Path");
  g.edges[0].w = 0;
  assert.equal(analyze(g, true).matrix[1][0], 0);
  assert.deepEqual(simulate(g, true, "BFS", 5).at(-1)?.visited, [5]);
  assert.equal(simulate(g, true, "Dijkstra", 0).at(-1)?.marks[1], 0);
  assert.equal(simulate(g, false, "DFS", 3).at(-1)?.visited.length, 6);
});
test("minimum forest and greedy coloring", () => {
  const g = sample("Cycle");
  const tree = simulate(g, false, "Kruskal", 0).at(-1)!;
  assert.equal(tree.selected.length, 5);
  assert.equal(
    tree.selected.reduce((s, i) => s + g.edges[i].w, 0),
    g.edges.reduce((s, e) => s + e.w, 0) - Math.max(...g.edges.map((e) => e.w)),
  );
  const c = simulate(g, false, "Greedy coloring", 0).at(-1)!.marks;
  for (const { a, b } of g.edges) assert.notEqual(c[a], c[b]);
});

import { getMatrixByKey, SAMPLE_GRAPHS } from "../lib/graph-math";
test("hop distances keep isolates and exclude weights", () => {
  const { vertices, edges } = SAMPLE_GRAPHS.find((g) => g.id === "path")!;
  const m = getMatrixByKey(vertices, edges.slice(0, 2), "distance").values;
  assert.deepEqual(m[0], [0, 1, 2, Infinity, Infinity]);
});
