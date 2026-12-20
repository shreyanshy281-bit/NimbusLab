const { createClient } = require("@supabase/supabase-js");
const pool = require("./db");

async function authenticate(req, res, next) {
  const match = /^Bearer\s+(\S+)$/i.exec(req.headers.authorization || "");

  if (!match) {
    return res.status(401).json({ error: "Login required" });
  }

  try {
    const supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_PUBLISHABLE_KEY,
      { auth: { persistSession: false, autoRefreshToken: false } }
    );

    const { data, error } = await supabase.auth.getUser(match[1]);

    if (error || !data.user) {
      return res.status(401).json({ error: "Invalid or expired login" });
    }

    const result = await pool.query(
      "SELECT role, tenant_id FROM nimbus.memberships WHERE user_id = $1",
      [data.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(403).json({ error: "Account has no assigned role" });
    }

    req.account = {
      userId: data.user.id,
      role: result.rows[0].role,
      tenantId: result.rows[0].tenant_id
    };

    next();
  } catch (error) {
    console.error("Authentication service error:", error.code);
    res.status(503).json({ error: "Authentication unavailable" });
  }
}

function requireAdmin(req, res, next) {
  if (req.account.role !== "admin") {
    return res.status(403).json({ error: "Admin access required" });
  }

  next();
}

module.exports = { authenticate, requireAdmin };