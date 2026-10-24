export const COMMAND_CATALOG = {
  turn_on: {
    description: "Turn on the light",
    clusterId: 0x0006,
    matterCommandName: "on",
  },
  turn_off: {
    description: "Turn off the light",
    clusterId: 0x0006,
    matterCommandName: "off",
  },
} as const;

export type CommandId = keyof typeof COMMAND_CATALOG;

export function listCommands() {
  return Object.entries(COMMAND_CATALOG).map(([id, definition]) => ({
    id,
    description: definition.description,
  }));
}
