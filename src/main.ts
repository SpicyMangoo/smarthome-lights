import { createInterface } from "node:readline/promises";

import {
  getEnvValue,
  getWifiConfiguration,
  loadEnvironment,
} from "./config.js";
import { createApi } from "./api.js";
import { logError, logInfo } from "./logging.js";
import { MatterService } from "./matter-service.js";

type DeviceAction = "on" | "off";

function parseDeviceCommand(): {
  action: DeviceAction;
  nodeId: number;
} {
  const action = process.argv[3];
  const nodeId = Number(process.argv[4]);

  if (
    (action !== "on" && action !== "off") ||
    !Number.isSafeInteger(nodeId) ||
    nodeId <= 0
  ) {
    throw new Error("Usage: npm run device -- <on|off> <nodeId>");
  }

  return { action, nodeId };
}

async function pairDevice(matterService: MatterService): Promise<void> {
  const { wifiSsid, wifiPassword } = getWifiConfiguration();
  const prompt = createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  try {
    const pairingCode = (
      await prompt.question("Matter pairing code: ")
    ).trim();

    if (!pairingCode) {
      throw new Error("Pairing code must not be empty");
    }

    const node = await matterService.pairNewDevice(
      pairingCode,
      wifiSsid,
      wifiPassword,
    );
    logInfo(`matter_paired node_id=${node.node_id}`);
  } finally {
    prompt.close();
  }
}

async function controlDevice(
  matterService: MatterService,
  action: DeviceAction,
  nodeId: number,
): Promise<void> {
  if (action === "on") {
    await matterService.turnOn(nodeId);
  } else {
    await matterService.turnOff(nodeId);
  }

  logInfo(`matter_command_completed action=${action} node_id=${nodeId}`);
}

async function main(): Promise<void> {
  loadEnvironment();

  const matterServerUrl = getEnvValue(
    "SMARTHOME_MATTER_SERVER_URL",
  );
  const matterService = new MatterService(matterServerUrl);
  const command = process.argv[2];

  if (command && command !== "pair" && command !== "device") {
    throw new Error(`Unknown command: ${command}`);
  }

  if (command === "device") {
    const { action, nodeId } = parseDeviceCommand();
    try {
      await matterService.connect();
      await controlDevice(matterService, action, nodeId);
    } finally {
      matterService.disconnect();
    }
    return;
  }

  await matterService.connect();

  if (command === "pair") {
    try {
      await pairDevice(matterService);
    } finally {
      matterService.disconnect();
    }
    return;
  }

  const serverInfo = matterService.serverInfo;
  logInfo(
    `matter_connected sdk=${serverInfo.sdk_version} ` +
      `schema=${serverInfo.schema_version} nodes=${matterService.nodeCount}`,
  );

  const api = createApi();
  try {
    const address = await api.listen({ host: "0.0.0.0", port: 8080 });
    logInfo(`api_listening address=${address}`);
  } catch (error) {
    matterService.disconnect();
    throw error;
  }
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  logError(`smarthome_command_failed message=${message}`);
  process.exitCode = 1;
});
