# Smart Home

Local smart-home backend for a Raspberry Pi 5. The first target is Matter
lighting over Wi-Fi. The backend is a TypeScript/Node.js process; a separate
`matterjs-server` process owns the Matter controller and fabric:

```text
Frontend (not implemented)
    -> Fastify REST API -> MatterService -> WebSocket -> matterjs-server
    -> future device/group storage        -> SQLite      -> Matter devices
```

The backend opens SQLite, but does not yet save or serve device or group
metadata. See [API](docs/API.md), [plan](docs/PLAN.md) and
[decisions](docs/DECISIONS.md) for the current contract and outstanding work.

## Development setup

- Node.js `>=22.13.0`, as declared in `package.json`. The built-in
  `node:sqlite` used by the backend is experimental in Node 22.13; Node 26
  was used during development.
- A separately running, configured `matterjs-server`, accessible over
  WebSocket. The installed server and client were observed at version 1.5.2.
- npm dependencies and the initial SQLite SQL file described below.

Run commands from the repository root:

```bash
npm install
npm run start
```

There is currently no `.env.example` in the repository. Supply environment
variables directly or create a private `.env` in the working directory:

```dotenv
SMARTHOME_MATTER_SERVER_URL=ws://127.0.0.1:5580/ws
API_ADDRESS=127.0.0.1
API_PORT=8080
SMARTHOME_WIFI_SSID=<your-wifi-ssid>
SMARTHOME_WIFI_PASSWORD=<your-wifi-password>
```

The URL and address above are examples. Set `API_ADDRESS` deliberately if
other devices on the home network need access. The Matter URL and API settings
are required for startup; Wi-Fi settings are read when pairing. Keep `.env`,
pairing codes, Wi-Fi credentials and sensitive Matter logs private.

With the example API address and port:

```bash
curl http://127.0.0.1:8080/api/health
npm run typecheck
node --import tsx --test tests/commands.test.ts
```

`npm run start` requires the Matter server to be reachable at startup.
Pairing is now performed through HTTP, not `npm run pair`; see the
[API reference](docs/API.md). The API currently has no authentication or
configured CORS policy. Use it only on a trusted network; never expose it
to the internet via port forwarding. A browser frontend on another origin
will need a deliberate CORS or same-origin proxy setup.

## SQLite and source-control caveat

The database path is `src/db/smarthome.db`; the initial schema is read from
`src/data/initial_db_setup.sql` when creating a version-0 database. **The
current `.gitignore` ignores `data/` directories, including that SQL file.**
Consequently, a fresh checkout does not contain the SQL setup and cannot
initialize a new database until the schema file is included in version
control. Adjust the ignore rules and include the existing SQL file before
relying on a fresh checkout; do not commit the database or credentials.
At the last inspection, `src/db/database.ts` was also untracked, and the
backend changes were uncommitted. Check `git status` and include the intended
source changes before expecting another checkout to match this one.

An existing local database was observed at schema version 1 with the three
tables described in [the plan](docs/PLAN.md). Its contents are local runtime
data, not a substitute for tracking the schema. `IF NOT EXISTS` does not
migrate existing tables: future schema changes need explicit migrations.

Matter fabric and pairing data are separate, in the Matter server's
persistent storage (the existing setup uses its `data/` directory). Do not
delete or replace that directory when working on this backend. No automated
backup/restore or systemd setup is documented yet.
