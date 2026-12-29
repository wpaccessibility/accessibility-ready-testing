/* eslint-env es6 */
(() => {
  "use strict";

  const landmarkSelector = [
    '[role="banner"]',
    '[role="complementary"]',
    '[role="contentinfo"]',
    '[role="form"]',
    '[role="main"]',
    '[role="navigation"]',
    '[role="region"]',
    '[role="search"]',
    "aside:not([role])",
    "footer:not([role])",
    "form:not([role])",
    "header:not([role])",
    "main:not([role])",
    "nav:not([role])",
    "section:not([role])",
    "search:not([role])",
  ].join(", ");

  const hasName = (el) => {
    const labelledBy = (el.getAttribute("aria-labelledby") || "")
      .trim()
      .split(/\s+/);
    const hasReferencedName = labelledBy.some((id) => {
      const label = id && document.getElementById(id);
      return (
        label &&
        ((label.getAttribute("aria-label") || "").trim() ||
          label.textContent.trim() ||
          (label.getAttribute("alt") || "").trim() ||
          (label.getAttribute("title") || "").trim() ||
          Array.from(label.querySelectorAll("img[alt]")).some((img) =>
            img.getAttribute("alt").trim()
          ))
      );
    });

    return (
      hasReferencedName ||
      (el.getAttribute("aria-label") || "").trim() ||
      (el.getAttribute("title") || "").trim()
    );
  };

  const nonCompliantLandmarks = new Map();
  const strictLandmarks = new Set();
  document.querySelectorAll(landmarkSelector).forEach((el) => {
    const tag = el.tagName.toLowerCase();
    const role = el.getAttribute("role");

    if (
      !role &&
      (tag === "header" || tag === "footer") &&
      el.closest("article, aside, main, nav, section")
    ) {
      nonCompliantLandmarks.set(
        el,
        "Header or footer is nested inside a sectioning element."
      );
    } else if (
      (role === "region" ||
        role === "form" ||
        (!role && (tag === "section" || tag === "form"))) &&
      !hasName(el)
    ) {
      nonCompliantLandmarks.set(el, "Landmark requires an accessible name.");
    } else {
      strictLandmarks.add(el);
    }
  });

  /**
   * Report outermost elements and text nodes outside strictly defined landmarks.
   */
  const testContentOutsideofStrictLandmarks = () => {
    if (!document.body || strictLandmarks.has(document.body)) {
      return;
    }

    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
      {
        acceptNode: (node) =>
          node.localName === "script" ||
          node.localName === "link" ||
          node.id === "wpadminbar" ||
          strictLandmarks.has(node) ||
          (node.nodeType === Node.TEXT_NODE && !node.nodeValue.trim())
            ? NodeFilter.FILTER_REJECT
            : NodeFilter.FILTER_ACCEPT,
      }
    );
    let node = walker.firstChild();
    while (node) {
      console.warn(
        nonCompliantLandmarks.get(node) || "Node is not inside a landmark.",
        node
      );
      node = walker.nextSibling();
    }
  };

  testContentOutsideofStrictLandmarks();
})();
