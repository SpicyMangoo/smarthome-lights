# Decisions

## 2026-10-22: Matter controller is matterjs-server

python-matter-server is no longer maintained; its successor is matterjs-server,
which is a drop-in replacement over WebSocket. The project talks to it through
one module (`matter.py`) and does not implement Matter itself.

## Pairing via Bluetooth, control via Wi-Fi

The Raspberry Pi 5 has built-in Bluetooth, so no extra radio is needed for
pairing. Matter over Wi-Fi is the first transport. Thread would need a Border
Router and is deferred.

## Python for our code

Our code only holds logic and talks to the Matter server. Python 3.13 is
installed on the Pi and is enough for that.

## src layout, no separate backend folder

There is only one application for now. The web client will get its own
top-level folder when it is started.

## Command line before HTTP

The first features run as commands. This keeps each step visible and testable
before the HTTP API and the web client are added.
