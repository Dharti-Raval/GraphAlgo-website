import { readFileSync } from "node:fs";
import { algorithms } from "../content/algorithms";
import { docPages } from "../content/docs";
import { examples } from "../content/examples";
import { matrixEntries } from "../content/matrices";
const api = docPages.find((d) => d.slug === "api-reference")!.sections;
const symbols = api.flatMap(
  (s) =>
    s.table?.rows.map((row) =>
      s.id === "top-level" ? ["graphalgo", row[0]] : row,
    ) ?? [],
);
const installation = readFileSync("app/installation/page.tsx", "utf8").match(
  /import graphalgo[^\x60]+/,
)![0];
console.log(
  JSON.stringify({
    symbols,
    snippets: [
      ["installation", installation],
      ...algorithms.map((a) => [
        a.slug,
        a.pythonExample,
        a.expectedOutput,
        a.modulePath,
        a.symbolName,
      ]),
      ...examples.map((e) => [e.id, e.code, e.expectedOutput]),
      ...matrixEntries.map((m) => [
        m.id,
        m.pythonExample,
        null,
        m.modulePath,
        m.symbolName,
      ]),
      ...docPages.flatMap((d) =>
        d.sections
          .filter((s) => s.code?.language === "python")
          .map((s) => [d.slug + "/" + s.id, s.code!.content]),
      ),
    ],
  }),
);
