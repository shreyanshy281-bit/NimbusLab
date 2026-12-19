const express = require("express");
const pool = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
  res.send("NimbusLab backend is running!");
});

app.get("/health", (req, res) => {
  res.json({
    roll_no: process.env.ROLL_NO || "YOUR_ROLL_NUMBER",
    problem: 1,
    commit: process.env.VERCEL_GIT_COMMIT_SHA || process.env.COMMIT_SHA || "local"
  });
});
app.get("/db-check", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ database: "connected" });
  } catch (error) {
    let host;
try {
  host = new URL(process.env.DATABASE_URL).hostname;
} catch {
  host = process.env.DATABASE_URL
  ? "DATABASE_URL is present but invalid"
  : "DATABASE_URL is missing";
}
console.error("Database check failed:", error.code, "Host:", host);
    res.status(503).json({ database: "unavailable" });
  }
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`NimbusLab server running on port ${PORT}`);
  });
}

module.exports = app;