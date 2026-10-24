# API overview

The backend exposes HTTP on the configured `API_ADDRESS` and `API_PORT`.
Examples below use `http://127.0.0.1:8080`. The API currently has no
authentication and is intended for the trusted home network only.

## Supported commands

Get the currently allowed application command IDs with `GET /api/commands`:

```json
[
  {"id":"turn_on","description":"Turn on the light"},
  {"id":"turn_off","description":"Turn off the light"}
]
```

These IDs are exact and case-sensitive. Internally, the backend maps them to
the Matter On/Off cluster (`0x0006`) and Matter command names `"on"` and
`"off"`.

### Turn on

```http
POST /api/devices/12/commands
Content-Type: application/json
```

```json
{
  "command": "turn_on"
}
```

### Turn off

```http
POST /api/devices/12/commands
Content-Type: application/json
```

```json
{
  "command": "turn_off"
}
```

Equivalent `curl` command:

```bash
curl -i -X POST http://127.0.0.1:8080/api/devices/12/commands \
  -H 'content-type: application/json' \
  -d '{"command":"turn_on"}'
```

The route responds with `204 No Content` when the Matter command succeeds.
Unknown commands and invalid request shapes receive `400`. Matter command
failures currently use Fastify's default error response; a consistent error
format is not implemented yet.

## Other current endpoint

### `GET /api/health`

Returns:

```json
{"status":"ok"}
```

### `GET /api/commands`

Returns the global command catalog shown above. It lists what the backend
currently knows how to dispatch, not necessarily what every individual device
supports.

There is not yet an endpoint to list devices or inspect their capabilities.
Pairing is currently performed with `npm run pair`, not through HTTP.

## Request fields

For `POST /api/devices/:nodeId/commands`:

| Field | Location | Meaning |
|---|---|---|
| `nodeId` | URL | Matter node ID, currently the device identifier |
| `endpointId` | JSON body | Matter endpoint inside the node |
| `clusterId` | JSON body | Matter cluster ID as a decimal integer |
| `command` | JSON body | Exact, case-sensitive application command ID |

Matter endpoint and cluster details are internal to the backend. For now,
`MatterService` uses endpoint `1`, confirmed for the commissioned Nanoleaf
bulb. Per-device endpoint discovery is not implemented yet.

## Planned device capability discovery

- `GET /api/devices/:nodeId/commands` — commands supported by that specific
  device, based on its discovered capabilities.

The per-device endpoint depends on device discovery and persisted device
metadata/capabilities. Brightness and color commands will be added to the
central catalog after those capabilities are discovered.
