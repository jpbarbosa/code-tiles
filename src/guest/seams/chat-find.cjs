'use strict';

const { webFrame } = require('electron');

const STYLE_ID = 'code-tiles-chat-find';
const CLAUDE_PAGE = 'link[href*="anthropic.claude-code-"]';
const EVENT = 'code-tiles-find';
const ALL = 'code-tiles-find';
const CURRENT = 'code-tiles-find-current';

// The web build's webview find runs the page's own `window.find()`: yes or no, from the selection.
// The chat holds each tool block's tail `hidden="until-found"`, which that reports found and never
// shows, and unfolds a row on `beforematch`, which only Chromium's real find-in-page fires. So the
// page's `find` becomes a search that does what that one does. [code-server 4.149.0, claude-code 2.1.337]
const CSS = `
::highlight(${ALL}) { background-color: var(--vscode-editor-findMatchHighlightBackground); }
::highlight(${CURRENT}) { background-color: var(--vscode-editor-findMatchBackground); }
`;

// The webview's host script calls `contentWindow.find` in the page's own world, which an isolated
// preload cannot reach, so this is said there through the top frame. It only forwards: a cancelable
// event the search below answers by cancelling, which is the boolean the host wants back
// synchronously. A string detail is the one shape that crosses worlds intact.
const INSTALL = `(() => {
  const walk = (doc) => {
    for (const frame of doc.querySelectorAll('iframe')) {
      let inner;
      try { inner = frame.contentDocument; } catch { continue; }
      if (!inner) continue;
      const view = inner.defaultView;
      if (inner.querySelector(${JSON.stringify(CLAUDE_PAGE)}) && !view.find.codeTiles) {
        const find = (value, caseSensitive, backwards) => !inner.dispatchEvent(new view.CustomEvent(
          ${JSON.stringify(EVENT)},
          { cancelable: true, detail: JSON.stringify([String(value), Boolean(caseSensitive), Boolean(backwards)]) }));
        find.codeTiles = true;
        view.find = find;
      }
      walk(inner);
    }
  };
  walk(document);
})()`;

const INLINE = new Set(['A', 'ABBR', 'B', 'BDI', 'BDO', 'CODE', 'DATA', 'DFN', 'EM', 'I', 'KBD', 'MARK',
  'Q', 'S', 'SAMP', 'SMALL', 'SPAN', 'STRONG', 'SUB', 'SUP', 'TIME', 'U', 'VAR']);
const SKIPPED = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'TEXTAREA', 'INPUT']);

function blockOf(element) {
  while (element.parentElement && INLINE.has(element.tagName)) element = element.parentElement;
  return element;
}

// Searchable is what can be read on screen: what is painted or will be once scrolled to, plus text
// held back by `hidden="until-found"`, which is what that exists for. Screen-reader-only text, a
// clipped 1px box, is left out: the chat labels every turn and tool row with it, and a match there
// is one nobody can see. A draft is read in the mirror the composer paints, not twice.
function searchable(element, view, cache) {
  if (!element) return true;
  if (cache.has(element)) return cache.get(element);
  const style = view.getComputedStyle(element);
  const held = element.getAttribute('hidden') === 'until-found';
  const answer = !SKIPPED.has(element.tagName) && !element.isContentEditable
    && (held || (style.display !== 'none' && style.contentVisibility !== 'hidden'))
    && !(style.position === 'absolute' && style.overflow !== 'visible'
      && parseFloat(style.width) <= 1 && parseFloat(style.height) <= 1)
    && searchable(element.parentElement, view, cache);
  cache.set(element, answer);
  return answer;
}

// One string over the page's text, a node boundary inside one block joined as it reads, so a word
// split by syntax colouring still matches; a newline between blocks, so one never runs into the next.
function textOf(document) {
  const view = document.defaultView;
  const cache = new WeakMap();
  const walker = document.createTreeWalker(document.body, view.NodeFilter.SHOW_TEXT);
  const pieces = [];
  let text = '';
  let block = null;
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const parent = node.parentElement;
    if (!parent || !node.data || !searchable(parent, view, cache)
      || view.getComputedStyle(parent).visibility === 'hidden') continue;
    const own = blockOf(parent);
    if (block && own !== block) text += '\n';
    block = own;
    pieces.push({ node, at: text.length });
    text += node.data;
  }
  return { text, pieces };
}

