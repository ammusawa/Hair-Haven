import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mysql from "mysql2/promise";

/**
 * Parse mysql:// URLs for mysql2 (database name in path is ignored here so CREATE DATABASE in schema.sql can run).
 * @param {string} url
 */
function parseDatabaseUrl(url) {
  if (!url || typeof url !== "string") {
    throw new Error("Set DATABASE_URL in .env (e.g. mysql://root:password@127.0.0.1:3306/hair_haven)");
  }
  let normalized = url.trim();
  if (!normalized.startsWith("mysql://")) {
    throw new Error("DATABASE_URL must use the mysql:// scheme");
  }
  const u = new URL(normalized);
  let port = u.port ? Number(u.port) : 3306;
  if (!Number.isFinite(port) || port <= 0) {
    port = 3306;
  }
  const user = u.username ? decodeURIComponent(u.username) : "root";
  const password = u.password !== undefined && u.password !== null ? decodeURIComponent(u.password) : "";
  return {
    host: u.hostname || "127.0.0.1",
    port,
    user,
    password,
  };
}

async function main() {
  const config = parseDatabaseUrl(process.env.DATABASE_URL);
  const here = path.dirname(fileURLToPath(import.meta.url));
  const sqlPath = path.join(here, "..", "db", "schema.sql");
  const sql = fs.readFileSync(sqlPath, "utf8");

  const connection = await mysql.createConnection({
    ...config,
    multipleStatements: true,
  });

  try {
    await connection.query(sql);
    const [tables] = await connection.query(
      "SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA = ? ORDER BY TABLE_NAME",
      ["hair_haven"],
    );
    const names = Array.isArray(tables)
      ? tables.map((row) => row.TABLE_NAME ?? row.table_name).filter(Boolean).join(", ")
      : "";
    console.log("Applied db/schema.sql — database `hair_haven`, tables:", names || "(none)");
  } finally {
    await connection.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
