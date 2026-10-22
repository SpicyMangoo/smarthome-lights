# Plan

Feature 1: pair a lamp, store it, switch it on and off.
Each step is one small commit that can be reviewed on its own.

- [x] 1. Project skeleton: `python -m smarthome` prints one line
- [ ] 2. Logging as one small module
- [ ] 3. Install and start matterjs-server on the Pi (no own code)
- [ ] 4. `matter.py`: connect to the server and read server info
- [ ] 5. SQLite: table `devices` (node id, name)
- [ ] 6. Command `pair`: read pairing code, store node id
- [ ] 7. Commands `on` / `off` for a stored node id

Later: HTTP API, web client, groups, Thread.
