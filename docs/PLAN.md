# Plan

Each step should have one clear purpose and be reviewable on its own.

## Matter backend foundation

- [x] 1. TypeScript project skeleton: `npm run start` prints one log line
- [x] 2. Logging as one small module
- [x] 3. Install and manually test `matterjs-server` on the Pi
- [x] 4. Add the official Matter WebSocket client to this project
- [x] 5. `matter-service.ts`: connect to the server and read server info
- [x] 6. Pair one lamp and print the resulting Matter node
- [ ] 7. Store paired device metadata in SQLite
- [x] 8. Dispatch `turn_on` / `turn_off` through a central command catalog

## Native Matter groups

- [ ] Test native Matter group creation and commands with two lamps
- [ ] Decide whether app groups use native Matter groups, backend fan-out, or both
- [ ] Implement group management only after that decision

## Operations

- [x] Run `matterjs-server` manually with a persistent `data/` directory
- [ ] Add a documented systemd service for automatic startup
- [ ] Evaluate Docker deployment after the direct host setup is stable
- [ ] Document backup and restore of Matter storage

## Later

- [x] Start Fastify with `GET /api/health`
- [x] Document current REST API and exact tested Matter command strings
- [x] Replace raw Matter fields with a typed command catalog and dispatcher
- [x] Add `GET /api/commands` from the central command catalog
- [ ] Add device discovery and persist device metadata/capabilities
- [ ] Add `GET /api/devices` snapshot
- [ ] Add `GET /api/devices/:nodeId/commands` using discovered device capabilities
- [ ] WebSocket events for frontend clients
- [ ] Web client
- [ ] Thread support with a Thread Border Router
