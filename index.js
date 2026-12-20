const express = require("express");
const pool = require("./db");
const config = require("./config");
const { authenticate, requireAdmin } = require("./auth");
const loginRoutes = require("./login");

const app = express();
const PORT = process.env.PORT || 3000;
app.use(express.static("public"));

app.use(express.json({ limit: "16kb" }));
app.use(loginRoutes);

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

app.get("/api/hosts", authenticate, requireAdmin, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        h.id,
        COALESCE(SUM(v.vcpu), 0)::integer AS used_vcpu,
        COALESCE(SUM(v.ram_gb), 0)::integer AS used_ram_gb
      FROM nimbus.hosts h
      LEFT JOIN nimbus.vms v
        ON v.host_id = h.id AND v.status = 'running'
      GROUP BY h.id
      ORDER BY h.id
    `);

    const virtualCores =
      config.physicalCoresPerHost * config.cpuOvercommit;

    const hosts = result.rows.map((host) => ({
      id: host.id,
      physicalCores: config.physicalCoresPerHost,
      virtualCores,
      totalRamGb: config.ramGbPerHost,
      usedVcpu: host.used_vcpu,
      freeVcpu: virtualCores - host.used_vcpu,
      usedRamGb: host.used_ram_gb,
      freeRamGb: config.ramGbPerHost - host.used_ram_gb
    }));

    res.json({ hosts });
  } catch (error) {
    console.error("Failed to load hosts:", error.code);
    res.status(503).json({ error: "Unable to load hosts" });
  }
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`NimbusLab server running on port ${PORT}`);
  });
}

module.exports = app;