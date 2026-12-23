# Roadmap

What the tree does today, what comes next, and what to check when the server is bumped.
`README.md` is the product; this file is the only place that says how much of it is real.

## Standing today

- One shared code-server, started on launch, killed with the app, orphan reaped on the next
  start from a pidfile whose command line is checked before anything is signalled. Quitting also
  kills what detached from a tile, found in the app's coalition, so the Dock lets go at once.
- One `WebContentsView` per project on one partition, placed by main from pure geometry.
- Grid and single view, focus, open, close, project order, all persisted.
- A tile is a WINDOW, so it can re-point itself: File > Open Folder inside one, or a row of its
  welcome page's Recent list, navigates to another `?folder=`. The app follows - the view is
  re-keyed in place rather than torn down, the slot keeps its position in the grid, and the folder
  it left stays in the picker. One folder is one project, so a folder another tile already holds
  is refused: that window goes back to its own and the tile holding it takes the focus.
- Windows are brought up on a staircase rather than all at once, because every tile is a separate
  `claude` reading and writing ONE login, and simultaneous OAuth refreshes rotate the single-use
  refresh token out from under each other. The focused tile never waits; `CODE_TILES_STAGGER_MS=0`
  turns it off. `src/main/bringup.js`.
- Idle tiles sleep. A tile you have been away from for 30 minutes closes its window, and the
  server lets its extension host go two minutes later (`--reconnection-grace-time`, stock three
  hours), taking its language servers and Claude sessions with it; terminals live in the shared
  pty host and keep running. Never while its Claude reads working (a parked background task
  counts), attention or an unseen finished, and never a window that vetoes its unload. Its ground
  shows the project and wakes it on a click, as does every other way of focusing it. One tile per
  check, the longest away first; a Preferences dial turns it off. `CT_SLEEP_AFTER_MS` shortens
  the wait on the dev instance.
- Gutter resizing: the gutter between two tiles is the handle, a double-click evens its axis and
  `⌃⌘0` evens both. Shares rather than pixels, kept per grid SHAPE, persisted.
- Maximize: one project takes a column of about seven tenths and the rest stack live beside it,
  from an item at the top of that window's own activity bar. The wide one is CHOSEN and stays
  chosen: clicking into a stacked tile moves the focus ring and leaves the column where it was, so
  the two questions - where you are, what is wide - are answered separately. `⌘\`` is the one
  command that answers both, because walking the order into a tile 30% wide is walking into a
  project you cannot work in. Its column and its stack rows are dragged, evened and remembered
  like any grid's: the rows per stack height, and the column once for every height, so closing or
  opening a stacked project never moves the wide one.
- Zoom, as one app: `⌘+`, `⌘-` and `⌘0` move every tile together and a project opened
  afterwards comes up at the same size, as does the next launch - the partition persists it by
  host. The shell is a different origin and stays where it is.
  Not the menu's zoom roles - those move whichever window holds the keyboard, and the shell
  holding it would put its gutters somewhere else than the tiles. `⌘0` is the editor's own Focus
  into Primary Side Bar, so the `zoom` seam gives that chord back in every profile's keybindings.
- Rearranging, one gesture per view and one project order behind both. In the strip a chip is
  dragged along the row and INSERTS: it lifts out as a clone under the hand and the hole it leaves
  is the placeholder it will drop into, reflowing as the others shift around it. In the grid a
  tile is dragged by its own identity BADGE and SWAPS with the one it is let go over - the wide
  column included, which changes hands when a tile is dropped on it. There the tiles are the
  feedback, since nothing outside one can draw on it: they trade places as the cursor crosses.
  That gesture starts INSIDE a window, so the seam reports the press and the release and nothing
  between, and main follows the cursor from the OS and hit-tests the rects it already placed the
  views from - no position crosses the boundary, and a zoomed tile has nothing to scale. The badge
  is the editor's menu button, so a press is HELD rather than taken: `preventDefault` on the
  pointerdown suppresses the mousedown the menu opens on, and a release that never moved gives
  that press back. `Esc` puts back the order the press began with, in either view.
- A close × on every tile, in its top right corner on a plate of the theme's red: the chips
  are single view's, so the grid had `⌃⌘W` and nothing else.
- The empty stage offers what it already knows: up to eight projects as tiles, four to a row, in
  the app's one project order. Clicking them ticks them and the button under them counts what is
  ticked, while a double-click opens that one project on the spot; nothing ticked leaves the
  button the picker, which is still the only way to a folder this app has never opened.
- The shell: strip, view control, the focused tile's glow, the empty state - and the chips, each
  wearing the same mark its window wears on its badge inside: the project's favicon, or its
  initial on its own hue, with the Claude ring around it either way.
- That mark found where a framework actually puts one - sixteen directories, from `public/` to a
  monorepo's `packages/web/public/` - and decoded in an offscreen renderer, which is what reads a
  true ICO and an SVG at all. 30 of the 83 projects on this machine now wear their own colour
  where 17 did; the rest of the gain was a zero-byte Laravel placeholder shadowing real icons.
