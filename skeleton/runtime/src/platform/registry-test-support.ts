import * as fs from "node:fs";
import { DatabaseSync } from "node:sqlite";

/** Test-only predecessor Registry file preparation; product openers remain existing-only. */
export function prepareExistingRegistryTestDatabase(databasePath: string): void {
  const descriptor = fs.openSync(
    databasePath,
    fs.constants.O_CREAT |
      fs.constants.O_EXCL |
      fs.constants.O_RDWR |
      fs.constants.O_NOFOLLOW,
    0o600,
  );
  try {
    fs.fchmodSync(descriptor, 0o600);
  } finally {
    fs.closeSync(descriptor);
  }
  const database = new DatabaseSync(databasePath, {
    allowExtension: false,
    enableForeignKeyConstraints: true,
    enableDoubleQuotedStringLiterals: false,
  });
  try {
    database.exec(
      "PRAGMA foreign_keys = ON; PRAGMA recursive_triggers = ON; " +
        "PRAGMA ignore_check_constraints = OFF; PRAGMA defer_foreign_keys = OFF; " +
        "PRAGMA trusted_schema = OFF; PRAGMA journal_mode = WAL; PRAGMA synchronous = FULL;",
    );
  } finally {
    database.close();
  }
}
