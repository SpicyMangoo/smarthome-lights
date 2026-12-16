import Fastify from "fastify";

import {
  commandBodySchema,
  isCommandId,
  listCommands,
} from "./commands.js";
import { MatterService } from "./matter-service.js";

export function createApi(matterService: MatterService) {
  const app = Fastify({
    logger: false,
    ajv: {
      customOptions: {
        removeAdditional: false,
      },
    },
  });

  app.get("/api/health", async () => ({ status: "ok" }));

  app.get("/api/commands", async () => listCommands());

  app.post<{
    Body: { pairingCode: string };
  }>(
    "/api/device/pair",
    {
      schema: {
        body: {
          type: "object",
          required: ["pairingCode"],
          properties: {
            pairingCode: { type: "string", minLength: 1, maxLength: 256 },
          },
          additionalProperties: false,
        },
      },
    },
    async (request, reply) => {
      const pairingCode = request.body.pairingCode.trim();
      if (!pairingCode) {
        return reply.code(400).send({ error: "pairingCode must not be empty" });
      }

      const node = await matterService.pairNewDevice(pairingCode);
      return reply.code(201).send({ nodeId: node.node_id });
    },
  );

  app.get("/api/devices", async () => {
      return (await matterService.listDevices()).map(node => node.node_id);
    });

  app.post<{
    Params: { nodeId: string };
    Body: Record<string, unknown>;
  }>(
    "/api/device/:nodeId/command",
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
        body: commandBodySchema(),
      },
    },
    async (request, reply) => {
      const nodeId = Number(request.params.nodeId);
      if (!Number.isSafeInteger(nodeId)) {
        return reply.code(400).send({ error: "nodeId must be a safe integer" });
      }

      const { command, ...input } = request.body;
      if (!isCommandId(command)) {
        return reply.code(400).send({ error: "Unknown command" });
      }

      await matterService.executeCommand(nodeId, command, input);

      return reply.code(204).send();
    },
  );


  

  return app;
}
