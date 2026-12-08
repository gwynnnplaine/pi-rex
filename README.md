# pi-rex

[![npm](https://img.shields.io/npm/v/@gwynnnplaine/pi-rex?style=flat-square&color=111111&logo=npm)](https://www.npmjs.com/package/@gwynnnplaine/pi-rex)

**Control your Rexies with Pi.** Pi opens panes, starts agents in them, waits for their answers, and closes them when done.

![Pi opens a dev server below and a reviewer agent on the right, waits for each, then closes both](docs/demo.gif)

A [Pi](https://pi.dev) tool for [Rex](https://www.superlogical.com/rex), the terminal Pi runs in. Pi can open tabs and panes the user can see, run another agent in one and wait for its turn, wait for a command to exit or print something, and read, type into, rename, focus or close any pane in the session.

It fills the role of [`pi-herdr`](https://github.com/ogulcancelik/pi-extensions/tree/main/packages/pi-herdr) by [Can Celik](https://github.com/ogulcancelik), creator of [Herdr](https://github.com/herdrdev/herdr), for Herdr users moving to Rex.

Built on [Effect](https://effect.website): every action is parsed into a typed request, every failure is a typed error with a message that says what to do next, and waits are bounded polls that Pi's abort interrupts.

## Install

```bash
pi install npm:@gwynnnplaine/pi-rex
```

Or follow `main` with `pi install git:github.com/gwynnnplaine/pi-rex`.

Pi must run inside a Rex terminal (`REX_BLOCK` is set), with `rex` on `PATH` or in `REX_BIN_DIR`.

## The `rex` tool

One tool, one `action` per call.

| Action | What it does |
|---|---|
| `open` | Start a shell or a `command` in a new `tab`, a pane `right` or `below` Pi, or a `float`ing pane. Background by default; `focus: true` shows it. |
| `read` | The last `lines` of a pane's screen (default 200). |
| `send` | Type `text` and press `keys` (`enter`, `ctrl+c`, `escape`, …). With `wait: true`, return once the agent in the pane has started and finished the turn, with its screen. |
| `wait` | Block until the program exits (default), it listens on a TCP `port` (a number or `"any"`, read from Rex rather than the screen, so the way to wait for a dev server), its screen matches `pattern` (`regex: true` for a regular expression), or the agent reaches one of `states`. `timeout` in seconds, default 600, max 14400. |
| `status` | The agent's reported state and message, the foreground program, the exit code. |
| `list` | Every pane in the session, with its agent state. |
| `rename`, `focus`, `close` | As named. |

A `block` target is a label, a full block id, or an id ending (as `rex` itself accepts). `send`, `rename` and `close` reach every pane but Pi's own.

### Agent state

Agent waits read the state a program reports to Rex with OSC 7501: `idle`, `working`, `done`, `blocked` or `error`. Pi reports it on its own. Other agents work with `wait` on exit or output, and with `send` without `wait`, until they report a state.

`send` with `wait` fails with a stall, not success, when no new state is reported within 10 seconds of the input: the text was typed, but may not have started a turn.

A pane opened from a Pi with `PI_CODING_AGENT_DIR` set gets the same value, so an agent started there uses the same Pi config.

### Driving another agent

```jsonc
{ "action": "open", "placement": "right", "label": "reviewer",
  "command": "pi --model anthropic/claude-sonnet-5-5 'Read and carry out /tmp/brief.md'" }
{ "action": "wait", "block": "reviewer", "states": ["done", "blocked", "error"] }
{ "action": "send", "block": "reviewer", "text": "Now fix the first finding.", "keys": ["enter"], "wait": true }
{ "action": "close", "block": "reviewer" }
```

## Compatibility

The tool reads JSON from `rex run --json`, `rex block ls --json`, `rex api call session.view`, and the `program_status`, `process` and `ports` block methods. A Rex release that changes them shows as an "output did not decode" error naming the call.

## Develop

```bash
pnpm install
pnpm check   # typecheck, lint, tests
pi --no-extensions -e .   # try it
```

## Release

Bump `version` in `package.json`, add a `## [x.y.z] - date` section to `CHANGELOG.md`, commit, then `git tag -m "pi-rex x.y.z" vx.y.z && git push origin vx.y.z`. CI then checks the tag matches `package.json`, runs `pnpm check`, publishes to npm with provenance and creates the GitHub release with that changelog section as notes. npm scans each new version before it goes public, which can take several minutes.
