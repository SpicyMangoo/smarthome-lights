/**
 * TypeScript-Beschreibung für den Teil eines JSON-Schemas, der die Eingaben
 * eines einzelnen Commands prüft. Dieser Typ selbst verschwindet zur Laufzeit;
 * die `inputSchema`-Objekte im Katalog darunter bleiben dagegen JavaScript-Daten.
 */
export const COMMAND_CATALOG = {
  turn_on: {
    description: "Turn on the light",
    clusterId: 0x0006,
    matterCommandName: "on",
    inputSchema: {
      required: [],
      properties: {},
    },
    // Matter's "on"-Command hat keinen Payload.
    toMatterPayload: () => ({}),
  },
  turn_off: {
    description: "Turn off the light",
    clusterId: 0x0006,
    matterCommandName: "off",
    inputSchema: {
      required: [],
      properties: {},
    },
    // Matter's "off"-Command hat ebenfalls keinen Payload.
    toMatterPayload: () => ({}),
  },
  set_level: {
    description: "Set the light level",
    clusterId: 0x0008,
    matterCommandName: "moveToLevelWithOnOff",
    // Für diesen HTTP-Request ist `level` Pflicht und muss eine ganze Zahl
    // zwischen 0 und 100 liegen. Die commandBodySchema-Funktion ergänzt später
    // das ebenfalls erforderliche Feld `command`.
    inputSchema: {
      required: ["level"],
      properties: {
        level: { type: "integer", minimum: 0, maximum: 100 },
      },
    },
    // Der Client sendet nur die Helligkeit. Die übrigen Felder gehören zum
    // Matter-Protokoll: transitionTime 0 bedeutet sofortiger Übergang;
    // die beiden Options-Bitmaps werden hier ohne gesetzte Flags übergeben.
    toMatterPayload: (input) => ({
      level: Math.round((input.level as number) / 100 * 254),
      transitionTime: 0,
      optionsMask: 0,
      optionsOverride: 0,
    }),
  },
  set_color: {
    description: "Set the color",
    clusterId: 0x0300,
    matterCommandName: "moveToHueAndSaturation",
    // Hue ist eine ganze Zahl von 0 bis 360, Saturation von 0 bis 100.
    inputSchema: {
      required: ["hue", "saturation"],
      properties: {
        hue: { type: "integer", minimum: 0, maximum: 360 },
        saturation: { type: "integer", minimum: 0, maximum: 100 },
      },
    },
    // Der Client sendet Hue und Saturation. Die übrigen Felder gehören zum
    // Matter-Protokoll: transitionTime 0 bedeutet sofortiger Übergang;
    // die beiden Options-Bitmaps werden hier ohne gesetzte Flags übergeben.
    toMatterPayload: (input) => ({
      hue: Math.round((input.hue as number) / 360 * 254),
      saturation: Math.round((input.saturation as number) / 100 * 254),
      transitionTime: 0,
      optionsMask: 0,
      optionsOverride: 0,
    }),
  },
  // `satisfies` kontrolliert beim TypeScript-Check jeden Eintrag anhand von
  // CommandDefinition, ohne die konkreten Schlüssel (turn_on, ...) zu verlieren.
} satisfies Record<string, CommandDefinition>;


type CommandInputSchema = {
  // Namen der Felder, die der Client für diesen Command mitschicken muss.
  required: readonly string[];
  // Feldname -> JSON-Schema-Regeln für dieses Feld.
  properties: Record<string, object>;
};

/**
 * Vorgabe für jeden Eintrag im Command-Katalog. `satisfies` weiter unten
 * prüft beim Kompilieren, ob jeder Eintrag diese Form hat.
 */
type CommandDefinition = {
  // Menschenlesbare Erklärung, unter anderem für GET /api/commands.
  description: string;
  // Matter-Cluster und -Command, die intern aufgerufen werden.
  clusterId: number;
  matterCommandName: string;
  // Laufzeitregeln für die zusätzlichen Felder des HTTP-Requests.
  inputSchema: CommandInputSchema;
  /**
   * Baut aus den HTTP-Parametern den Payload, den Matter.js erwartet.
   * `input` enthält nicht das Feld `command`; dieses wählt den Katalogeintrag.
   */
  toMatterPayload: (
    input: Record<string, unknown>,
  ) => Record<string, unknown>;
};

/**
 * Zentrale Zuordnung zwischen den öffentlichen IDs (z. B. `set_level`),
 * ihren HTTP-Eingaben und den internen Matter-Aufrufen.
 *
 * Das Objekt ist zur Laufzeit verfügbar. API-Schema, Command-Liste und
 * Matter-Aufruf lesen ihre jeweiligen Informationen daraus.
 */

export type CommandId = keyof typeof COMMAND_CATALOG;

/**
 * Laufzeitprüfung für einen unbekannten Wert. Das JSON-Schema validiert den
 * HTTP-Request; dieser Guard bestätigt zusätzlich gegenüber TypeScript, dass
 * der Wert tatsächlich ein Katalogschlüssel ist.
 */
export function isCommandId(value: unknown): value is CommandId {
  return typeof value === "string" && Object.hasOwn(COMMAND_CATALOG, value);
}


// Baut Fastifys vollständiges Body-Schema aus den einzelnen Katalogeinträgen.
export function commandBodySchema() {
  return {
    // Der Request-Body muss exakt eine dieser Varianten erfüllen.
    oneOf: Object.entries(COMMAND_CATALOG).map(([id, definition]) => ({
      type: "object" as const,
      // Jeder Body braucht `command`; Pflichtfelder des jeweiligen Commands
      // werden mit dem Spread-Operator (`...`) an diese Liste angehängt.
      required: ["command", ...definition.inputSchema.required],
      properties: {
        command: { const: id },
        // Fügt z. B. beim set_level die Regel für `level` hinzu.
        ...definition.inputSchema.properties,
      },
      additionalProperties: false,
    })),
  };
}

/**
 * Öffentliche Übersicht für GET /api/commands. Die Funktion gibt nur
 * Beschreibungen und Eingaberegeln heraus, nicht die internen Matter-Details
 * oder ausführbaren Payload-Funktionen.
 */
export function listCommands() {
  return Object.entries(COMMAND_CATALOG).map(([id, definition]) => ({
    id,
    description: definition.description,
    parameters: definition.inputSchema,
  }));
}
