# Architecture decisions

## Separate Matter controller

The TypeScript backend uses `@matter-server/ws-client` through
`src/matter-service.ts`; a separate `matterjs-server` process owns the Matter
controller, fabric and device communication. The backend owns application
logic and the HTTP API, not the Matter fabric. Existing Matter storage must be
preserved independently of the backend's SQLite database.

## Matter over Wi-Fi first

The first device is a Matter-over-Wi-Fi lamp commissioned using the Raspberry
Pi's Bluetooth. Thread is deferred until suitable radio hardware and a Thread
Border Router are available. Endpoint 1 was observed for one lamp and is
currently hard-coded; it is not a general endpoint-discovery solution.

## TypeScript and repository layout

The backend uses TypeScript, Node.js and the official Matter WebSocket client.
It currently lives under `src/`; no frontend has been added. Flutter was
discussed as an option, but the frontend framework has not been decided.

## HTTP rather than the development pairing CLI

The old interactive pairing command has been removed. The API accepts a
pairing code, while `MatterService` reads Wi-Fi credentials from environment
configuration. The API currently has no authentication and is intended only
for a trusted home network.

## Application-owned metadata and logical groups

SQLite is intended to hold backend device IDs, display names and flexible
many-to-many group memberships. A backend device corresponds to a Matter
node and endpoint; it is not necessarily identical to an entire Matter node.
Live state and reachability still need a separate design and are not currently
persisted or exposed.

Logical groups are the intended application model. Native Matter groups
remain a possible implementation optimization, not the source of truth:
test group behavior with two devices before deciding how to dispatch group
commands. The database schema exists, but device and group management are not
implemented yet.
