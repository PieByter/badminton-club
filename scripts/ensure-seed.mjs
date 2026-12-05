import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const dbPath = path.join(process.cwd(), "data", "badminton.db");

if (!fs.existsSync(dbPath)) {
  console.log("📦 Database belum ada — menjalankan seed demo...");
  const result = spawnSync(process.execPath, ["scripts/seed.mjs"], { stdio: "inherit" });
  process.exit(result.status ?? 0);
}
