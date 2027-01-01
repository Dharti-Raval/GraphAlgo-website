import { absoluteUrl } from "@/config/site";
import { Lab } from "@/components/graph/Lab";
export const metadata = {
  title: "Graph Playground",
  description:
    "Edit weighted graphs and step through search, spanning forests and coloring in the browser.",
  alternates: { canonical: absoluteUrl("/playground/") },
};
export default function Playground() {
  return (
    <div className="wrap py-12">
      <h1 className="text-4xl font-bold">Graph playground</h1>
      <p className="my-4 text-muted">
        Drag vertices or use their arrow keys. Use the controls to edit a simple
        graph with up to 12 vertices and one edge per pair. All calculations run
        in JavaScript.
      </p>
      <Lab />
    </div>
  );
}
