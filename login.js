const express = require("express");
const { createClient } = require("@supabase/supabase-js");

const router = express.Router();

router.post("/api/login", async (req, res) => {
  const { email, password } = req.body || {};

  if (typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({ error: "Email and password are required" });
  }

  try {
    const supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_PUBLISHABLE_KEY,
      { auth: { persistSession: false, autoRefreshToken: false } }
    );

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error || !data.session) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    res.set("Cache-Control", "no-store");
    res.json({ accessToken: data.session.access_token });
  } catch (error) {
    console.error("Login service error:", error.code);
    res.status(503).json({ error: "Login is unavailable" });
  }
});

module.exports = router;