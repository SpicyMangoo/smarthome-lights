# Smart Home

Local smart-home controller for a Raspberry Pi 5. Lamps are controlled through
a Matter controller server running on the same Pi.

The backend is written in TypeScript and runs on Node.js. Node.js is not part
of the repository; it is a runtime prerequisite on the development machine
and the Raspberry Pi.

## Run (development)

```bash
npm install
npm run start
```

The backend connects to matterjs-server and exposes its health endpoint on
port `8080`:

```bash
curl http://localhost:8080/api/health
```

It listens on the local network interfaces. Do not forward this port from the
router to the internet.

Check the TypeScript code with:

```bash
npm run typecheck
```

Node.js 22.13 or newer is required by the current matterjs-server release.

Copy `.env.example` to `.env` and set the Matter server URL and local Wi-Fi
credentials. To pair a Wi-Fi Matter device, keep matterjs-server running and
run:

```bash
npm run pair
```

To send a supported command, first check `GET /api/commands`. For example,
to turn on the paired light:

```bash
curl -X POST http://localhost:8080/api/devices/12/commands \
  -H 'content-type: application/json' \
  -d '{"command":"turn_on"}'
```

## Docs

- [`docs/API.md`](docs/API.md): current REST API and planned command contract
- [`docs/PLAN.md`](docs/PLAN.md): steps and status
- [`docs/DECISIONS.md`](docs/DECISIONS.md): decisions and reasons
