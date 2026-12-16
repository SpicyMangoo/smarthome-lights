import assert from "node:assert/strict";
import { test } from "node:test";

import { createApi } from "../src/api.js";
import { COMMAND_CATALOG } from "../src/commands.js";
import { MatterService } from "../src/matter-service.js";

test("brightness and color convert to rounded Matter values", () => {
  for (const [level, expected] of [[0, 0], [51, 130], [100, 254]]) {
    assert.equal(COMMAND_CATALOG.set_level.toMatterPayload({ level }).level, expected);
  }

  for (const [hue, saturation, expectedHue, expectedSaturation] of [
    [0, 0, 0, 0],
    [1, 51, 1, 130],
    [360, 100, 254, 254],
  ]) {
    const payload = COMMAND_CATALOG.set_color.toMatterPayload({ hue, saturation });
    assert.equal(payload.hue, expectedHue);
    assert.equal(payload.saturation, expectedSaturation);
  }
});

test("command API accepts percentage bounds and rejects out-of-range values", async () => {
  const service = new MatterService("ws://127.0.0.1:5580/ws");
  service.executeCommand = async () => undefined;
  const app = createApi(service);

  try {
    const catalog = await app.inject({ method: "GET", url: "/api/commands" });
    const level = catalog.json().find((command: { id: string }) => command.id === "set_level");
    assert.equal(level.parameters.properties.level.maximum, 100);

    for (const [payload, expected] of [
      [{ command: "set_level", level: 0 }, 204],
      [{ command: "set_level", level: 100 }, 204],
      [{ command: "set_level", level: 101 }, 400],
      [{ command: "set_level", level: -1 }, 400],
      [{ command: "set_color", hue: 360, saturation: 100 }, 204],
      [{ command: "set_color", hue: 361, saturation: 100 }, 400],
      [{ command: "set_color", hue: 0, saturation: 101 }, 400],
    ] as const) {
      const response = await app.inject({
        method: "POST",
        url: "/api/device/12/command",
        payload,
      });
      assert.equal(response.statusCode, expected);
    }
  } finally {
    await app.close();
  }
});
