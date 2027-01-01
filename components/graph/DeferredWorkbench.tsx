"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const Workbench = dynamic(
  () => import("./GraphWorkbench").then((module) => module.GraphWorkbench),
  {
    ssr: false,
    loading: () => <p role="status">Loading interactive graph…</p>,
  },
);

export function DeferredWorkbench() {
  const container = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) {
      setReady(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setReady(true);
          observer.disconnect();
        }
      },
      { rootMargin: "800px 0px" },
    );
    observer.observe(container.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={container} className={ready ? undefined : "min-h-[32rem]"}>
      {ready ? (
        <Workbench />
      ) : (
        <button
          className="btn-brand rounded-lg px-4 py-2"
          onClick={() => setReady(true)}
        >
          Load interactive graph
        </button>
      )}
    </div>
  );
}
