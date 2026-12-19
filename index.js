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

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`NimbusLab server running on port ${PORT}`);
  });
}

module.exports = app;