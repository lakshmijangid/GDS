import { msg, langOf } from "../utils/messages.js";

export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
}

export function errorHandler(err, req, res, _next) {
  console.error("[error]", err.message);
  const lang = langOf(req);

  if (err.name === "ValidationError") {
    const fields = Object.fromEntries(
      Object.entries(err.errors).map(([k, v]) => [k, v.message])
    );
    return res.status(400).json({ message: msg("formInvalid", lang), fields });
  }
  if (err.code === 11000) {
    return res.status(409).json({ message: msg("duplicate", lang) });
  }
  if (err.name === "CastError") {
    return res.status(400).json({ message: msg("badId", lang) });
  }

  res.status(err.status || 500).json({
    message: err.message || msg("serverError", lang),
    ...(err.fields ? { fields: err.fields } : {}),
  });
}

// async route handlers ko try/catch se bachane ke liye
export const ah = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
