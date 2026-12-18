import { Router } from "express";
import bcrypt from "bcryptjs";
import { sql } from "../db.js";
import { signToken } from "../middleware/auth.js";

const router = Router();

// POST /api/auth/login
router.post("/auth/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({ error: "Email and password required" });
    return;
  }

  const rows = await sql`
    SELECT id, name, email, password_hash, role, term
    FROM users WHERE email = ${email}
  `;

  if (!rows.length) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  const user = rows[0] as any;
  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  const token = signToken({ userId: user.id, role: user.role });

  res.json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      ...(user.term ? { term: user.term } : {}),
    },
  });
});

export default router;
