const fs = require("fs"),
  http = require("http");
const server = http
  .createServer((req, res) => {
    const url = new URL(req.url, "http://localhost");
    let path =
      "out/" +
      decodeURIComponent(url.pathname.slice("/GraphAlgo-website/".length));
    if (path.includes("..") || path.includes("\\") || path.includes(":")) {
      res.writeHead(400);
      return res.end();
    }
    if (path.endsWith("/")) path += "index.html";
    if (
      !url.pathname.startsWith("/GraphAlgo-website/") ||
      !fs.existsSync(path) ||
      !fs.statSync(path).isFile()
    ) {
      res.writeHead(404);
      return res.end();
    }
    res.setHeader(
      "Content-Type",
      {
        js: "text/javascript",
        html: "text/html;charset=utf-8",
        css: "text/css",
        svg: "image/svg+xml",
        woff2: "font/woff2",
      }[path.split(".").pop()] || "text/plain",
    );
    res.end(fs.readFileSync(path));
  })
  .listen(4389, "127.0.0.1");
const { chromium, firefox, webkit } = require("playwright-core"),
  assert = require("node:assert/strict");
(async () => {
  const channel = process.env.CHANNEL || "chrome";
  const engine = { firefox, webkit }[channel] || chromium;
  const browser = await engine.launch({
    ...(engine === chromium ? { channel } : {}),
    headless: true,
  });
  try {
    const ctx = await browser.newContext({
      permissions:
        engine === chromium ? ["clipboard-read", "clipboard-write"] : [],
    });
    const p = await ctx.newPage();
    p.setDefaultTimeout(10000);
    console.log(channel, browser.version());
    const base =
      process.env.LIVE === "1"
        ? "https://dharti-raval.github.io/GraphAlgo-website/"
        : "http://127.0.0.1:4389/GraphAlgo-website/";
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message.slice(0, 150)));
    p.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    const click = (name) =>
      p.getByRole("button", { name, exact: true }).first().click();
    await p.goto(base);
    await p.waitForTimeout(700);
    for (const route of [
      "",
      "docs/api-reference/",
      "algorithms/dijkstra/",
      "examples/",
      "matrices/",
      "playground/",
    ]) {
      await p.goto(base + route);
      await p.waitForTimeout(400);
      for (const width of [320, 375, 768, 1440]) {
        await p.setViewportSize({ width, height: 850 });
        assert.equal(
          await p.evaluate(() =>
            Math.max(innerWidth, document.documentElement.scrollWidth),
          ),
          width,
          route + " at " + width,
        );
      }
    }
    await p.goto(base);
    await p.waitForTimeout(500);
    await click("Copy install command");
    await p.getByRole("button", { name: "Copied", exact: true }).waitFor();
    if (engine === chromium)
      assert.equal(
        await p.evaluate(() => navigator.clipboard.readText()),
        "pip install --pre graphalgo-library",
      );
    await click("Switch to dark theme");
    await p.reload();
    await click("Switch to light theme");
    await click("Reset trace");
    await click("Play trace");
    await click("Pause trace");
    await p.locator("#explorer").scrollIntoViewIfNeeded();
    await click("BFS");
    await click("Next step");
    await p.getByRole("tab", { name: /Explore Nodes/ }).click();
    await p.getByLabel("Select matrix type").selectOption("distance");
    await p.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await p.keyboard.press("Control+k");
    const input = p.locator("[role=dialog] input");
    await input.fill("Dijkstra");
    await p.keyboard.press("ArrowDown");
    await p.keyboard.press("ArrowUp");
    await p.keyboard.press("Enter");
    await p.waitForURL("**/algorithms/dijkstra/");
    await p.locator(".katex").first().waitFor({ state: "attached" });
    await click("Next step");
    await click("Play");
    await click("Pause");
    await p.setViewportSize({ width: 375, height: 850 });
    await click("Open navigation menu");
    await p
      .getByRole("link", { name: "Playground", exact: true })
      .first()
      .click();
    await p.waitForURL("**/playground/");
    await click("Clear");
    await click("Add vertex");
    await click("Add vertex");
    await p.getByLabel("Target vertex").selectOption("1");
    await click("Add edge");
    await p.locator("input[type=number]").fill("9");
    await click("Replace edge");
    await p.getByLabel("Directed", { exact: true }).check();
    await p.getByLabel("Algorithm", { exact: true }).selectOption("Dijkstra");
    await click("Step");
    await click("Step");
    await p.getByText(/v1 distance 9/).waitFor();
    await click("Remove edge");
    await click("Remove source");
    await click("Reset graph");
    await p.getByLabel("Graph family").selectOption("Grid");
    await p.getByText(/9 vertices/).waitFor();
    await p.goto(base + "matrices/");
    await p.waitForTimeout(500);
    await p.getByLabel("Select matrix type").selectOption("laplacian");
    await p.locator("td[tabindex]").first().focus();
    await p.locator('svg[role=application] circle[r="18"]').first().waitFor();
    assert.equal(
      (await p.locator('svg[role=application] circle[r="18"]').count()) > 0,
      true,
    );
    console.log("Interaction checks passed", errors);
    assert.equal(errors.length, 0);
  } finally {
    await browser.close();
  }
})().finally(() => server.close());
