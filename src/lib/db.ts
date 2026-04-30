import mysql from "mysql2/promise";

export type MysqlConfig = {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
};

function parseDatabaseUrl(url: string): MysqlConfig {
  const normalized = url.trim();
  if (!normalized.startsWith("mysql://")) {
    throw new Error("DATABASE_URL must use the mysql:// scheme, e.g. mysql://user:pass@127.0.0.1:3306/hair_haven");
  }
  const u = new URL(normalized);
  let port = u.port ? Number(u.port) : 3306;
  if (!Number.isFinite(port) || port <= 0) {
    port = 3306;
  }
  const database = (u.pathname || "").replace(/^\//, "") || "hair_haven";
  return {
    host: u.hostname || "127.0.0.1",
    port,
    user: u.username ? decodeURIComponent(u.username) : "root",
    password: u.password !== undefined && u.password !== null ? decodeURIComponent(u.password) : "",
    database,
  };
}

let pool: mysql.Pool | null = null;

export function getPool(): mysql.Pool {
  if (!pool) {
    const url = process.env.DATABASE_URL;
    if (!url) {
      throw new Error(
        "DATABASE_URL is not set. Add it to .env (e.g. mysql://root:password@127.0.0.1:3306/hair_haven) and run npm run db then npm run seed.",
      );
    }
    const config = parseDatabaseUrl(url);
    pool = mysql.createPool({
      host: config.host,
      port: config.port,
      user: config.user,
      password: config.password,
      database: config.database,
      waitForConnections: true,
      connectionLimit: 10,
      maxIdle: 5,
      idleTimeout: 60_000,
    });
  }
  return pool;
}