- A project's own menu, from a right-click on its badge inside the window or on its chip in the
  strip: **Icon** - Automatic, the initial letter, or an image of your own from anywhere on disk -
  and **Color** - Automatic, or one of eight hues, each shown as a swatch of the plate it will
  paint. It is NATIVE and main's, because the choice is the app's rather than the editor's; on the
  badge it replaces the activity bar's menu, whose Hide Menu took the badge itself away, and that
  menu still opens everywhere below it. What you choose is the one thing on a project's entry that
  is a taste rather than a fact: it wins over the derivation until Automatic takes it back off the
  entry, and it stays with the FOLDER when a tile re-points to another.
- The layout control: the editor's own three title bar buttons, in the strip, flipping the side
  bar, the panel or the secondary side bar in every open project at once. Showing a part also
  hands it back its own size in every window that was open for the press - the editor's
  double-click on its sash - while a Cmd+B inside a tile, and a window opened or reloaded since,
  keep the size they remember. A part nobody has chosen for is left alone, and the buttons show
  the focused window's own answer, so a Cmd+B inside a tile moves them; every press reaches every
  window, even one asking for the state the press before it did.
- Project colour, one of the app's three preferences (`⌘,`): how much of its hue a window wears, on a dial
  for the tile you are in and a dial for the tiles you are not, three rungs each. A rung is a
  MULTIPLIER on every amount the tint spends - the veil over a part, the wash on a plate, the
  ground, the ink on it, the halo round an active tab, the chat bubble's chroma - and the three
  are a ratio rather than a spread, so a step means the same thing wherever on the dial it is
  taken. A window is handed the ONE rung that applies to it, never the preference, so which dial
  it came off stays the app's business.
  Persisted, and every open window follows the moment it moves, with no reload.
- Corners, another preference: smooth, the squircle macOS draws its windows with, or round. Every
  corner the strip, the panels and the tiles draw follows it at once - a tile through its context,
  the strip through its state - and the picker's scrim traces the window's own corner either way.
  `src/guest/corners.cjs` names the two and says what each is worth.
- Sound, the third preference, on until it is turned off: AwakeBar's buzz each time a session
  turns to waiting on you - a turn ended, or a question. Per session and on the CHANGE, so a
  permission prompt's Notification after its own PermissionRequest is one sound, a finished turn
  raising Claude Code's idle Notification a minute later is none, a turn parked on a background
  task is none until the task lands, and nothing already on disk at launch plays. Main has no audio, so the shell plays it: `src/shell/buzz.wav`, AwakeBar's
  `sound/buzz.aiff` as WAV since Chromium decodes no AIFF, at AwakeBar's default gain of 0.5. Only
  the instance that owns the hooks plays it, since one beside it would double every sound; choosing
  On plays it once, in either. The strip's speaker, between the usage meter and the layout control,
  is the same preference one click away - codicon's `unmute` and `mute` - and an open Preferences
  window follows it.
- The usage meter: a 5-hour and a 7-day bar, live from `/api/oauth/usage` behind the app's own
  PKCE login, one poll for the account with a five minute floor and a back-off on 429. The grant
  is encrypted with `safeStorage`. Each bar carries a mark at how far its window has run, read back
  from the reset, so the fill reads against time: short of the mark is room to spare, past it is
  the cap arriving before the reset. Clicking opens the panel - exact numbers, reset times,
  per-model buckets with their bars cut into hours or days, and the sign-in itself - which is a
  WINDOW of its own, because a panel drawn in the shell page would sit behind the tiles. With no
  account the same click opens the consent page as well, and the panel is already waiting for its
  code. It sizes itself to what it drew and dismisses on blur, except while a sign-in is in
  flight, since that blur is you fetching the code.
- The picker: every folder ever opened here, in the one project order, each with its favicon or
  its initial on its own hue, and the path that tells two of the same name apart. One already open
  is focused rather than opened twice; nothing marks it, because nearly every row is open and a
  badge on each was a word repeated down the column. A folder that is no longer
  there is dropped from the list rather than forgotten, so an unmounted volume brings its projects
  back with it. It is a WINDOW, for the reason the usage panel is one, and it covers the stage
  rather than a box under the +: the scrim is what makes a list of paths readable over four live
  editors, and it is the target that dismisses the thing. Nothing to pick from is not a screen
  worth showing, so an empty list is the folder dialog, which is also the list's last row. Cmd+O
  opens it from the File menu and the strip's + opens it by hand, both through the one command, so
  the empty-list rule has one place to live.
