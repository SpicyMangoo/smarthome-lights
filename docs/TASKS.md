# Task board

Living status board for this repository. Updated whenever work meaningfully
changes. For architecture and longer rationale, see [plan](PLAN.md) and
[decisions](DECISIONS.md); this file tracks concrete, actionable items.

## Next up

- [ ] Commit the current uncommitted work (see `git status`): `.gitignore`,
  docs, `package.json`, `src/api.ts`, `src/commands.ts`, `src/main.ts`,
  `src/matter-service.ts`, plus untracked `src/db/` and `tests/`.
- [ ] Fix `.gitignore` so `src/data/initial_db_setup.sql` is tracked despite
  the blanket `data/` ignore rule (see
  [README caveat](../README.md#sqlite-and-source-control-caveat)).
- [ ] Verify brightness/color conversions against the real Nanoleaf lamp.

## Backlog

- [ ] Device/group SQLite repositories (CRUD).
- [ ] Persist paired devices: link Matter node id + endpoint + display name.
- [ ] Endpoint discovery, replacing the hard-coded endpoint `1`.
- [ ] API responses combining persisted metadata with live Matter state,
  reachability and capabilities; define missing/offline behavior.
- [ ] Group management API and command dispatch; test with two lamps first.
- [ ] Decide frontend framework and API contract.
- [ ] Frontend event/update mechanism (e.g. WebSocket push).
- [ ] API authentication and a CORS policy.
- [ ] Document Matter storage backup/restore; configure systemd startup.
- [ ] SQLite migration strategy for future schema changes.
- [ ] Thread support (after suitable hardware and a Border Router exist).

## Done

- [x] Fastify backend with logging and environment configuration.
- [x] `MatterService` over the WebSocket client; one Nanoleaf lamp commissioned.
- [x] Pairing via `POST /api/device/pair`.
- [x] `GET /api/devices` returns current Matter node IDs.
- [x] Command catalog (on/off/level/color) with validation and unit tests.
- [x] SQLite schema v1 (`devices`, `groups`, `group_devices`).

## Workflow

- This board is kept up to date by the AI assistant as part of each task.
- No commit is made without explicit confirmation from the developer; the
  assistant proposes a commit message and waits for approval first.
