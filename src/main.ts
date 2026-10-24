import { createInterface } from "node:readline/promises";

import {
  getEnvValue,
  getWifiConfiguration,
  loadEnvironment,
} from "./config.js";
import { createApi } from "./api.js";
import { logError, logInfo } from "./logging.js";
import { MatterService } from "./matter-service.js";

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

async function main(): Promise<void> {
  loadEnvironment();

  const matterServerUrl = getEnvValue(
    "SMARTHOME_MATTER_SERVER_URL",
  );
  const matterService = new MatterService(matterServerUrl);
  const command = process.argv[2];

  if (command && command !== "pair") {
    throw new Error(`Unknown command: ${command}`);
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

  const apiHost = getEnvValue("API_ADDRESS");
  const apiPort = Number(getEnvValue("API_PORT"));

  const api = createApi(matterService);
  try {
    const address = await api.listen({ host: apiHost, port: apiPort });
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
