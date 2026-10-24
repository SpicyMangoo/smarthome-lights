import Fastify from "fastify";

import {
  COMMAND_CATALOG,
  listCommands,
  type CommandId,
} from "./commands.js";
import { MatterService } from "./matter-service.js";

type DeviceCommandBody = {
  command: CommandId;
};

export function createApi(matterService: MatterService) {
  const app = Fastify({ logger: false });

  app.get("/api/health", async () => ({ status: "ok" }));

  app.get("/api/commands", async () => listCommands());

  app.get("/api/devices", async () => {
      return (await matterService.listDevices()).map(node => node.node_id);
    });

  app.post<{
    Params: { nodeId: string };
    Body: DeviceCommandBody;
  }>(
    "/api/devices/:nodeId/commands",
    {
      schema: {
        params: {
          type: "object",
          required: ["nodeId"],
          properties: {
            nodeId: { type: "string", pattern: "^[1-9][0-9]*$", maxLength: 16 },
          },
          additionalProperties: false,
        },
        body: {
          type: "object",
          required: ["command"],
          properties: {
            command: { type: "string", enum: Object.keys(COMMAND_CATALOG) },
          },
          additionalProperties: false,
        },
      },
    },
    async (request, reply) => {
      const nodeId = Number(request.params.nodeId);
      if (!Number.isSafeInteger(nodeId)) {
        return reply.code(400).send({ error: "nodeId must be a safe integer" });
      }

      await matterService.executeCommand(nodeId, request.body.command);

      return reply.code(204).send();
    },
  );


  

  return app;
}
