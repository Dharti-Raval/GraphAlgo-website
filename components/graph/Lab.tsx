"use client";
import { useState, useEffect } from "react";
import {
  families,
  methods,
  analyze,
  simulate,
  sample,
  type Graph,
} from "@/lib/lab";
export function Lab() {
  const [family, choose] = useState("Cycle"),
    [initial, save] = useState(() => sample("Cycle")),
    [g, set] = useState(initial),
    [directed, toggle] = useState(false);
  const [source, from] = useState(0),
    [target, to] = useState(1),
    [weight, change] = useState("1"),
    [method, pick] = useState("BFS");
  const [index, seek] = useState(0),
    [play, run] = useState(false),
    [speed, rate] = useState(1);
  const [drag, hold] = useState<number | null>(null),
    [pair, light] = useState<number[]>([]);
  const { nodes, edges } = g,
    ids = nodes.map((v) => v.id),
    n = ids.length;
  const a = ids.includes(source) ? source : ids[0],
    b = ids.includes(target) ? target : (ids[1] ?? a);
  const existing = edges.findIndex(
    (e) => (e.a === a && e.b === b) || (e.b === a && e.a === b),
  );
  const frames = simulate(g, directed, method, a),
    last = frames.length - 1,
    frame = frames[index] ?? frames[0];
  useEffect(() => {
    if (!play) return;
    if (index >= last) {
      run(false);
      return;
    }
    const timer = setTimeout(() => seek(index + 1), 1000 / speed);
    return () => clearTimeout(timer);
  }, [index, last, play, speed]);
  function reset() {
    run(false);
    seek(0);
  }
  function update(next: Graph) {
    reset();
    set(next);
    light([]);
  }
  function move(id: number, x: number, y: number) {
    set({
      ...g,
      nodes: nodes.map((v) =>
        v.id === id
          ? {
              id,
              x: Math.min(570, Math.max(30, x)),
              y: Math.min(370, Math.max(30, y)),
            }
          : v,
      ),
    });
  }
  const options = ids.map((i) => <option key={i}>{i}</option>);
  const { matrix, density, connected } = analyze(g, directed);
  return (
    <div className="lab">
      <div>
        <select
          aria-label="Graph family"
          value={family}
          onChange={(e) => {
            const f = e.target.value;
            choose(f);
            const next = sample(f);
            save(next);
            update(next);
          }}
        >
          {families.map((f) => (
            <option key={f}>{f}</option>
          ))}
        </select>
        {family === "Random" && (
          <button
            onClick={() => {
              const next = sample(family);
              save(next);
              update(next);
            }}
          >
            Regenerate
          </button>
        )}
        <label>
          <input
            type="checkbox"
            checked={directed}
            onChange={() => {
              toggle(!directed);
              pick("BFS");
              reset();
            }}
          />{" "}
          Directed
        </label>
        <button onClick={() => update(initial)}>Reset graph</button>
        <button onClick={() => update({ nodes: [], edges: [] })}>Clear</button>
        <button
          disabled={n >= 12}
          onClick={() => {
            let id = 0;
            while (ids.includes(id)) id++;
            const spots = Array.from({ length: 24 }, (_, i) => ({
              id,
              x: 55 + (i % 6) * 96,
              y: 55 + Math.floor(i / 6) * 96,
            }));
            const score = (p: (typeof spots)[number]) =>
              Math.min(...nodes.map((v) => Math.hypot(v.x - p.x, v.y - p.y)));
            update({
              ...g,
              nodes: [...nodes, spots.sort((p, q) => score(q) - score(p))[0]],
            });
          }}
        >
          Add vertex
        </button>
      </div>
      <div>
        <label>
          From{" "}
          <select
            aria-label="Source vertex"
            value={a ?? ""}
            onChange={(e) => {
              from(+e.target.value);
              reset();
            }}
          >
            {options}
          </select>
        </label>
        <button
          disabled={!n}
          onClick={() =>
            update({
              nodes: nodes.filter((v) => v.id !== a),
              edges: edges.filter((e) => e.a !== a && e.b !== a),
            })
          }
        >
          Remove source
        </button>
        <label>
          To{" "}
          <select
            aria-label="Target vertex"
            value={b ?? ""}
            onChange={(e) => to(+e.target.value)}
          >
            {options}
          </select>
        </label>
        <label>
          Weight{" "}
          <input
            type="number"
            min="0"
            max="999"
            value={weight}
            onChange={(e) => change(e.target.value)}
          />
        </label>
        <button
          disabled={
            !n ||
            a === b ||
            !weight ||
            !Number.isInteger(+weight) ||
            +weight < 0 ||
            +weight > 999
          }
          onClick={() =>
            update({
              ...g,
              edges: [
                ...edges.filter((_, i) => i !== existing),
                { a, b, w: +weight },
              ],
            })
          }
        >
          {existing < 0 ? "Add edge" : "Replace edge"}
        </button>
        <button
          disabled={existing < 0}
          onClick={() =>
            update({ ...g, edges: edges.filter((_, i) => i !== existing) })
          }
        >
          Remove edge
        </button>
      </div>
      <p>
        Weights are integers from 0 to 999. Replacing an edge sets its weight
        and direction. Directed mode follows the stored orientation.
      </p>
      <section className="grid lg:grid-cols-[3fr_2fr] gap-5 my-5">
        <svg
          viewBox="0 0 600 400"
          className="surface-card w-full rounded-2xl touch-none"
          aria-label="Editable graph"
          onPointerMove={(e) => {
            if (drag === null) return;
            const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(
              e.currentTarget.getScreenCTM()!.inverse(),
            );
            move(drag, p.x, p.y);
          }}
          onPointerUp={() => hold(null)}
          onPointerCancel={() => hold(null)}
        >
          <defs>
            <marker
              id="tip"
              orient="auto"
              markerUnits="userSpaceOnUse"
              markerWidth="14"
              markerHeight="14"
              refX="12"
              refY="7"
            >
              <path d="M0 1 13 7 0 13Z" fill="var(--text-muted)" />
            </marker>
          </defs>
          {edges.map((e, i) => {
            const u = nodes.find((v) => v.id === e.a)!,
              v = nodes.find((v) => v.id === e.b)!,
              angle = Math.atan2(v.y - u.y, v.x - u.x);
            const hit = frame.selected.includes(i),
              match =
                (pair[0] === e.a && pair[1] === e.b) ||
                (!directed && pair[1] === e.a && pair[0] === e.b);
            return (
              <g key={i}>
                <line
                  x1={u.x}
                  y1={u.y}
                  x2={v.x - 25 * Math.cos(angle)}
                  y2={v.y - 25 * Math.sin(angle)}
                  stroke={match || hit ? "var(--accent)" : "var(--wire)"}
                  strokeWidth={match ? 7 : hit ? 5 : 2}
                  markerEnd={directed ? "url(#tip)" : undefined}
                />
                <text
                  x={(u.x + v.x) / 2}
                  y={(u.y + v.y) / 2 + 5}
                  stroke="var(--bg-elevated)"
                  strokeWidth="6"
                  paintOrder="stroke"
                  fill="var(--text)"
                  textAnchor="middle"
                >
                  {e.w}
                </text>
              </g>
            );
          })}
          {nodes.map(({ id, x, y }) => (
            <g
              key={id}
              transform={"translate(" + x + " " + y + ")"}
              tabIndex={0}
              role="group"
              aria-label={"Move vertex " + id}
              className="cursor-move select-none"
              onKeyDown={(e) => {
                if (e.key.startsWith("Arrow")) {
                  e.preventDefault();
                  move(
                    id,
                    x +
                      (e.key === "ArrowLeft"
                        ? -10
                        : e.key === "ArrowRight"
                          ? 10
                          : 0),
                    y +
                      (e.key === "ArrowUp"
                        ? -10
                        : e.key === "ArrowDown"
                          ? 10
                          : 0),
                  );
                }
              }}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                hold(id);
              }}
            >
              <circle
                r="22"
                stroke="var(--accent)"
                strokeWidth={pair.includes(id) ? 6 : 2}
                fill={frame.visited.includes(id) ? "#6336dd" : "var(--disc)"}
              />
              <text
                y="6"
                textAnchor="middle"
                fontSize="19"
                fill={frame.visited.includes(id) ? "white" : "var(--text)"}
              >
                {id}
              </text>
            </g>
          ))}
        </svg>
        <article className="surface-card rounded-2xl p-5 min-w-0 overflow-auto">
          <h2 className="text-xl font-bold">
            {n} vertices · {edges.length} edges
          </h2>
          <p>
            Density {density.toFixed(3)} ·{" "}
            {directed ? "Weak connectivity" : "Connectivity"}{" "}
            {connected === null ? "undefined" : connected ? "yes" : "no"}
          </p>
          <p>
            Degree {directed ? "(out / in)" : ""}{" "}
            {matrix
              .map(
                (row, i) =>
                  ids[i] +
                  " = " +
                  row.reduce((s, x) => s + x, 0) +
                  (directed
                    ? " / " + matrix.reduce((s, r) => s + r[i], 0)
                    : ""),
              )
              .join(", ")}
          </p>
          <h3 className="font-semibold mt-5">
            Binary adjacency · rows to columns
          </h3>
          <table onMouseLeave={() => light([])} onBlur={() => light([])}>
            <thead>
              <tr>
                <th />
                {ids.map((i) => (
                  <th key={i}>{i}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {matrix.map((row, i) => (
                <tr key={i}>
                  <th>{ids[i]}</th>
                  {row.map((x, j) => (
                    <td key={j}>
                      <button
                        aria-label={ids[i] + " to " + ids[j] + ": " + x}
                        onFocus={() => light([ids[i], ids[j]])}
                        onMouseEnter={() => light([ids[i], ids[j]])}
                        onClick={() => light([ids[i], ids[j]])}
                      >
                        {x}
                      </button>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </article>
      </section>
      <div>
        <select
          aria-label="Algorithm"
          value={method}
          onChange={(e) => {
            pick(e.target.value);
            reset();
          }}
        >
          {methods.slice(0, directed ? 3 : 5).map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
        <button
          className="btn-brand"
          disabled={!n}
          onClick={() => {
            if (index === last) seek(0);
            run(!play);
          }}
        >
          {play ? "Pause" : "Play"}
        </button>
        <button
          disabled={!n || index === last}
          onClick={() => {
            run(false);
            seek(index + 1);
          }}
        >
          Step
        </button>
        <button onClick={reset}>Reset steps</button>
        <select
          aria-label="Speed"
          value={speed}
          onChange={(e) => rate(+e.target.value)}
        >
          {[0.5, 1, 2, 4].map((x) => (
            <option key={x} value={x}>
              {x}×
            </option>
          ))}
        </select>
      </div>
      <p aria-live="polite">
        {frame.message} Visited [{frame.visited.join(", ")}] · Edges [
        {frame.selected.map((i) => edges[i].a + "–" + edges[i].b).join(", ")}]{" "}
        {Object.entries(frame.marks)
          .map(
            ([k, v]) =>
              "v" +
              k +
              " " +
              (method === "Dijkstra" ? "distance " : "color ") +
              v,
          )
          .join(", ")}
      </p>
    </div>
  );
}