- Typing in the picker searches one list, not two: the projects that match, then folders on disk
  that no project has claimed - four levels under $HOME and beside a project you keep somewhere
  else, skipping `Library`, `node_modules` and `vendor`. A query with a `/` in it is matched
  against the PATH, so `work/api` finds a folder that no single name matches; without one it is
  a name. Spaces, `-` and `_` are not part of a match on either side, so `jp7 static` and
  `jp7static` both find `jp7-static`. A query that STARTS like a path is read as one instead, so `~/Sites/` lists what is in
  it and every `/` walks a level down; a child that is already a project keeps its icon and its ×. The field holds the focus the whole time, so the arrows move a selection rather
  than the focus, → at the end of the text steps INTO the selected folder without opening it and
  ← steps back out of it onto the folder you came from, and the home row above the folder dialog
  seeds `~` - a place to browse from. Hover picks a row only once the pointer has MOVED: a list
  rebuilt under a still one fires enter events for whatever appeared beneath it, which took the
  selection off the key that rebuilt the list.
- Links out of a tile, in one policy (`src/main/links.js`, with tests): an external link goes to
  your browser, but a popup that KEEPS its opener stays here, because the grant it is about to
  write belongs on the server's origin in this partition and a sign-in finished in Safari writes
  it where no tile can read it. The discriminator is `noopener`, which the editor puts on every
  external link. The child inherits the view's session and not its preload, so nothing of ours
  runs on a sign-in page. The top frame is held to the origin it is on for the same reason: a
  view is loaded once when it is created, so a tile that navigates away has no way back.
- Your VS Code, mirrored: every desktop profile reproduced on the server, its extensions
  installed from Open VSX into one shared directory, and each tile opened on the profile your
  desktop already associates with that folder. Where that gallery ships an extension without the
  native helper it shells out to - `ms-python.python` without `pet`, which is every venv in every
  tile invisible - the payload is copied from your own install at the matching version, since the
  file is on this machine already and the gallery has none to serve.
- What Claude is doing, per project: its own hooks write one marker per session into the app's
  data directory, main watches that directory and answers with a state per project - working, a
  question, a turn that ended you have not seen, or an open session with nothing to say. A
  session belongs to the folder it STARTED in, so a `cd` does not move it, and to the deepest
  open project that holds it. Focusing a project clears a finished turn; a question is only
  cleared by answering it. Drawn three times: the ring on each window's own badge, the dot on the
  chip in the strip, which is where you see a project you are not looking at, and a count on the
  DOCK - the two states that are about you rather than about Claude - which is the only one of
  the three that reaches you with the app behind something else. The hook names its interpreter
  absolutely, because it runs in your login shell where a version manager owns PATH; WHERE that
  is, is `pythonCandidatesFor`. macOS and Linux keep one at a fixed place and Windows ships none,
  so there it is the `py` launcher the python.org installer leaves - and with no interpreter the
  hooks are not installed at all, which is every ring dark rather than anything broken. Two
  states are read out of the transcript rather than taken from a hook, because neither has one:
  a turn you ESCed is over though nothing said so, and a turn that ended on a background task it
  launched is PARKED - "Waiting." is a Stop like any other, so the ring would go to finished and
  the sound would play while the work is still running. A park holds the state where it was and
  keeps its silence for Claude Code's idle Notification a minute later, which suppresses itself
  for a loop wakeup and not for a background task; a permission prompt still rings. The tail
  carries the id a task is given when it starts and the same id back when it lands, and a task
  that never lands is believed for one hour, so a `tail -f` cannot hold a tile silent all day.
