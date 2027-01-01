"use client";
import { Play, Pause, RotateCcw, Maximize2, ChevronDown } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
const points = [
  [57, 204],
  [175, 81],
  [165, 316],
  [275, 179],
  [344, 44],
  [342, 348],
  [440, 152],
  [475, 287],
  [568, 207],
];
const edges = [
  [0, 1, 2],
  [0, 2, 5],
  [0, 3, 7],
  [1, 3, 1],
  [1, 4, 6],
  [2, 3, 4],
  [2, 5, 3],
  [3, 4, 4],
  [3, 5, 6],
  [3, 6, 2],
  [4, 6, 3],
  [5, 7, 2],
  [6, 7, 4],
  [6, 8, 3],
  [7, 8, 5],
];
// Fixed traces in alphabetical order. Dijkstra shows the resulting shortest path.
const traces = ["ABDGI", "ABCDEFGHI", "ABDCFHGEI"];
const trees = [
  [0, 3, 9, 13],
  [0, 1, 2, 4, 6, 9, 11, 13],
  [0, 3, 5, 6, 11, 12, 10, 13],
];
export function HeroGraphCanvas() {
  const [mode, setMode] = useState(0),
    [step, setStep] = useState(5),
    [run, setRun] = useState(false),
    [hover, setHover] = useState(-1);
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = host.current;
    if (!node || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      node.toggleAttribute("data-paused", !entry.isIntersecting);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const trace = traces[mode],
    active = trace.slice(0, step);
  useEffect(() => {
    if (!run) return;
    if (step === trace.length) {
      setRun(false);
      return;
    }
    const timer = setTimeout(() => setStep(step + 1), 720);
    return () => clearTimeout(timer);
  }, [run, step, trace]);
  return (
    <div ref={host} className="network">
      <svg
        viewBox="0 0 625 398"
        role="img"
        aria-label="Weighted undirected graph with nine vertices. Select a trace and press play."
      >
        {edges.map(([a, b, w], i) => {
          const [x, y] = points[a],
            [u, v] = points[b],
            hit = trees[mode].slice(0, step - 1).includes(i),
            lit = hover === a || hover === b;
          return (
            <g
              key={i}
              style={{ color: hit || lit ? "var(--accent)" : "var(--wire)" }}
            >
              <line
                x1={x}
                y1={y}
                x2={u}
                y2={v}
                stroke="currentColor"
                strokeWidth={hit ? 4 : lit ? 3 : 1.8}
              />
              {hit && (
                <line
                  x1={x}
                  y1={y}
                  x2={u}
                  y2={v}
                  stroke="white"
                  opacity=".6"
                  strokeWidth="2"
                  strokeDasharray="6 150"
                  className="flow"
                />
              )}
              <g
                transform={"translate(" + (x + u) / 2 + " " + (y + v) / 2 + ")"}
              >
                <circle r="12" fill="var(--paper)" />
                <text
                  y="5.5"
                  textAnchor="middle"
                  fill={hit ? "var(--accent)" : "var(--text-muted)"}
                  fontWeight={hit ? 700 : 500}
                  fontSize="16"
                >
                  {w}
                </text>
              </g>
            </g>
          );
        })}
        {points.map(([x, y], i) => {
          const letter = "ABCDEFGHI"[i],
            hit = active.includes(letter);
          return (
            <g
              key={i}
              transform={"translate(" + x + " " + y + ")"}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(-1)}
            >
              <g className="node" style={{ animationDelay: -i + "s" }}>
                <title>{"Vertex " + letter}</title>
                {hit && <circle r="30" fill="var(--accent)" opacity=".11" />}
                <circle
                  r={hover === i ? 26 : 21}
                  fill={hit ? "#7045ed" : "var(--disc)"}
                  stroke={hit ? "#7045ed" : "#9981ed"}
                  strokeWidth="2"
                />
                <text
                  textAnchor="middle"
                  y="6.5"
                  fontSize="19"
                  fontWeight="650"
                  fill={hit ? "white" : "var(--accent)"}
                >
                  {letter}
                </text>
              </g>
            </g>
          );
        })}
      </svg>
      <div className="trace">
        <button
          aria-label={run ? "Pause trace" : "Play trace"}
          onClick={() => {
            if (step === trace.length) setStep(1);
            setRun(!run);
          }}
        >
          {run ? <Pause size={16} /> : <Play size={15} fill="currentColor" />}
        </button>
        <label>
          <select
            aria-label="Browser animation"
            value={mode}
            onChange={(e) => {
              setMode(+e.target.value);
              setStep(1);
              setRun(true);
            }}
          >
            <option value="0">Dijkstra’s Algorithm</option>
            <option value="1">Breadth-first Search</option>
            <option value="2">Depth-first Search</option>
          </select>
          <ChevronDown size={16} />
        </label>
        <button
          aria-label="Reset trace"
          onClick={() => {
            setStep(1);
            setRun(false);
          }}
        >
          <RotateCcw size={17} />
        </button>
        <Link prefetch={false} href="/playground" aria-label="Open playground">
          <Maximize2 size={17} />
        </Link>
      </div>
      <span className="sr-only" aria-live="polite">
        Browser trace {active}
      </span>
    </div>
  );
}