function pointAt(pieces, offset, end) {
  let low = 0;
  let high = pieces.length - 1;
  while (low < high) {
    const middle = (low + high + 1) >> 1;
    if (pieces[middle].at < offset || (!end && pieces[middle].at === offset)) low = middle;
    else high = middle - 1;
  }
  const piece = pieces[low];
  return [piece.node, Math.min(offset - piece.at, piece.node.data.length)];
}

function matchesOf(document, value, caseSensitive) {
  const { text, pieces } = textOf(document);
  const pattern = new RegExp(value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), caseSensitive ? 'g' : 'gi');
  const ranges = [];
  for (const match of text.matchAll(pattern)) {
    const range = document.createRange();
    range.setStart(...pointAt(pieces, match.index, false));
    range.setEnd(...pointAt(pieces, match.index + match[0].length, true));
    ranges.push(range);
  }
  return ranges;
}

// What the browser does on a match inside `hidden="until-found"`, outermost first: say so, then
// show it. The extension's handler is what unfolds the row around it.
function unfold(range) {
  const held = [];
  for (let element = range.startContainer.parentElement; element; element = element.parentElement) {
    if (element.getAttribute('hidden') === 'until-found') held.unshift(element);
  }
  for (const element of held) {
    element.dispatchEvent(new element.ownerDocument.defaultView.Event('beforematch', { bubbles: true }));
    element.removeAttribute('hidden');
  }
}

// Inside a box is not on screen here: the chat pins the user's message over the top of the
// transcript, so a match under it counts as out of view.
function covered(range) {
  const rect = range.getBoundingClientRect();
  const hit = range.startContainer.ownerDocument.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
  const own = range.startContainer.parentElement;
  return !hit || !(own.contains(hit) || hit.contains(own));
}

// Every scroller between the match and the page, innermost first, brings it to its middle; a
// message the page skipped painting is laid out by the element's own scroll first.
function bringIntoView(range) {
  const view = range.startContainer.ownerDocument.defaultView;
  range.startContainer.parentElement.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  for (let element = range.startContainer.parentElement; element; element = element.parentElement) {
    const style = view.getComputedStyle(element);
    const box = element.getBoundingClientRect();
    const rect = range.getBoundingClientRect();
    if (/auto|scroll/.test(style.overflowY) && element.scrollHeight > element.clientHeight
      && (rect.top < box.top || rect.bottom > box.bottom || covered(range))) {
      element.scrollTop += rect.top - box.top - (element.clientHeight - rect.height) / 2;
    }
    if (/auto|scroll/.test(style.overflowX) && element.scrollWidth > element.clientWidth
      && (rect.left < box.left || rect.right > box.right)) {
      element.scrollLeft += rect.left - box.left - (element.clientWidth - rect.width) / 2;
    }
  }
}

// Where a new search starts: at the match it is refining, else at what is on screen.
function anchorOf(document, previous) {
  if (previous?.startContainer.isConnected) return previous;
  const view = document.defaultView;
  const node = document.elementFromPoint(view.innerWidth / 2, view.innerHeight / 4);
  if (!node) return null;
  const range = document.createRange();
  range.setStartBefore(node);
  return range;
}

function firstFrom(ranges, anchor, backwards) {
  if (!anchor) return backwards ? ranges.length - 1 : 0;
  let after = ranges.findIndex((range) => range.compareBoundaryPoints(Range.START_TO_START, anchor) >= 0);
  if (after === -1) after = ranges.length;
  return backwards ? (after - 1 + ranges.length) % ranges.length : after % ranges.length;
}

// The find box of a webview is drawn in the workbench, in an overlay named after the webview's frame.
function findBoxOf(document) {
  const host = document.defaultView.frameElement?.ownerDocument.defaultView.frameElement;
  const overlay = host?.name && host.ownerDocument.getElementById(host.name);
  return overlay?.querySelector('.simple-find-part') ?? null;
}