- Twenty-four seams, verified in a live window rather than from a screenshot:
  `dark` (your desktop's theme, a dark one only as the fallback under it, auto-detect off, and
  the colour scheme of every document the window holds - web's default theme is the light one,
  and a webview that says nothing shows Chromium's white canvas through every pixel its own page
  leaves uncovered; the two first paints no document can reach are patched instead - the bundle's
  own light-first fallback, on a profile with no theme cached yet, and the webview frame's served
  HTML, which was a fifth of the tile going white for the 31 ms between that frame committing and
  its load),
  `modern` (the editor's rounded design, so a tile's parts are cards on the shell colour, held
  to the 4.135.0 rendition: tabs as pills with every close button showing, the activity bar a
  column of its own at the tile's edge, the panel edged like the editor, no side bar separators),
  `card` (the window clipped to the radius the shell's glow is already struck for, its corners
  left unpainted over a transparent view, so what is in them is the shell's ground and its glow),
  `corners` (the editor's own corners as the Corners preference has them: its radius tokens and the
  Claude panel's scaled 1.84x and every corner a squircle, said inside each webview page too, with
  the circles and pills - dots, badges, a switch, the app's own badge and ring - left round by name),
  `webview-clip` (an editor webview - the Claude panel - clipped by its part's inner edge like the
  rest of the part, where the editor clipped it to the part's outer box and it covered the border),
  `chrome` (title bar, status bar and the chat panel gone through the editor's own settings,
  no dead band; and the activity bar down to the four views a project is worked in - files, search,
  source control and Claude's sessions - the rest moved
  into the editor's own Additional Views overflow by a patch that filters the list the bar is about
  to show while leaving the count it compares that list against whole - which is the state a bar
  with too little room is already in, so the overflow is the editor's from there on; and a second
  patch at the same method's other door, where the editor pushes the ACTIVE item back into that
  list, so an overflowed view no longer takes a place in the column for as long as it is open),
  `welcome` (the welcome page saying Code Tiles rather than code-server, without Coder's ad for
  their hosted product and without the walkthrough list - the first two are the server's own
  switches, taken at the spawn, and the third is a patch that hands the page no walkthroughs so
  the editor's own empty state moves Recent into the column they had),
  `secrets` (an extension's secret surviving another tile writing one of its own - the server
  keeps every one of them in a single localStorage blob, read at load and rewritten whole, so on
  one origin with several windows the last writer wins with a stale snapshot; the write is taught
  to re-read inside a per-window queue, and a storage listener keeps the read fresh with it),
  `trust` (restricted mode off, without which an extension that refuses untrusted workspaces -
  Claude Code - is simply absent),
  `typescript` (one TypeScript server per window instead of a syntax twin beside it, and no
  @types downloads, as defaults your own settings override: every window has its own extension
  host, so each project paid for both),
  `ground` (the theme's shell colour reported back so the app's ground matches it),
  `tint` (the project's hue mixed into the parts' own surfaces and their chrome, into every
  active tab, glowing round the one in the group you are in and the terminal strip's, into every
  plate that floats above a part rather than sitting inside one - the
  palette and every quick pick, find, hover, suggest, the code-action list, menus and toasts,
  named one by one because the theme names them one by one, and surfaces only, since half of
  the theme's backgrounds are translucent highlights and a veil under one paints a line where
  the theme asked for nothing - and into the window's ground - which the activity bar wears too,
  being shell rather than a part - at a share of it on a tile nobody is in, so the ground is what
  answers "where am I"; the terminal takes the same colour from a `lighten` overlay, its
  canvas having taken its own at construction and letting no stylesheet in; and the activity
  bar's resting icons are re-derived over that ground, which a theme's own grey is 1.3:1 against -
  the same ink the side bar's title row wears, at half the chroma on a tile nobody is in;
  and a webview under a part - the Claude panel - gets the same mix again inside its own document,
  on every background the theme wrote there rather than the three, its canvas being the surface it
  actually shows, plus the one surface no mix can reach: your own turns, which the theme ships at
  `input.background` and a theme is free to make the very colour of the page, so they are PAINTED -
  the page stepped a tenth of the way toward its own text and rotated to the hue, which is a
  lighter bubble on a dark theme and a darker one on a light theme from the same number. Every
  amount above is a MULTIPLE of the rung the Project colour bullet above sets),
  `identity` (the project's name on the side bar's title row, and its mark in place of the
  hamburger's glyph at the top of the activity bar - the button underneath is still the editor's,
  so it still opens the menu. The mark is that project's favicon, or its initial on its own hue
  where there is none, which is the plate the strip's chip draws at its own size - one box either
  way, so the ring around it fits both. That ring says what Claude is doing here: it
  turns while a turn runs, pulses while it waits on you, breathes on a turn that ended you have
  not seen, and is absent otherwise. The badge is that one element's `::before` and the ring is
  its `::after`, so neither can fall out of step with the other, and the ring is a rounded
  rectangle concentric with the card - which is why the comet turns by its own angle rather than
  by a transform, a mask being something that turns with the element it masks. The badge is also
  the tile's own drag handle, which costs it no node: the listener goes on the button the badge is
  drawn on, delegated off the workbench because the menubar is rebuilt whenever the menu changes.
  A right-click on it is the project's own menu rather than the bar's, and a control-click is
  swallowed rather than held, being macOS's right-click),
  `chat-icon` (the same three states on the Claude chat tab's own icon, which is the extension's
  `panelTab.iconPath` pointed at SVGs that animate themselves - a patch to the extension's bundle,
  since a still image is all VS Code has and stepping one through frames blinks over http; its
  `init` half reports the icon the tab ended up with, which is the only way to watch that patch
  work rather than land),
  `close` (the × that closes this project, in the corner the window keeps for itself, on a plate
  of the theme's red, where the app's other marks wear the project's hue: the panel's close is in
  the same column, and this one closes the project. One button belonging to the WINDOW rather than
  an item in a part's toolbar: a tile with Claude's chat beside the code is two editor groups, and
  a close in each group's actions would be two ways to close one project, neither of them about
  the tile - with the room for it taken out of the editor's title row rather than laid over it),
  `maximize` (the app's one item in the activity bar, under the badge and above the editor's own
  list rather than in it, since the bar places and removes its items by counting that list's
  children - built from the classes the editor builds its items with, so it takes the bar's size,
  its hover pill and the accent an active view wears, and needs no slot cut for it; the restore
  half is `screen-normal`, since `panel-restore` has no icon registered in this build and paints
  nothing),
  `chat-column` (a Claude session opening in the first group rather than in a locked group of
  its own - the extension's `startClaudeGroup`, found by that name, answering with group one and
  saying it started nothing, where it ran `newGroupRight`; the lock is the extension's own
  `claudeCode.lockEditorGroups`, off, since a lone empty group still counts as one it started; an
  explicit column and an existing Claude group are both left as they were),
  `chat-panels` (a Claude tab closed as it starts no longer blanks every later Claude tab in its
  window: a report landing after the dispose handler wrote the closed panel back into
  `sessionPanels`, `persistPanelSessions` then threw `Webview is disposed` on its title inside
  every `init`, and a tab that never finishes `init` is a header over an empty body, with no input;
  the report now stops at the binding when `panelComms` no longer holds the panel),
  `chat-links` (a file link in the Claude chat opening whatever the file is: the extension sends
  every one - a markdown link, a tool row's file name, an @-mention - to `showTextDocument`, which
  rejects an image, a sound or a video with nothing hung on the rejection, so the click did nothing
  and said nothing. What the text editor refuses now goes to `vscode.open`, which lands it in the
  image, audio or video preview VS Code already has),
  `chat-calm` (the Claude panel with less to look at, said inside its own page: a tool's output
  without the plate 2.1.267 put under it, by redefining the extension's own variable on the
  element; its announcement cards hidden by test id, since a dismissal holds for one item of a
  feed; and onboarding off through the extension's own `claudeCode.hideOnboarding`, a default),
  `chat-offscreen` (a long Claude session no longer slowing every switch that resizes its tile: a
  message off screen skips style and layout, `content-visibility: auto`, since the extension
  restyles its whole page from its own animation frames on every resize),
  `chat-find` (⌘F in the Claude chat finding what is on the page: the web build's webview find runs
  the page's `window.find()`, which reported a tool block's folded tail found without showing it
  and searched from wherever the selection was. The page's `find` is now a search of its readable
  text that lights every match, fires `beforematch` so the extension unfolds the row holding the
  current one, scrolls it clear of the pinned message and writes "n of m" into the box; a patch
  reads the box's result as the host script posts it, so next and previous are no longer disabled),
  `chat-marks` (arrow, box, circle and text put on an image attached to the Claude chat, and a crop,
  from a pencil beside its preview's ×, so a screenshot can point at what the message is about:
  outlines in six highlighter colours a model names one way each, magenta first since these screens
  already carry red, picked from one button that wears the current colour, at a stroke scaled to the
  image that is sent, since a big screenshot is shrunk before the model sees it. A crop zooms the
  view to itself and is undone like a mark, and the bar wraps by group on a narrow panel. The
  edited PNG goes back through the composer's own paste handler - the only way into its state from
  outside the page - so it replaces the original at the END of the row. Only a pill still in the
  composer is offered the edit, never a sent image, and the strings it finds the page by are held
  to the installed bundle by a test, since a seam that patches nothing has no refusal to print.
  Text is typed in place on the image, Enter or a click away places it, Shift+Enter breaks a line,
  Escape drops it and ⌘Z undoes it as one mark; it wraps at the image's right edge and wears a black
  outline, so it reads on any screenshot.
  Your own VS Code has none of it: `patch-vscode` carries bundle patches only),
  `chat-text` (the text in an image selectable in its Claude preview, as in macOS Preview: drag,
  double-click for a word, ⌘C; with nothing selected, ⌘C or the menu's Copy copies the picture,
  through main, since a copy event carries only text. Apple's Vision reads the image on the Mac, in a helper main starts
  when a preview opens, sent or not, so nothing leaves the machine and an image nobody opens costs
  nothing. The first read on a Mac compiles the model, 23 to 47 s measured, and the rest take about
  a tenth of a second; the preview shows at once either way and the text arrives when it is ready.
  Text is held as lines, so a selection is exact at each end of one and approximate inside a
  proportional font, and angled text is not followed),
  `chat-retina` (a Retina screenshot pasted or dropped into the Claude chat sent at 1x, a quarter of
  the image tokens, known by the 144 dpi macOS writes into its own PNG rather than by anything
  guessed, and the full-size one a click away on an `SD` badge beside the pill's thumbnail, which
  flips to `HD` and back at one width, so nothing moves. It is on the left because the pill lays
  its × over its own right end on hover, which would cover a badge there and take its click; the
  pill grows past the page's 180px by the badge, so the name is cut where it was. The Claude Code
  CLI already caps an image at 2000px, so a full-screen capture saves about a quarter and a window
  capture about three quarters. A capture under 500 tokens at full size is left whole - the small
  crop pasted to ask about a pixel, and 3% of what halving saved over 74 real pastes - and so is a
  PNG at any other density, a JPEG, and a file from the attach button, whose input never enters
  the page. The halved copy goes back through the composer's own paste or drop handler; the
  original is stopped AT the page's document, where the page's own drag listeners still run, so
  the drop overlay still clears. A swap removes the pill and pastes the other version, so it lands
  at the END of the row. Pills are keyed by position, so the badge is derived from the thumbnail
  on every change of the row rather than kept against an element),
  `spelling` (a right-click on a misspelled word in a webview's text field, the Claude prompt
  among them, opens a native menu of corrections, Learn Spelling and Cut/Copy/Paste. The webview
  host cancels every right-click for the editor's own menu, and a cancelled one never reaches
  Chromium, the only thing that knows the word is wrong; so in a field the seam stops it short of
  the host, main draws spelling over a misspelling and otherwise says not, and the seam replays
  the right-click to the host. Over a misspelling the extension's own items are not offered, as in
  any macOS app; everywhere else the editor's menu is as it was),
  `branch` (the branch and its sync as two pills at the bottom of the side bar, mirrored from the
  status bar entries that hiding the bar leaves alive, so a click still checks out or syncs - in
  a footer the side bar is taught to give REAL room to rather than an overlay over the tree),
  `terminals` (the terminals as tabs across the panel's header, mirrored from the <select> the
  editor puts there once its own tab list is off - which is the setting that also gives the
  panel's width back; a right-click on the header still opens the editor's own view menu),
  `layout` (the three parts the strip's layout control flips, through the editor's own
  keybindings, acting on a new press rather than on every render, and a part it shows sized
  back through the editor's own sash reset),
  `focus` (a press inside a window claims focus for its project, since a view paints above the
  shell's page and the shell never sees that press - registered on every document the runtime's
  sweep reaches, because a press in the Claude panel lands two frames down in a webview),
  `zoom` (Cmd+0 given back off the editor, which binds it to Focus into Primary Side Bar and
  would otherwise swallow the key before the View menu's Actual Size ever saw it),
  `reveal` (Reveal in Finder back in the explorer's and a tab's context menus, where the desktop
  puts it - the web build registers no `revealFileInOS` at all, and would hide the desktop's item
  for a `vscode-remote` file anyway. An extension of the app's own, placed among the server's
  built-ins so every profile has it, runs `open -R` from the extension host, which is on this
  machine. File Explorer and a Linux file manager are the same handler under the title each
  host's desktop uses, and neither has been run).
- ⚠ **A URI's path is not a path on disk, and only Windows tells you so.** The profile registry
  names each mirrored directory as the path of a `vscode-remote` URI, and the workbench compares
  that against one it built itself - deleting every directory no registered profile claims, in
  every window it opens. Built by joining `home` with a `/`, that location reads `C:\...\profiles`
  off a Windows disk, compares equal to nothing, and the mirror is deleted under every tile as it
  loads: no extensions and an empty settings model, which wears the web build's LIGHT default and
  none of the seams. `uriPathFor` is the whole fix and the identity off Windows. The watcher in
  `profiles.js` is what made it survivable rather than blank, and what named it in the log.
- macOS, Windows and Linux, from one place: `src/main/platform.js` answers which host this is and
  nothing else in the tree carries a `process.platform` check. Every answer is a pure function OF a
  platform name, with this host's derived from it, because the other two cannot be run here and a
  test is the only evidence they are right. What moves: the chord family (the app sits one modifier
  above the editor's, which is Ctrl+Cmd on macOS and Ctrl+Alt where the editor owns Ctrl), the
  window's own controls (traffic lights laid over the left, or a caption overlay drawn at the
  right, with the strip reserving the end the host uses), your desktop VS Code's profile directory,
  the folders the picker's walk skips under $HOME (and, in the picker's query, the separator you
  TYPE, which is either of them where the host takes either), and the badge - a count on the Dock, a Unity
  badge, or a flashing taskbar button, Windows having no badge to set. A seam spells the editor's
  modifier `$mod` and `disk/keybindings.js` expands what main hands it, so `pick` and `zoom` give
  back `cmd+o` or `ctrl+o` without either seam knowing which host it is on.
- ⚠ **coder publishes no Windows build of code-server.** Only linux-amd64/arm64 and
  macos-amd64/arm64 exist, so `fetch-code-server` refuses on Windows and a packaged Windows app
  carries no server: it finds one you installed from npm, on PATH or at `CODE_TILES_CODE_SERVER`.
  The vendored server is a NATIVE build, so it is left out of any cross-built app as well. What
  npm writes there is a `.cmd` shim rather than a binary, which CreateProcess refuses outright -
  `spawn EINVAL`, and nothing about a shell - so both places that run the server go through
  `serverCommandFor`: cmd.exe on Windows and the file itself elsewhere. It is one function because
  the shell is not the whole of it - cmd.exe takes ONE string, which node builds by joining argv
  with spaces and quotes nothing, and every path the app passes has a space in it.
- ⚠ **`npm install -g code-server` compiles on Windows, so it wants a C++ toolchain.** Python 3 and
  MSVC, neither of which a Windows machine has by default. Two stops on the way: `argon2`, which
  ships a win32-x64 prebuild and no win32-arm64 one, so an arm64 host has nothing to take at all;
  and then code-server's own `postinstall.sh`, which installs VS Code's dependencies and reaches
  node-gyp for `@vscode/deviceid` on any architecture. An emulated x64 node clears the first and
  not the second. A failed install is worse than none: npm rolls the package back and leaves the
  shims on PATH, which is what `resolveCodeServer` then finds and hands to the spawn. Three more
  wait past the compiler itself: the VC workload's `--includeRecommended` does NOT carry the
  Spectre-mitigated libs that VS Code's modules are built against (`MSB8040`); MSBuild writes
  intermediates well past 260 characters under a version-manager node, so the tree has to be
  built through a `subst` drive; and `--ignore-scripts`, which is how you get past the
  `postinstall.sh` below, leaves every native module unbuilt while a later `npm install` reports
  success without building them - only `npm rebuild` does, and the `.node` files are the evidence,
  not the exit code.
- ⚠ **code-server's own `postinstall.sh` cannot finish on Windows.** It links its bin scripts with
  `mklink`, which is a cmd builtin no `sh` can call, and its second call passes the same name as
  source and destination through an `rm -rf "$dest"` - so on Windows it would delete
  `bin/helpers/browser.cmd` rather than link it. Install with `--ignore-scripts` and do its work
  by hand: `npm install --omit=dev` in `lib/vscode` and again in `lib/vscode/extensions`, then
  copy `bin/remote-cli/code.cmd` to `code-server.cmd`. The second link is the buggy one and the
  file it would have made is already there.
- Once built, the npm install is worth VENDORING rather than pointing at: copy the package to
  `vendor/code-server`, put the x64 `node.exe` and a two-line `code-server.cmd` in a `bin/` beside
  it, and the tree has the same shape `fetch-code-server` leaves on the other two - found ahead of
  PATH, under whatever node the shell has active, with no `CODE_TILES_CODE_SERVER` to go stale.
  The env var is the fragile half on Windows: the server can only live under the node it was built
  for, which is not the one a version manager has active, so it is never on PATH.
- Packaging: `npm run install-app` signs a `Code Tiles.app` into `/Applications`, with the pinned
  server beside the app rather than in it. A real identity, so the designated requirement anchors
  to the team instead of to a cdhash that every rebuild changes - which is what keeps the TCC
  grants across builds. The bundle shares its data directory with `npm start`, so the two hold
  the same projects and never run at once.

## Next, in order

1. **Profile upkeep.** The mirror is rewritten at start and restored by a watcher if the
   workbench deletes it. Not yet handled: a desktop profile added while the app is running, and
   an extension whose desktop version moves on.
2. **Chat titles.** The active chat's name per project, read by a seam from the editor tab it
   already lives on, reported like the ground.

## Not doing

- Measuring anything in a guest for the host to use. If a seam needs a number, it needs a CSS
  variable instead. See `docs/CONSTRAINTS.md`.
- Per-project settings through `settings.json`. One server is one settings file; a per-project
  difference is a seam or a profile.

## Ideas, measured and parked

- **One renderer for every tile.** `--renderer-process-limit=1` works as it stands: the tiles are
  one origin, so Chromium puts every workbench in one process, and two tiles measured 485 MB
  against 624 MB apart (the GPU process unchanged). Only the per-process overhead is shared; each
  workbench keeps its own DOM and heap, so it is ~110-140 MB per tile past the first. Parked
  because every tile would then type on one main thread, one crash would take them all, and a
  sleeping tile would hand back less, since a shared process keeps what its closed document
  freed. Worth trying as an opt-in dial, judged by typing latency with four or five tiles busy.

## When the server is bumped

The pinned version is in `scripts/fetch-code-server.sh`. After a bump, in this order:

1. Run the app and read the seams back out of a window (`CT_PROBE=1` and `scripts/dev-probe.js`).
   Every seam that reports is checked by that pass; a seam that reports nothing needs a line
   added there rather than a look.
2. `chrome` is the seam most likely to break: it depends on the workbench deciding that nothing
   needs a title bar. If a new feature claims that row, the setting for it goes in the seam.
3. `npm test` is the gate on the server patches, each matched by SHAPE because every name in
   that bundle is minified: `branch` teaches `Part.create` to adopt the footer it draws, `welcome`
   hands the welcome page an empty walkthrough list, `dark` fixes the light-first fallback and the
   webview frame, and `secrets` makes an extension secret
   write merge instead of overwrite. A shape that no longer matches is re-derived from the code
   around it - `setFooterArea`, `buildGettingStartedWalkthroughsList` - never guessed at. Every
   patch must also ERASE the shape it matched, which the same test checks: a replacement that
   re-emits its own anchor leaves `find` matching forever, so nothing but the marker can tell a
   patched bundle from an unpatched one. The fetch script re-extracts the tree, so the next start
   patches the new bundle and nothing has to remember that it happened.
4. Try deleting a workaround. Each one names the version it was written against; a bump is the
   only moment anyone will ever check.

## Claude Events, and why the two signals need one window

View > Claude Events opens a log of what the app knows about Claude, from BOTH of the places it
knows it: `hook` is the conclusion main draws from Claude Code's own hooks, which is what a badge
ring paints, and `icon` is the file name a window reports its chat tab is wearing. They come from
different processes and neither can see the other - the hooks land on disk for main, the tab icon
is decided inside the extension host - so the only thing that can hold them to each other is a
reader looking at both.

**A standing disagreement is the whole point, and it runs both ways.** A spinner that never
started leaves no other trace - the patch lands, the states have not drifted, and the tab is
simply still - and a screenshot cannot say so either, three of the four icons being still images
and the fourth differing only by turning. The mirror case is just as real: the tab turned through
ninety seconds an empty transcript, because the extension calls a booting session `running`. So
the flag is `working` against a tab that is not turning OR a turning tab against anything else.

**A session in a terminal has no chat tab, and no opinion.** It is the one row that never flags,
which is why the rule asks whether the icon HAS a view before comparing it: `no chat tab` beside
`working` is a perfectly ordinary `claude` at a prompt.

A repeat is dropped rather than logged, so the window is quiet while Claude is. The seam reporting
the icon coalesces on a timer rather than a frame, because a tile in single-project mode is hidden
and only `requestAnimationFrame` stops outright there.

## When the Claude Code extension updates

It updates itself, into a fresh versioned directory, so every patch on it - `chat-icon`,
`chat-column`, `chat-links` and `chat-panels` - is gone and the next start applies them again to a bundle nobody
has read. They share the file, so they are spent in ONE pass over one pristine source: patched a
seam at a time from the backup, each would start over and only the last edit would survive. A seam
whose shape has moved is skipped by name and the others still land.

**Every start updates every extension** (`updateAll` in `src/main/extensions.js`), before the server
is spawned, so the first window loads the new one: a second when all are current, capped at 30, and
nothing when offline. A pinned extension is left where it is.

**While the app runs, the server's own update can trail Open VSX by most of a day.**
`src/main/claude-update.js` asks Open VSX hourly and puts an Update
button left of the usage meter while a newer version is out; the server's own update withdraws it.
A click installs, never reloads: an open window runs what it loaded with, and a reload would end a
Claude turn in it. It says nothing of windows still on an older version than the one installed.

That install names a version, which the server pins, so `update` clears the pin: a pinned extension
never updates again. It also points every mirrored profile at the new folder, since the mirror is
otherwise written only at start.

Nothing has to be done by hand. The app patches at start and again on every write to the server's
`extensions.json` (`src/main/patches.js`), which the server makes only once a new version's folder
is in place - it extracts into a hidden `.<uuid>` folder and renames that. A shape that moved is an
`[extension]` line naming what it could not match and what it degrades to, and a warning mark in
the strip for as long as the copy the server loads lacks the patch: a refusal nobody reads is a
silent one. The mark is read off that bundle rather than off a patcher's report, so it is right
whoever patched last. Each is required to hit exactly ONCE, so a bundle that grew a second copy is
refused rather than guessed at. The pristine bundle sits beside it as `extension.js.ct-orig`; delete both that and the
patched file to make the app's own installer fetch a clean one.

**Anchor on names the minifier cannot touch.** 2.1.261 replaced the if/else chain that picked a
resting icon with a lookup table, and `chat-icon` broke - because it was anchored on the chain
rather than on what the chain fed. It now anchors on the one assignment to `this.panelTab.iconPath`
and takes the resting name as an EXPRESSION, so a variable and a table lookup both match; the
grammar accepts accessor chains only, never a call, which is what makes reading it twice safe.
Property paths on `this`, VS Code API names and string literals survive minification. Control flow
does not. Both spellings are kept in `test/extension.test.js` so the anchor is held to a family
rather than to whichever one shipped last.

**An anchor that scans to a name must require the syntax it expects there.** The state shape spans
lazily to `this.onSessionStateChanged` and injects the call in front of it, so a guard or a hoist
naming the same property earlier in the body would take the call's place - `if(!spin(),handler)
return` is the guard inverted, valid JavaScript, and invisible to both the exactly-once check and
`node --check`. A one-token lookahead for the call parens is the whole fix.

**A string a patch reads drifts without moving any shape.** `chat-icon` matches session states by
value and translates the extension's resting icons by filename; rename either and the patch still
lands, still parses, and quietly stops animating. There is no refusal to make - the tab rests
where it should spin, which is worse than stock but not broken - so a patch that landed returns
`notes`, printed as the same `[extension]` line a refusal is. What notices the drift in the first
place is a test that runs the anchors against the bundle THIS MACHINE has, rather than only
against the fixtures, and skips where there is none.

**Your own VS Code needs the same patches, and has no boot hook to apply them.** `npm run
patch-vscode` spends the seams on `~/.vscode/extensions` instead of the app's copy - the same
patchers, so there is one bundle shape to keep alive rather than two - and the
`io.jp7.claude-vscode-patch` LaunchAgent runs it on every write to an `extensions.json`, which VS
Code rewrites on each install and update and the patchers never touch. Point it at
`~/.vscode/extensions` alone: the app keeps its own directory, and a second writer there spends the
SOURCE tree's seams on the installed build's folder, so whenever the two differ each undoes the
other.
