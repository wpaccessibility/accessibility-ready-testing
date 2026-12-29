const { test, expect } = require("@playwright/test");
const path = require("path");

const script = path.join(__dirname, "..", "..", "src", "js", "testing.js");

const runTest = async (page, html) => {
  await page.setContent(html);
  await page.evaluate(() => {
    window.landmarkWarnings = [];
    console.warn = (message, node) => {
      window.landmarkWarnings.push({
        message,
        id:
          node.nodeType === Node.ELEMENT_NODE ? node.id : node.parentElement.id,
        text: node.nodeType === Node.TEXT_NODE ? node.data : null,
      });
    };
  });
  await page.addScriptTag({ path: script });
  return page.evaluate(() => window.landmarkWarnings);
};

test("reports uncovered siblings without reporting contents of flagged elements", async ({
  page,
}) => {
  const warnings = await runTest(
    page,
    '<div id="outside">outside<span id="nested">nested</span><main id="main"><p>covered</p></main>after</div><nav id="nav">navigation</nav>direct text<p id="sibling">sibling text</p>'
  );

  expect(warnings).toEqual([
    { message: "Node is not inside a landmark.", id: "outside", text: null },
    { message: "Node is not inside a landmark.", id: "", text: "direct text" },
    { message: "Node is not inside a landmark.", id: "sibling", text: null },
  ]);
});

test("ignores the head and its descendants", async ({ page }) => {
  const warnings = await runTest(
    page,
    '<html><head id="head" role="region"><title id="title">Head text</title><meta id="meta" name="description" content="Description"></head><body><p id="outside">Body text</p></body></html>'
  );

  expect(warnings).toEqual([
    { message: "Node is not inside a landmark.", id: "outside", text: null },
  ]);
});

test("ignores script elements and their contents in the body", async ({
  page,
}) => {
  const warnings = await runTest(
    page,
    '<html><body><script id="script" type="application/json">{"content":"not page content"}</script><p id="outside">Body text</p></body></html>'
  );

  expect(warnings).toEqual([
    { message: "Node is not inside a landmark.", id: "outside", text: null },
  ]);
});

test("ignores link elements in the body", async ({ page }) => {
  const warnings = await runTest(
    page,
    '<html><body><link id="link" rel="stylesheet" href="data:text/css,"><p id="outside">Body text</p></body></html>'
  );

  expect(warnings).toEqual([
    { message: "Node is not inside a landmark.", id: "outside", text: null },
  ]);
});

test("ignores whitespace-only text nodes", async ({ page }) => {
  const warnings = await runTest(
    page,
    '<html><body> \n\t<p id="child"> text </p> \t visible text </body></html>'
  );

  expect(warnings).toEqual([
    { message: "Node is not inside a landmark.", id: "child", text: null },
    {
      message: "Node is not inside a landmark.",
      id: "",
      text: " \t visible text ",
    },
  ]);
});

test("ignores the WordPress admin bar and its contents", async ({ page }) => {
  const warnings = await runTest(
    page,
    '<div id="wpadminbar">Admin text<span id="admin-item">Admin item</span></div><p id="outside">Body text</p>'
  );

  expect(warnings).toEqual([
    { message: "Node is not inside a landmark.", id: "outside", text: null },
  ]);
});

test("explains flagged non-compliant landmarks without reporting their contents", async ({
  page,
}) => {
  const warnings = await runTest(
    page,
    '<article id="article"><header id="header">heading</header></article><section id="section">uncovered<nav id="nested">covered</nav></section><form id="form" aria-labelledby="missing">form</form><div id="region" role="region" aria-label=" ">region</div>'
  );

  expect(warnings.filter((warning) => warning.text === null)).toEqual([
    { message: "Node is not inside a landmark.", id: "article", text: null },
    {
      message: "Landmark requires an accessible name.",
      id: "section",
      text: null,
    },
    {
      message: "Landmark requires an accessible name.",
      id: "form",
      text: null,
    },
    {
      message: "Landmark requires an accessible name.",
      id: "region",
      text: null,
    },
  ]);
  expect(warnings.some((warning) => warning.id === "header")).toBe(false);
  expect(warnings.some((warning) => warning.text === "uncovered")).toBe(false);
  expect(warnings.some((warning) => warning.id === "nested")).toBe(false);
});

test("recognizes named landmarks, role overrides, and a landmark on body", async ({
  page,
}) => {
  const warnings = await runTest(
    page,
    '<span id="label">Named region</span><section aria-labelledby="label">covered</section><form title="Search">covered</form><div role="region" aria-label="News">covered</div><nav id="overridden" role="none">outside</nav>'
  );

  expect(warnings.map((warning) => warning.id)).toEqual([
    "label",
    "overridden",
  ]);

  await page.evaluate(() => document.body.setAttribute("role", "main"));
  await page.addScriptTag({ path: script });
  const afterBodyLandmark = await page.evaluate(
    () => window.landmarkWarnings.length
  );
  expect(afterBodyLandmark).toBe(warnings.length);
});