function showCount(document, state) {
  const box = findBoxOf(document);
  if (!box) return;
  let count = box.querySelector(':scope > .matchesCount');
  if (!count) {
    count = box.ownerDocument.createElement('div');
    count.className = 'matchesCount';
    box.querySelector(':scope > .monaco-findInput')?.after(count);
  }
  count.textContent = !state.value ? '' : state.ranges.length ? `${state.index + 1} of ${state.ranges.length}` : 'No results';
  if (state.watched === box) return;
  state.watched = box;
  new MutationObserver(() => { if (!box.classList.contains('visible')) clear(document, state); })
    .observe(box, { attributes: true, attributeFilter: ['class'] });
}

function clear(document, state) {
  const highlights = document.defaultView.CSS.highlights;
  highlights.delete(ALL);
  highlights.delete(CURRENT);
  Object.assign(state, { value: '', ranges: [], index: -1, current: null });
  const count = findBoxOf(document)?.querySelector(':scope > .matchesCount');
  if (count) count.textContent = '';
}

function search(document, state, [value, caseSensitive, backwards]) {
  if (!value) {
    clear(document, state);
    return false;
  }
  const view = document.defaultView;
  const refining = value !== state.value || caseSensitive !== state.caseSensitive;
  const ranges = matchesOf(document, value, caseSensitive);
  let index;
  if (!ranges.length) index = -1;
  else if (refining) index = firstFrom(ranges, anchorOf(document, state.current), backwards);
  else {
    const at = state.current ? firstFrom(ranges, state.current, false) : -1;
    const same = at !== -1 && ranges[at].compareBoundaryPoints(Range.START_TO_START, state.current) === 0;
    if (backwards) index = (at === -1 ? ranges.length : at) - 1;
    else index = same ? at + 1 : Math.max(at, 0);
    index = (index + ranges.length) % ranges.length;
  }
  Object.assign(state, { value, caseSensitive, ranges, index, current: ranges[index] ?? null });
  if (state.current) {
    unfold(state.current);
    view.CSS.highlights.set(ALL, new view.Highlight(...ranges));
    view.CSS.highlights.set(CURRENT, new view.Highlight(state.current));
    bringIntoView(state.current);
  } else {
    view.CSS.highlights.delete(ALL);
    view.CSS.highlights.delete(CURRENT);
  }
  showCount(document, state);
  return Boolean(state.current);
}

const wired = new WeakSet();

function wire(document) {
  wired.add(document);
  const state = { value: '', ranges: [], index: -1, current: null };
  document.addEventListener(EVENT, (event) => {
    let found = false;
    try { found = search(document, state, JSON.parse(event.detail)); }
    catch (error) { console.error('[code-tiles] chat-find:', error); }
    if (found) event.preventDefault();
  });
  webFrame.executeJavaScript(INSTALL).catch((error) => console.error('[code-tiles] chat-find:', error));
}

// Said on the root, as chat-offscreen does, since the page rewrites itself and keeps its document.
module.exports = {
  name: 'chat-find',

  // The webview's host script posts its answer as a bare boolean and the workbench destructures
  // `{didFind}` out of it, so every result arrived as undefined: next and previous stayed disabled
  // and the box never took focus back. Both shapes are read. Without it the search still works,
  // from the keyboard only. [code-server 4.149.0]
  patch: {
    file: 'lib/vscode/out/vs/code/browser/workbench/workbench.js',
    marker: 'ct:did-find',
    find: /this\.on\("did-find",\(\{didFind:([\w$]+)\}\)=>\{this\._hasFindResult\.fire\(\1\)\}\)/,
    replace: 'this.on("did-find",$1=>{/* ct:did-find */this._hasFindResult.fire(typeof $1=="boolean"?$1:$1?.didFind)})',
  },

  init(api) {
    api.eachDocument((document) => {
      const root = document.documentElement;
      if (!root || !document.querySelector(CLAUDE_PAGE)) return;
      if (!wired.has(document)) wire(document);
      let element = document.getElementById(STYLE_ID);
      if (!element) {
        element = document.createElement('style');
        element.id = STYLE_ID;
        element.textContent = CSS;
      }
      if (element.parentElement !== root) root.appendChild(element);
    });
  },
};
