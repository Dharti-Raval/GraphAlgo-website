export interface OptionalExtra {
  name: string;
  packages: string;
  installCommand: string;
  purpose: string;
}

export interface BenchmarkEntry {
  suite: string;
  caseName: string;
  vertices: number;
  edges: number;
  minMs: number;
  medianMs: number;
}

export const projectConfig = {
  name: "GraphAlgo",
  packageName: "graphalgo-library",
  tagline: "Advanced Graph Theory Library for Python",
  description:
    "GraphAlgo is an independently implemented Python library for graph theory, graph algorithms, graph matrices, mathematical properties, transformations, and computational graph analysis.",
  shortDescription:
    "An independently implemented Python library for graph algorithms, graph matrices, mathematical properties, transformations, and computational graph analysis — built solely on the Python standard library.",
  version: "0.1.0.dev1",
  developmentStatus: "Pre-Alpha — Active Development",
  releaseStage: "Pre-Alpha",
  pythonRequires: ">=3.11",
  testedPythonVersions: ["3.11", "3.12", "3.13"],
  runtimeDependencies: "None (Python standard library only)",
  license: "MIT License",
  copyrightHolder: "Dharti Raval",
  copyrightYear: 2026,
  pypiUrl: "https://pypi.org/project/graphalgo-library/",
  installCommand: "pip install --pre graphalgo-library",
  sourceInstallCommand: "python -m pip install .",
  editableDevCommand: 'python -m pip install -e ".[dev]"',
  repositoryVisibility: "private" as const,
  /** Keep null while the repository is private so no broken public link is rendered. */
  githubUrl: null as string | null,
  statusBadges: [
    { label: "Python Library", detail: "Python >=3.11" },
    { label: "Active Development", detail: "0.1.0.dev1 Pre-Alpha" },
    { label: "Available on PyPI", detail: "graphalgo-library" },
    { label: "Independent Implementation", detail: "Zero core runtime deps" },
  ],
  optionalExtras: [
    {
      name: "numerical",
      packages: "numpy>=1.26,<3, scipy>=1.12,<2",
      installCommand: 'pip install --pre "graphalgo-library[numerical]"',
      purpose: "Optional NumPy and SciPy matrix adapters.",
    },
    {
      name: "viz",
      packages: "matplotlib>=3.8,<4",
      installCommand: 'pip install --pre "graphalgo-library[viz]"',
      purpose: "Optional Matplotlib graph, matrix, and algorithm plotting adapters.",
    },
    {
      name: "property",
      packages: "hypothesis>=6.100,<7",
      installCommand: 'pip install --pre "graphalgo-library[property]"',
      purpose: "Optional Hypothesis property-based testing tooling.",
    },
    {
      name: "dev",
      packages: "pytest, pytest-cov, ruff, mypy, build, twine",
      installCommand: 'pip install -e ".[dev]"',
      purpose: "Testing, coverage, linting, strict type checking, and packaging.",
    },
  ] as OptionalExtra[],
  knownLimitations: [
    "0.1.0.dev1 is a pre-alpha release candidate; public APIs may refine prior to 1.0.0.",
    "Pure-Python matrices.eigenvalues supports real symmetric matrices only; general non-symmetric eigenvalue computation requires optional numerical tooling and raises OptionalDependencyError otherwise.",
    "Optional Matplotlib plotting functions raise OptionalDependencyError when matplotlib is absent; pure-Python layouts, standalone SVG export, and ASCII matrix rendering work with zero optional extras.",
    "Computationally intensive routines (exact coloring, exact domination, Hamiltonian search, canonical labeling, Ramsey witness search, exact characteristic polynomial) enforce explicit size/step budgets (bounded-exact).",
    "Prime-order paley_graph(p) supports primes p ≡ 1 (mod 4) (not composite prime powers).",
    "Weighted algorithms using float conversion (dijkstra, betweenness_centrality, modularity, Matrix eigensolver) follow IEEE-754 precision; exact arithmetic is used for core graph matrices, Bareiss determinants, rank, and characteristic polynomials.",
  ],
  philosophy: [
    {
      title: "Independent Implementation",
      description:
        "Core graph storage, data structures, matrices, algorithms, and properties are written directly in Python without wrapping NetworkX, igraph, or other graph libraries.",
    },
    {
      title: "Mathematical Correctness",
      description:
        "Explicit conventions for loops, multiedges, signed/unsigned incidence, absent edges vs. zero weights, and exact vs. floating-point arithmetic.",
    },
    {
      title: "Modular Architecture",
      description:
        "A strictly acyclic 11-layer package graph (Layer 0 stdlib utilities through Layer 10 visualization and I/O) with canonical module ownership.",
    },
    {
      title: "Algorithm Transparency",
      description:
        "Every public algorithm documents preconditions, exactness classification, deterministic tie-breaking, complexity bounds, and raised exceptions.",
    },
    {
      title: "Systematic Testing",
      description:
        "Verified across unit, integration, mathematical identity, edge-case, regression, seeded invariant, and performance smoke test suites.",
    },
    {
      title: "Maintainability",
      description:
        "Strict typing (mypy --strict, py.typed), Ruff linting/formatting, explicit __all__ exports, and immutable frozen result dataclasses.",
    },
    {
      title: "Research-Oriented Computing",
      description:
        "Supports exact Fraction/int matrices, Bareiss determinants, Faddeev-LeVerrier characteristic polynomials, SRG parameters, and Turán/Ramsey bounds.",
    },
    {
      title: "Educational Usefulness",
      description:
        "Clear readable Python implementations and isolated-RNG generators designed for learning, verifying proofs, and exploring discrete mathematics.",
    },
  ],
  intendedUsers: [
    {
      title: "Mathematics Students",
      description: "Verify hand-calculated matrices, degree sequences, planarity tests, and graph-theory theorems directly in Python.",
    },
    {
      title: "Researchers",
      description: "Analyze exact characteristic polynomials, Laplacian spectra, canonical labelings, and extremal bounds with transparent conventions.",
    },
    {
      title: "Python Developers",
      description: "Embed zero-dependency, strictly typed graph data structures and algorithms with predictable exception semantics.",
    },
    {
      title: "Algorithm Enthusiasts",
      description: "Compare textbook traversal, shortest-path, MST, matching, max-flow, and coloring algorithms implemented independently.",
    },
    {
      title: "Computational Scientists",
      description: "Export lossless JSON, GraphML 1.0, Matrix CSV, and Matrix Market files, or opt into NumPy/SciPy adapters when needed.",
    },
    {
      title: "Graph Theory Educators",
      description: "Demonstrate exact loop and multigraph conventions alongside deterministic SVG exports and reproducible generators.",
    },
  ],
};
