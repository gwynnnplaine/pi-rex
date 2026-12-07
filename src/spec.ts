import { arr, bool, int, lit, obj, oneOf, opt, type Static, str, union } from "@earendil-works/pi-schema"
import { defineSpec } from "./effect/manifest.ts"

/** The most screen lines one `read` returns. */
export const MAX_LINES = 2000

/** The longest one `wait` (or `send` with `wait`) blocks: 4 h, the longest agent run worth waiting on. */
export const MAX_WAIT_SECONDS = 14_400

/** The states a program reports to Rex (OSC 7501). Pi reports all of them. */
export const AGENT_STATES = ["idle", "working", "done", "blocked", "error"] as const

/**
 * One flat object, not a union of per-action objects: a tool's input schema
 * must be a JSON object at the top level. core.ts parses it into a `Request`.
 */
export const REX_PARAMS = obj({
  action: oneOf(["open", "read", "send", "wait", "status", "list", "rename", "focus", "close"], {
    description:
      "open: start a terminal (a shell, a command, or an agent such as `pi --model …`) in a new Rex tab, a pane beside this one, or a floating pane. read: print its screen. send: type text and/or press keys; with wait, also wait for an agent to finish the turn. wait: block until the program exits, listens on a TCP port (the way to wait for a server), output matches pattern, or an agent reaches one of states. status: an agent's reported state and the foreground process. list: every pane in this session with its state. rename: relabel a terminal. focus: show a pane to the user. close: close it."
  }),
  command: opt(str({
    minLength: 1,
    description: "open: the shell command to run; the terminal stays open after it exits. Omit for an interactive shell."
  })),
  cwd: opt(str({ minLength: 1, description: "open: working directory. Defaults to this session's." })),
  label: opt(str({
    minLength: 1,
    maxLength: 60,
    description:
      "open, rename: the tab or pane name, unique among the terminals you opened; later calls can pass it as `block`."
  })),
  placement: opt(oneOf(["tab", "right", "below", "float"], {
    description:
      "open: a new tab (default), a pane split to the right of or below this one, or a floating pane over this tab (like the user's ctrl+- scratch terminal) for a short-lived look the user should not lose their layout to."
  })),
  focus: opt(bool({ description: "open: switch the user's view to the new terminal. Default false." })),
  block: opt(str({
    minLength: 1,
    description:
      "read, send, wait, status, rename, focus, close: a pane in this session by label, block id, or id ending (as `list` shows them). send, rename and close reach every pane but this Pi's own."
  })),
  text: opt(str({ minLength: 1, description: "send: text typed as-is; add keys: [\"enter\"] to submit it." })),
  keys: opt(arr(str({ minLength: 1 }), {
    minItems: 1,
    maxItems: 32,
    description: "send: keys pressed after the text, in Rex key syntax: enter, ctrl+c, escape, up, shift+tab."
  })),
  lines: opt(int({
    minimum: 1,
    maximum: MAX_LINES,
    description: "read: how many of the last screen lines to return. Default 200."
  })),
  pattern: opt(str({
    minLength: 1,
    description:
      "wait: text to wait for on the screen (existing output counts), for programs that never listen on a port, such as a watcher, a test run or a server in Docker. Leave out pattern, port and states to wait for the program to exit."
  })),
  port: opt(union([int({ minimum: 1, maximum: 65_535 }), lit("any")], {
    description:
      "wait: a TCP port, or \"any\", that a program in the pane must listen on; read from Rex, not the screen, so prefer it to pattern for a dev server. Listening means bound, not always done compiling. Ends early if the program exits first. Returns every port the pane listens on."
  })),
  regex: opt(bool({ description: "wait: read pattern as a JavaScript regular expression (a leading (?i) is read as the i flag). Default false." })),
  states: opt(arr(oneOf(AGENT_STATES), {
    minItems: 1,
    description:
      "wait, send with wait: the agent states that end the wait. Default for send: idle, done, blocked, error (the turn settled)."
  })),
  wait: opt(bool({
    description:
      "send: after the input, wait until the agent starts and then settles on one of states; returns its state and screen. Default false."
  })),
  timeout: opt(int({
    minimum: 1,
    maximum: MAX_WAIT_SECONDS,
    description: "wait, send with wait: seconds to wait before giving up; nothing is stopped then. Default 600."
  }))
})

export type RexParams = Static<typeof REX_PARAMS>

export const spec = defineSpec({
  name: "rex",
  events: {},
  commands: {},
  tools: {
    rex: {
      label: "Rex",
      description:
        "Run work the user should see in Rex, the terminal Pi runs in: open a terminal in a new tab, a pane beside this one, or a floating pane, read its screen, type into it, wait on it, rename, focus and close it. Use it for long-running or interactive programs (dev servers, watchers, REPLs) and for other agents: open `pi --model …` in a pane, send the task with wait: true, and read the settled reply; never poll with sleep loops in bash. Use bash for commands whose output you only need once.",
      promptSnippet:
        "Open, read, type into, wait on, rename, focus and close Rex tabs and panes; start and drive other agents (pi) in them.",
      promptGuidelines: [
        "Use rex wait with port to wait for a server to start, not pattern; use pattern only for programs that never listen on a port.",
        "Use rex wait or rex send with wait: true instead of sleep loops in bash."
      ],
      // Calls depend on each other (open, then wait on what it opened); in parallel, the wait would miss the pane.
      executionMode: "sequential",
      parameters: REX_PARAMS
    }
  }
})
