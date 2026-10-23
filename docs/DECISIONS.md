# Decisions

## 2026-10-22: Matter controller is matterjs-server

python-matter-server is no longer maintained; its successor is matterjs-server,
which is a drop-in replacement over WebSocket. The project talks to it through
one module (`matter.py`) and does not implement Matter itself.

## Pairing via Bluetooth, control via Wi-Fi

The Raspberry Pi 5 has built-in Bluetooth, so no extra radio is needed for
pairing. Matter over Wi-Fi is the first transport. Thread would need a Border
Router and is deferred.

## TypeScript for our code

The backend only holds application logic and talks to the Matter server.
TypeScript is used because the current matterjs-server provides an official
`@matter-server/ws-client` package. This avoids writing and maintaining our
own client protocol in the backend.

The backend will still be a single process. TypeScript does not imply adding
extra services.

## src layout, no separate backend folder

There is only one application for now. The web client will get its own
top-level folder when it is started.

## Command line before HTTP

The first features run as commands. This keeps each step visible and testable
before the HTTP API and the web client are added.
