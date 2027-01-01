import { websiteRepo } from "@/config/site";
import Link from "next/link";
import { DeferredWorkbench } from "@/components/graph/DeferredWorkbench";
import {
  ArrowRight,
  BookOpen,
  Network,
  Route,
  Grid3X3,
  ArrowUpRight,
  ChevronRight,
  Shapes,
  Workflow,
  ChartSpline,
  Github,
} from "lucide-react";
import { HeroGraphCanvas } from "@/components/graph/HeroGraphCanvas";
import { CopyButton } from "@/components/ui/CopyButton";
import { CodeBlock } from "@/components/ui/CodeBlock";
import { projectConfig as pkg } from "@/config/project";
import { algorithms } from "@/content/algorithms";

const topics = [
  [
    Network,
    "Graph Structures",
    "Build directed, undirected, weighted and multi-edge graphs.",
    "/docs/core-graph-creation",
  ],
  [
    Route,
    "Graph Algorithms",
    "Explore traversal, shortest paths, spanning trees and network flow.",
    "/algorithms",
  ],
  [
    Grid3X3,
    "Graph Matrices",
    "Connect graph structure to adjacency, incidence and Laplacian matrices.",
    "/matrices",
  ],
  [
    Shapes,
    "Graph Generators",
    "Create classical families and reproducible random networks.",
    "/docs/generators",
  ],
  [
    Workflow,
    "Graph Operations",
    "Combine graphs and explore complements, products and subgraphs.",
    "/docs/op-set-operations",
  ],
  [
    ChartSpline,
    "Spectral Theory",
    "Study eigenvalues, graph invariants and algebraic connectivity.",
    "/docs/adv-algebraic",
  ],
] as const;
export default function Home() {
  const example = algorithms.find((a) => a.slug === "dijkstra")!;
  return (
    <>
      <section className="intro">
        <div className="wrap">
          <div>
            <a className="release" href={pkg.pypiUrl}>
              <i />v{pkg.version} <span /> Available on PyPI{" "}
              <ChevronRight size={14} />
            </a>
            <h1>
              Graph<span>Algo</span>
            </h1>
            <h2>
              Graph theory and algorithms
              <br />
              for Python.
            </h2>
            <p>
              Model networks, run algorithms, and explore graph matrices with an
              independently implemented Python library.
            </p>
            <div className="actions">
              <Link
                prefetch={false}
                className="btn-brand"
                href="/docs/getting-started-quickstart"
              >
                Get Started <ArrowRight size={17} />
              </Link>
              <Link prefetch={false} href="/docs">
                <BookOpen size={18} />
                Documentation
              </Link>
            </div>
            <div className="terminal">
              <b>$</b>
              <code>{pkg.installCommand}</code>
              <CopyButton
                text={pkg.installCommand}
                label="Copy install command"
                showLabel={false}
              />
            </div>
          </div>
          <HeroGraphCanvas />
        </div>
      </section>
      <div className="wrap landing">
        <section>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2>Explore the library</h2>
            <Link prefetch={false} href="/features">
              View all features <ArrowRight size={16} />
            </Link>
          </div>
          <div className="topics">
            {topics.map(([Icon, title, body, href]) => (
              <Link prefetch={false} href={href} key={title}>
                <div>
                  <Icon size={24} />
                </div>
                <ArrowUpRight size={19} />
                <h3>{title}</h3>
                <p>{body}</p>
              </Link>
            ))}
          </div>
        </section>
        <section className="grid gap-8 lg:grid-cols-[2fr_3fr]">
          <div>
            <h2>Your first shortest path</h2>
            <p>
              Install GraphAlgo with Python 3.11 or newer. Connect three
              vertices and run Dijkstra’s algorithm. Going through B costs 5,
              half the direct cost from A to C.
            </p>
            <CodeBlock language="bash" code={pkg.installCommand} />
            <Link prefetch={false} href="/docs/getting-started-quickstart">
              Read the quick start <ArrowRight size={16} />
            </Link>
          </div>
          <div className="min-w-0">
            <CodeBlock
              filename="shortest_path.py"
              code={example.pythonExample}
            />
            <CodeBlock
              language="text"
              filename="Output"
              code={example.expectedOutput}
            />
          </div>
        </section>
        <section id="explorer">
          <h2>Algorithms in motion</h2>
          <p>
            Follow a traversal or inspect a graph matrix. These demonstrations
            run in JavaScript, independently of the Python package.
          </p>
          <DeferredWorkbench />
        </section>
        <section>
          <h2>Why GraphAlgo?</h2>
          <p>
            The Python standard library powers the core. Separate modules for
            graph storage, algorithms and matrices let you follow each
            calculation from the graph definition to the result. Exact integer
            and fraction arithmetic makes it possible to check small examples by
            hand.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 my-8">
            {[
              [pkg.version, "PyPI pre-release"],
              ["3.11+", "Python"],
              [algorithms.length, "Algorithm guides"],
              ["MIT", "License"],
            ].map(([n, t]) => (
              <div key={t}>
                <strong className="text-2xl">{n}</strong>
                <br />
                {t}
              </div>
            ))}
          </div>
          <Link prefetch={false} href="/about">
            About the project <ArrowRight size={16} />
          </Link>{" "}
          <a className="sm:ml-6" href={websiteRepo}>
            <Github size={16} /> View website on GitHub
          </a>
        </section>
        <section>
          <h2>From edges to eigenvalues</h2>
          <p>
            The Laplacian L = D − A subtracts the adjacency matrix from the
            degree matrix. For a simple undirected graph, the number of zero
            eigenvalues equals the number of connected components. Try removing
            both edges incident to one vertex of a cycle. Its row and column
            become zero.
          </p>
          <Link prefetch={false} href="/matrices">
            Explore graph theory <ArrowRight size={16} />
          </Link>
        </section>
      </div>
    </>
  );
}
