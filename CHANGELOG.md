# Changelog

## [0.2.2] - 2026-12-08

- Published to npm as `@gwynnnplaine/pi-rex`: install with `pi install npm:@gwynnnplaine/pi-rex`. A pushed `v*` tag publishes it from GitHub Actions with npm trusted publishing and provenance, then creates the GitHub release.
- CI runs on Node 26, with every action pinned to a commit SHA and kept current by Dependabot.

## [0.2.1] - 2026-12-07

- Release workflow: a pushed `v*` tag that matches `package.json` runs the checks and publishes a GitHub release with this file's section as notes.
- `CHANGELOG.md` gains the 0.2.0 notes, which the 0.2.0 tag shipped without.

## [0.2.0] - 2026-12-07

- `wait` takes `port` (a number or `"any"`): it ends once a program in the pane listens on that TCP port, read from Rex's `ports` call instead of guessing at screen text. It ends early with the exit code if the program exits first, and a timeout says when Rex could not see every process.
- `rex` calls run one at a time (`executionMode: "sequential"`): a `wait` sent in the same message as the `open` it waits on no longer misses the new pane.
- Replies are capped at Pi's 50 KB output limit, keeping the end of the screen, and say how much was left out.
- `promptGuidelines`: two rules steer agents to `wait` with `port` for servers and away from sleep loops.
- `open` passes `PI_CODING_AGENT_DIR` on to the new terminal, so an agent opened there uses the same Pi config.
- `wait` reads a leading `(?i)` group in a regex as the `i` flag instead of rejecting it.
- An aborted call returns "Aborted." instead of an InterruptError; an expected failure shows its message without a stack trace.
- README demo GIF and headline.

## [0.1.0] - 2026-12-07

- First release: `open`, `read`, `send` (with `wait`), `wait`, `status`, `list`, `rename`, `focus` and `close` over the Rex CLI.
