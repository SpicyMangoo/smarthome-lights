# Current REST API

The Fastify backend listens on the configured `API_ADDRESS` and `API_PORT`.
Examples use `http://127.0.0.1:8080`. There is no authentication or configured
CORS support; use only on a trusted network and do not forward the port to
the internet. Frontends running in a browser on a different origin need a
same-origin proxy or a future CORS configuration.

These are the routes implemented by `src/api.ts`; planned routes are not
part of the current contract.

## Health

`GET /api/health` returns `200`:

```json
{"status":"ok"}
```

This is a simple API response, not a live check of Matter connectivity or
device availability.

## Devices

`GET /api/devices` returns the node IDs currently held by the Matter client,
for example:

```json
[12]
```

This is not a database-backed device list. It does not include names,
endpoints, groups, state, reachability or capabilities. A Matter node can
contain multiple endpoints; a node ID alone is not the planned backend device
identity.

## Pairing

`POST /api/device/pair` waits for commissioning to finish. Send a JSON object:

```json
{"pairingCode":"<matter-pairing-code>"}
```

The code is trimmed, must be nonempty and at most 256 characters, and extra
fields are rejected. The backend obtains Wi-Fi credentials from its own
environment, not from the request. On success it returns `201`:

```json
{"nodeId":12}
```

This does not create a device record in SQLite. Invalid request bodies
produce `400`; commissioning failures use Fastify's default error handling.
The response may take time because it waits for Matter commissioning. Avoid
putting real codes into documentation, logs or shell history.

## Commands

`GET /api/commands` returns the global catalog, currently:

```json
[
  {
    "id": "turn_on",
    "description": "Turn on the light",
    "parameters": { "required": [], "properties": {} }
  },
  {
    "id": "turn_off",
    "description": "Turn off the light",
    "parameters": { "required": [], "properties": {} }
  },
  {
    "id": "set_level",
    "description": "Set the light level",
    "parameters": {
      "required": ["level"],
      "properties": {
        "level": { "type": "integer", "minimum": 0, "maximum": 100 }
      }
    }
  },
  {
    "id": "set_color",
    "description": "Set the color",
    "parameters": {
      "required": ["hue", "saturation"],
      "properties": {
        "hue": { "type": "integer", "minimum": 0, "maximum": 360 },
        "saturation": { "type": "integer", "minimum": 0, "maximum": 100 }
      }
    }
  }
]
```

The catalog lists commands the backend can dispatch, not capabilities
confirmed for each device. IDs are case-sensitive.

`POST /api/device/:nodeId/command` accepts a JSON body with a catalog command
and its required fields. The URL uses the Matter node ID as a positive decimal
integer without leading zeroes, limited to 16 digits and JavaScript's safe
integer range. For example:

```bash
curl -i -X POST http://127.0.0.1:8080/api/device/12/command \
  -H 'content-type: application/json' \
  -d '{"command":"turn_on"}'
```

Other bodies:

```json
{"command":"turn_off"}
```

```json
{"command":"set_level","level":50}
```

```json
{"command":"set_color","hue":180,"saturation":75}
```

Requests are validated against the catalog and additional fields are rejected.
Success returns `204 No Content`; invalid input returns `400`. Matter command
failures use Fastify's default error handling, not a stable application error
format. Endpoint `1` is currently hard-coded for every device; it has only
been confirmed for the previously paired Nanoleaf lamp.

### Matter conversion

| Command | Accepted HTTP integers | Current Matter command and conversion |
|---|---|---|
| `turn_on` / `turn_off` | no parameters | On/Off cluster `0x0006`, `on` / `off` |
| `set_level` | `level`: 0–100 percent | Level Control `0x0008`, `moveToLevelWithOnOff`; sends `round(level / 100 * 254)` |
| `set_color` | `hue`: 0–360 degrees; `saturation`: 0–100 percent | Color Control `0x0300`, `moveToHueAndSaturation`; sends `round(hue / 360 * 254)` and `round(saturation / 100 * 254)` |

These conversions have not yet been verified against a real device. The backend supplies `transitionTime: 0`,
`optionsMask: 0` and `optionsOverride: 0`.

## Not implemented yet

There are no device names, device state or availability, group endpoints,
per-device capability discovery, frontend event stream, or persistent
device/group management. API response shapes for those features are not
decided; do not treat proposed routes or payloads as implemented.
