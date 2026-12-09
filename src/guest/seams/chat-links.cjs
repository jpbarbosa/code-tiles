'use strict';

const { matchCount } = require('../shape.cjs');

// A file link in the Claude chat opens whatever the file is, not only text. Filed upstream as
// #37989 and #51015. Since 2.1.339 the extension sends a plain link inside the workspace to
// `vscode.open` itself; one outside it, pinned, or with a location still lands here. [claude-code 2.1.339]
const MARKER = '__CT_CHAT_LINKS_2__';

// Of the several text opens in the bundle, the one that also seeks a location, which is what the
// lookahead keys on. Show options are optional and a bare NAME, so spending it on both opens is free.
// 2.1.339 wraps the callback in a helper taking the same uri, kept as it is.
const OPEN_RE = /([\w$]+)\.window\.showTextDocument\(([\w$]+)((?:,[\w$]+)?)\)\.then\((?:([\w$]+)\(\2,)?\(?([\w$]+)\)?=>\{(?=if\([\w$]+\?\.searchText\))/;

// Every chat link - a markdown link, a tool row's file name, an @-mention - lands on that open, and
// `showTextDocument` rejects an image, a sound or a video with nothing hung on the rejection, so the
// click does nothing and says nothing. What the text editor refuses goes to `vscode.open`, which
// picks the editor VS Code itself would and takes the same show options, so a pinned link stays
// pinned. It resolves with no editor, so the location step is skipped rather than thrown on. A
// function replacement, because a bare $ in a string is a substitution.
function apply(source) {
  const hits = matchCount(source, OPEN_RE);
  if (hits !== 1) return { refused: `the chat's file open matches ${hits} times, expected 1` };
  return {
    source: source.replace(OPEN_RE, (_, vscode, uri, options, wrap, editor) => `${vscode}.window.showTextDocument(${uri}${options})`
      + `.catch(()=>${vscode}.commands.executeCommand("vscode.open",${uri}${options}))`
      + `.then(${wrap ? `${wrap}(${uri},` : ''}(${editor})=>{/*${MARKER}*/if(!${editor})return;`),
  };
}

module.exports = {
  name: 'chat-links',
  extension: {
    id: /^anthropic\.claude-code-/,
    file: 'extension.js',
    marker: MARKER,
    stamp: /__CT_CHAT_LINKS_\d+__/,
    degrades: 'a chat link to an image, sound or video does nothing when clicked',
    apply,
  },
};
