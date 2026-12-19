const { Pool } = require("pg");
const fs = require("node:fs");
const path = require("node:path");

let connectionString = process.env.DATABASE_URL;

if (connectionString) {
  const url = new URL(connectionString);

  // Use the SSL settings below instead of settings in the URL.
  for (const key of [
    "ssl",
    "sslmode",
    "sslcert",
    "sslkey",
    "sslrootcert",
    "sslcrl",
    "sslnegotiation"
  ]) {
    url.searchParams.delete(key);
  }

  connectionString = url.toString();
}

const pool = new Pool({
  connectionString,
  ssl: {
    ca: fs.readFileSync(path.join(__dirname, "prod-ca-2021.crt"), "utf8"),
    rejectUnauthorized: true
  },
  max: 1,
  connectionTimeoutMillis: 10000
});

module.exports = pool;