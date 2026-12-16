# Project status and plan

Keep changes small and reviewable. The items below distinguish working code
from plans; checked items do not imply that every hardware scenario was tested.

## Current backend

- [x] TypeScript backend with Fastify, logging and environment configuration.
- [x] Separate Matter server and WebSocket client; one Nanoleaf Wi-Fi lamp
  was commissioned previously. Endpoint `1` was observed for that lamp only.
- [x] Pair via `POST /api/device/pair`; commands via a central catalog.
- [x] `GET /api/devices` returns the client's current Matter node IDs.
- [x] SQLite service opens the database and initializes schema version 1.
- [ ] Hardware-test brightness/color conversions; see
  [Matter conversion](API.md#matter-conversion).
- [ ] Track the ignored initial SQL file so a fresh checkout can start.
- [ ] Save paired devices and expose names, state, reachability and capabilities.

The API has no database repositories yet: pairing and listing devices do not
write to or read from SQLite. The global command catalog is not device-specific.
No frontend exists in this repository.

## SQLite schema and integration

`src/db/database.ts` opens `src/db/smarthome.db` and enables foreign keys for
each connection. For `PRAGMA user_version = 0`, it runs
`src/data/initial_db_setup.sql` in a transaction and sets version 1; version 1
is accepted, other versions fail. The setup uses `IF NOT EXISTS`, which does
not update existing tables. Future changes require versioned migrations.

```text
devices                             groups
  id (PK)                             id (PK)
  matter_node_id (TEXT)               name (unique, NOCASE)
  endpoint_id                         created_at, updated_at
  display_name
  created_at, updated_at
          \                         /
           \--- group_devices -----/
                 group_id (PK, FK)
                 device_id (PK, FK)
                 added_at
```

`devices` has a unique `(matter_node_id, endpoint_id)` pair. Endpoint IDs are
0–65535 and names must be nonblank. `group_devices` permits a device in
multiple groups, prevents duplicate memberships and removes memberships when
the corresponding group or device is deleted. Group names use SQLite
`NOCASE`, whose built-in case folding is ASCII-only. Timestamps default to
`CURRENT_TIMESTAMP`; `updated_at` is not automatically updated on edits.

At the last local inspection, the configured database had `user_version = 1`
and all three tables. The SQL file is currently ignored by `.gitignore`, and
the database itself must remain untracked. See [README](../README.md#sqlite-and-source-control-caveat).

Suggested incremental next steps, subject to design decisions:

1. Make the SQL setup available in fresh checkouts and establish a migration
   approach before changing the schema.
2. Verify brightness and color commands on a real device.
3. Add separate device/group repositories; decide how pairing, endpoint
   discovery, reconciliation and naming produce backend device records.
4. Design API responses combining persisted metadata with live Matter state,
   reachability and capabilities; define missing/offline behavior explicitly.
5. Add group management and frontend updates after defining their contracts.

SQLite stores metadata, not necessarily live lamp state. A backend device ID
is distinct from a Matter node ID; endpoint discovery is needed to address
devices correctly rather than always sending to endpoint 1.

## Groups, frontend and operations

- [ ] Manage user-defined logical groups, with multiple memberships per device.
  Native Matter groups may later be an optimization; test them with two lamps
  before deciding how group commands are dispatched.
- [ ] Decide frontend framework and API contract. Flutter was discussed but
  not selected or implemented. A hue/saturation wheel with separate brightness
  is a possible UI, not an implemented backend guarantee.
- [ ] Add a frontend event/update mechanism if needed; no WebSocket event API
  currently exists.
- [ ] Document Matter storage backup/restore and configure supervised startup
  (systemd or another chosen deployment method). Do not delete fabric data.
- [ ] Consider Thread only after suitable 802.15.4 hardware and a Thread
  Border Router are available.
