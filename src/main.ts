import { getEnvValue, loadEnvironment } from "./config.js";
import { createApi } from "./api.js";
import { DatabaseService } from "./db/database.js";
import { logError, logInfo } from "./logging.js";
import { MatterService } from "./matter-service.js";

async function main(): Promise<void> {
  loadEnvironment();

  const matterServerUrl = getEnvValue(
    "SMARTHOME_MATTER_SERVER_URL",
  );
  const database = new DatabaseService();
  logInfo("database_ready schema_version=1");

  const matterService = new MatterService(matterServerUrl);
  let matterConnected = false;
  let resourcesClosed = false;
  let api: ReturnType<typeof createApi> | undefined;

  const closeResources = (): void => {
    if (resourcesClosed) {
      return;
    }

    resourcesClosed = true;
    const shouldDisconnectMatter = matterConnected;
    matterConnected = false;

    try {
      if (shouldDisconnectMatter) {
        matterService.disconnect();
      }
    } finally {
      database.close();
    }
  };

  try {
    await matterService.connect();
    matterConnected = true;

    const serverInfo = matterService.serverInfo;
    logInfo(
      `matter_connected sdk=${serverInfo.sdk_version} ` +
        `schema=${serverInfo.schema_version} nodes=${matterService.nodeCount}`,
    );

    const apiHost = getEnvValue("API_ADDRESS");
    const apiPort = Number(getEnvValue("API_PORT"));

    api = createApi(matterService);
    api.addHook("onClose", async () => {
      closeResources();
    });

    const shutdown = (): void => {
      void api?.close().catch((error: unknown) => {
        const message = error instanceof Error ? error.message : String(error);
        logError(`api_shutdown_failed message=${message}`);
        closeResources();
      });
    };
    process.once("SIGINT", shutdown);
    process.once("SIGTERM", shutdown);

    const address = await api.listen({ host: apiHost, port: apiPort });
    logInfo(`api_listening address=${address}`);
  } catch (error) {
    if (api) {
      try {
        await api.close();
      } catch (closeError) {
        const message =
          closeError instanceof Error ? closeError.message : String(closeError);
        logError(`api_close_failed message=${message}`);
      }
    }

    try {
      closeResources();
    } catch (closeError) {
      const message =
        closeError instanceof Error ? closeError.message : String(closeError);
      logError(`resource_close_failed message=${message}`);
    }

    throw error;
  }
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  logError(`smarthome_start_failed message=${message}`);
  process.exitCode = 1;
});
