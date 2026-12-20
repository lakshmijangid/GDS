import { Router } from "express";
import rateLimit from "express-rate-limit";
import Admin from "../models/Admin.js";
import { signToken, requireAdmin } from "../middleware/auth.js";
import { ah } from "../middleware/error.js";
import { bad } from "../utils/validate.js";
import { msg, langOf } from "../utils/messages.js";

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 12,
  handler: (req, res) => res.status(429).json({ message: msg("tooManyLogins", langOf(req)) }),
});

router.post(
  "/login",
  loginLimiter,
  ah(async (req, res) => {
    const lang = langOf(req);
    const { email, password } = req.body;
    if (!email || !password) throw bad(msg("emailAndPassword", lang));

    const admin = await Admin.findOne({ email: String(email).toLowerCase().trim() });
    const ok = admin ? await admin.verifyPassword(password) : false;
    if (!ok) throw Object.assign(new Error(msg("badCredentials", lang)), { status: 401 });

    admin.lastLoginAt = new Date();
    await admin.save();

    res.json({
      token: signToken(admin),
      admin: { id: admin._id, name: admin.name, email: admin.email, role: admin.role },
    });
  })
);

router.get(
  "/me",
  requireAdmin,
  ah(async (req, res) => {
    res.json({
      admin: {
        id: req.admin._id,
        name: req.admin.name,
        email: req.admin.email,
        role: req.admin.role,
      },
    });
  })
);

router.post(
  "/change-password",
  requireAdmin,
  ah(async (req, res) => {
    const lang = langOf(req);
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) throw bad(msg("bothPasswords", lang));
    if (String(newPassword).length < 8) throw bad(msg("passwordShort", lang));

    const admin = await Admin.findById(req.admin._id);
    const ok = await admin.verifyPassword(currentPassword);
    if (!ok) throw bad(msg("wrongCurrentPassword", lang));

    admin.passwordHash = await Admin.hashPassword(newPassword);
    await admin.save();
    res.json({ message: msg("passwordChanged", lang) });
  })
);

export default router;
