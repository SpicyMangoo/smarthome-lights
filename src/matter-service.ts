import {
  MatterClient,
  type MatterNode,
  type WebSocketLike,
} from "@matter-server/ws-client";
import WebSocket from "ws";

import {
  COMMAND_CATALOG,
  type CommandId,
} from "./commands.js";

// The commissioned Nanoleaf bulb exposes its light on endpoint 1.
const LIGHT_ENDPOINT_ID = 1;

export class MatterService {
  private readonly client: MatterClient;

  constructor(serverUrl: string) {
    this.client = new MatterClient(
      serverUrl,
      (url) => new WebSocket(url) as unknown as WebSocketLike,
    );
  }

  async connect(): Promise<void> {
    await this.client.startListening();
  }

  async listDevices(): Promise<MatterNode[]> {
    return Object.values(this.client.nodes);
  }
  
  async pairNewDevice(
    pairingCode: string,
    wifiSsid: string,
    wifiPassword: string,
  ): Promise<MatterNode> {
    await this.client.setWifiCredentials(wifiSsid, wifiPassword);
    return this.client.commissionWithCode(pairingCode, false);
  }

  async executeCommand(nodeId: number, commandId: CommandId): Promise<unknown> {
    const command = COMMAND_CATALOG[commandId];

    return this.client.deviceCommand(
      nodeId,
      LIGHT_ENDPOINT_ID,
      command.clusterId,
      command.matterCommandName,
    );
  }

  disconnect(): void {
    this.client.disconnect();
  }

  get serverInfo() {
    return this.client.serverInfo;
  }

  get nodeCount(): number {
    return Object.keys(this.client.nodes).length;
  }
}