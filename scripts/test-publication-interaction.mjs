import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const source = readFileSync(join(root, "assets/js/cite.js"), "utf8");
let clickHandler;
let clipboardCalls = 0;
let clock = 0;
let nextTimerId = 1;
const timers = [];

function timeout(callback, delay = 0) {
  timers.push({ id: nextTimerId++, runAt: clock + delay, callback });
  return nextTimerId - 1;
}

function clearTimeout(id) {
  const index = timers.findIndex((timer) => timer.id === id);
  if (index >= 0) timers.splice(index, 1);
}

async function flushPromises() {
  await Promise.resolve();
  await new Promise((resolvePromise) => setImmediate(resolvePromise));
}

function advance(ms) {
  const target = clock + ms;
  while (true) {
    timers.sort((a, b) => a.runAt - b.runAt || a.id - b.id);
    if (!timers.length || timers[0].runAt > target) break;
    const timer = timers.shift();
    clock = timer.runAt;
    timer.callback();
  }
  clock = target;
}

function makeLabel(value) {
  return { textContent: value, dataset: { label: value } };
}

function makeToggle(id, copyOnOpen, labelText) {
  const panel = {
    hidden: true,
    querySelector: () => ({ textContent: "@article{test}" }),
  };
  const label = makeLabel(labelText);
  const attributes = new Map([
    ["aria-controls", id],
    ["aria-expanded", "false"],
  ]);
  if (copyOnOpen) attributes.set("data-copy-on-open", "");
  const button = {
    closest: (selector) =>
      selector === "[data-pub-toggle]" ? button : null,
    getAttribute: (name) => attributes.get(name) || null,
    hasAttribute: (name) => attributes.has(name),
    setAttribute: (name, value) => attributes.set(name, value),
    removeAttribute: (name) => attributes.delete(name),
    querySelector: (selector) =>
      selector === ".pub-toggle-label" ? label : null,
  };
  return { button, panel, label };
}

const bib = makeToggle("bibtex-test", true, "bib");
const abstract = makeToggle("abstract-test", false, "abstract");
const panels = new Map([
  ["bibtex-test", bib.panel],
  ["abstract-test", abstract.panel],
]);
const currentScript = {
  dataset: {
    copied: "Copied",
    copyFailed: "Copy failed",
    copyAnnouncement: "BibTeX copied to clipboard",
    copyFailedAnnouncement: "Could not copy BibTeX",
  },
};
const document = {
  currentScript,
  addEventListener: (name, handler) => {
    if (name === "click") clickHandler = handler;
  },
  body: { appendChild() {}, removeChild() {} },
  createElement: () => ({
    style: {},
    className: "",
    textContent: "",
    setAttribute() {},
    select() {},
  }),
  getElementById: (id) => panels.get(id) || null,
  execCommand: () => true,
};
const context = vm.createContext({
  document,
  navigator: {
    clipboard: {
      writeText: () => {
        clipboardCalls += 1;
        return Promise.resolve();
      },
    },
  },
  setTimeout: timeout,
  clearTimeout,
});

vm.runInContext(source, context, { filename: "assets/js/cite.js" });
assert.equal(typeof clickHandler, "function");

const click = (button) => clickHandler({ target: button });

click(bib.button);
assert.equal(bib.panel.hidden, false);
await flushPromises();
assert.equal(clipboardCalls, 1);
assert.equal(bib.label.textContent, "Copied");
assert.equal(bib.button.getAttribute("data-copy-state"), "success");

advance(150);
click(bib.button);
assert.equal(bib.panel.hidden, true);
click(bib.button);
assert.equal(bib.panel.hidden, false);
await flushPromises();
assert.equal(clipboardCalls, 2);

advance(1500);
assert.equal(bib.label.textContent, "bib");
assert.equal(bib.button.getAttribute("data-copy-state"), null);

click(abstract.button);
assert.equal(abstract.panel.hidden, false);
click(abstract.button);
assert.equal(abstract.panel.hidden, true);
assert.equal(clipboardCalls, 2);

console.log("Publication interaction test passed.");
