import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";
import { msg, langOf } from "../utils/messages.js";

export function signToken(admin) {
  return jwt.sign(
    { id: admin._id.toString(), role: admin.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES || "7d" }
  );
}

export async function requireAdmin(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: msg("loginRequired", langOf(req)) });

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const admin = await Admin.findById(payload.id).select("-passwordHash");
    if (!admin) return res.status(401).json({ message: msg("accountNotFound", langOf(req)) });

    req.admin = admin;
    next();
  } catch {
    return res.status(401).json({ message: msg("sessionExpired", langOf(req)) });
  }
}
