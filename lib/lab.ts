export type Vertex = { id: number; x: number; y: number };
export type Edge = { a: number; b: number; w: number };
export type Graph = { nodes: Vertex[]; edges: Edge[] };
export const families = [
  "Cycle",
  "Path",
  "Star",
  "Complete",
  "Bipartite",
  "Grid",
  "Random",
];
export function sample(name: string): Graph {
  const n = name === "Grid" ? 9 : 6;
  const nodes = Array.from({ length: n }, (_, id) => {
    const angle = (2 * Math.PI * id) / n - Math.PI / 2;
    if (name === "Grid")
      return { id, x: 100 + (id % 3) * 200, y: 60 + Math.floor(id / 3) * 140 };
    if (name === "Bipartite")
      return { id, x: 130 + Math.floor(id / 3) * 340, y: 60 + (id % 3) * 140 };
    return {
      id,
      x: 300 + 230 * Math.cos(angle),
      y: 200 + 155 * Math.sin(angle),
    };
  });
  const edges: Edge[] = [];
  for (let a = 0; a < n; a++)
    for (let b = a + 1; b < n; b++) {
      const d = b - a;
      if (
        name === "Complete" ||
        (name === "Grid" && (d === 3 || (d === 1 && b % 3 !== 0))) ||
        (name === "Bipartite" && a < 3 && b >= 3) ||
        (name === "Path" && d === 1) ||
        (name === "Star" && a === 0) ||
        (name === "Random" && Math.random() < 0.4) ||
        (name === "Cycle" && (d === 1 || d === n - 1))
      ) {
        const w = 1 + ((a + b) % 5);
        edges.push(
          name === "Cycle" && d === n - 1 ? { a: b, b: a, w } : { a, b, w },
        );
      }
    }
  return { nodes, edges };
}
export function analyze({ nodes, edges }: Graph, directed: boolean) {
  const ids = nodes.map((v) => v.id),
    n = ids.length;
  const matrix = ids.map((a) =>
    ids.map((b) =>
      Number(
        edges.some(
          (e) =>
            (e.a === a && e.b === b) || (!directed && e.a === b && e.b === a),
        ),
      ),
    ),
  );
  const seen = new Set<number>();
  function visit(i: number) {
    if (seen.has(i)) return;
    seen.add(i);
    matrix[i].forEach((v, j) => {
      if (v || matrix[j][i]) visit(j);
    });
  }
  if (n) visit(0);
  return {
    matrix,
    connected: n ? seen.size === n : null,
    density: n < 2 ? 0 : (edges.length * (directed ? 1 : 2)) / (n * (n - 1)),
  };
}
export const methods = ["BFS", "DFS", "Dijkstra", "Kruskal", "Greedy coloring"];
export function simulate(
  { nodes, edges }: Graph,
  directed: boolean,
  method: string,
  start: number,
) {
  const ids = nodes.map((v) => v.id);
  const selected: number[] = [],
    visited: number[] = [];
  const marks: Record<number, number> = {};
  function frame(message: string) {
    return {
      message,
      visited: [...visited],
      selected: [...selected],
      marks: { ...marks },
    };
  }
  const frames = [frame("Choose a method and press Play or Step.")];
  function neighbors(u: number) {
    return edges.flatMap(({ a, b, w }, i) =>
      a === u ? [{ v: b, w, i }] : !directed && b === u ? [{ v: a, w, i }] : [],
    );
  }
  if (method === "Kruskal") {
    const groups = new Map(ids.map((i) => [i, i]));
    for (const i of edges
      .map((_, i) => i)
      .sort((a, b) => edges[a].w - edges[b].w)) {
      const { a, b, w } = edges[i],
        x = groups.get(a),
        y = groups.get(b);
      if (x === y) {
        frames.push(frame("Skip " + a + "–" + b + " to avoid a cycle."));
        continue;
      }
      for (const id of ids) if (groups.get(id) === y) groups.set(id, x!);
      selected.push(i);
      for (const id of [a, b]) if (!visited.includes(id)) visited.push(id);
      frames.push(frame("Select " + a + "–" + b + " at weight " + w + "."));
    }
    frames.push(
      frame(
        "Minimum spanning forest weight " +
          selected.reduce((s, i) => s + edges[i].w, 0),
      ),
    );
  } else if (method === "Greedy coloring") {
    for (const u of ids) {
      const used = neighbors(u).map(({ v }) => marks[v]);
      let c = 1;
      while (used.includes(c)) c++;
      visited.push(u);
      marks[u] = c;
      frames.push(
        frame("Assign vertex " + u + " the first available color, " + c + "."),
      );
    }
  } else if (method === "Dijkstra") {
    const parent: Record<number, number> = {};
    marks[start] = 0;
    while (true) {
      const u = ids
        .filter((i) => !visited.includes(i) && i in marks)
        .sort((a, b) => marks[a] - marks[b])[0];
      if (u === undefined) break;
      visited.push(u);
      if (u !== start) selected.push(parent[u]);
      for (const { v, w, i } of neighbors(u))
        if (!(v in marks) || marks[u] + w < marks[v]) {
          marks[v] = marks[u] + w;
          parent[v] = i;
        }
      frames.push(
        frame(
          "Settle " +
            u +
            " at distance " +
            marks[u] +
            " and update neighbor distances.",
        ),
      );
    }
  } else {
    const todo = [{ v: start, i: -1 }];
    while (todo.length) {
      const { v, i } = method === "DFS" ? todo.pop()! : todo.shift()!;
      if (visited.includes(v)) continue;
      visited.push(v);
      if (i >= 0) selected.push(i);
      frames.push(
        frame(
          "Visit " +
            v +
            " from the " +
            (method === "DFS" ? "stack" : "queue") +
            ".",
        ),
      );
      todo.push(...neighbors(v).filter((e) => !visited.includes(e.v)));
    }
  }
  return frames;
}
