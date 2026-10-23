# Plan

Feature 1: pair a lamp, store it, switch it on and off.
Each step is one small commit that can be reviewed on its own.

- [ ] 1. TypeScript project skeleton: `npm run start` prints one log line
- [ ] 2. Logging as one small module writing to stderr
- [ ] 3. Install and start matterjs-server on the Pi (no own code)
- [ ] 4. `matter-service.ts`: connect to the server and read server info
- [ ] 5. SQLite: table `devices` (node id, name)
- [ ] 6. Command `pair`: read pairing code, store node id
- [ ] 7. Commands `on` / `off` for a stored node id

Later: HTTP API, web client, groups, Thread.

The TypeScript source for steps 1 and 2 exists, but it is not verified on this
machine yet because Node.js and npm are not installed.
