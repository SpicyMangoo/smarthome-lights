import {
  MatterClient,
  type MatterNode,
  type WebSocketLike,
} from "@matter-server/ws-client";
import WebSocket from "ws";

// The current Nanoleaf bulb exposes On/Off on light endpoint 1.
const LIGHT_ENDPOINT_ID = 1;
const ON_OFF_CLUSTER_ID = 0x0006;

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

  async pairNewDevice(
    pairingCode: string,
    wifiSsid: string,
    wifiPassword: string,
  ): Promise<MatterNode> {
    await this.client.setWifiCredentials(wifiSsid, wifiPassword);
    return this.client.commissionWithCode(pairingCode, false);
  }

  async turnOn(nodeId: number): Promise<void> {
    await this.client.deviceCommand(
      nodeId,
      LIGHT_ENDPOINT_ID,
      ON_OFF_CLUSTER_ID,
      "on",
    );
  }

  async turnOff(nodeId: number): Promise<void> {
    await this.client.deviceCommand(
      nodeId,
      LIGHT_ENDPOINT_ID,
      ON_OFF_CLUSTER_ID,
      "off",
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