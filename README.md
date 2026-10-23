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

Check the TypeScript code with:

```bash
npm run typecheck
```

Node.js 22.13 or newer is required by the current matterjs-server release.

## Docs

- [`docs/PLAN.md`](docs/PLAN.md): steps and status
- [`docs/DECISIONS.md`](docs/DECISIONS.md): decisions and reasons
