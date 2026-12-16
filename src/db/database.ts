import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";

const INITIAL_SCHEMA_VERSION = 1;
const INITIAL_SCHEMA_PATH = new URL(
  "../data/initial_db_setup.sql",
  import.meta.url,
);
const DEFAULT_DATABASE_PATH = fileURLToPath(
  new URL("./smarthome.db", import.meta.url),
);

export class DatabaseService {
  readonly connection: DatabaseSync;
  private closed = false;

  constructor(databasePath = DEFAULT_DATABASE_PATH) {
    this.connection = new DatabaseSync(databasePath);

    try {
      this.initialize();
    } catch (error) {
      this.connection.close();
      throw error;
    }
  }

  private initialize(): void {
    this.connection.exec("PRAGMA foreign_keys = ON");

    const versionRow = this.connection
      .prepare("PRAGMA user_version")
      .get();
    const schemaVersion = versionRow?.user_version;

    if (typeof schemaVersion !== "number") {
      throw new Error("Could not read the SQLite schema version");
    }

    if (schemaVersion === INITIAL_SCHEMA_VERSION) {
      return;
    }

    if (schemaVersion !== 0) {
      throw new Error(`Unsupported SQLite schema version: ${schemaVersion}`);
    }

    const initialSchema = readFileSync(INITIAL_SCHEMA_PATH, "utf8");

    this.connection.exec("BEGIN IMMEDIATE");
    try {
      this.connection.exec(initialSchema);
      this.connection.exec(`PRAGMA user_version = ${INITIAL_SCHEMA_VERSION}`);
      this.connection.exec("COMMIT");
    } catch (error) {
      this.connection.exec("ROLLBACK");
      throw error;
    }
  }

  close(): void {
    if (this.closed) {
      return;
    }

    this.connection.close();
    this.closed = true;
  }
}
