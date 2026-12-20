export const isPhone = (v) => /^[6-9]\d{9}$/.test(String(v || "").trim());
export const isPincode = (v) => /^[1-9]\d{5}$/.test(String(v || "").trim());
export const isEmail = (v) => /^\S+@\S+\.\S+$/.test(String(v || "").trim());

export function bad(message, fields) {
  const e = new Error(message);
  e.status = 400;
  if (fields) e.fields = fields;
  return e;
}

/** Simple required-field checker. Returns { ok, fields } */
export function checkRequired(obj, keys, requiredText = "This field is required") {
  const fields = {};
  for (const k of keys) {
    const val = k.split(".").reduce((o, p) => (o ? o[p] : undefined), obj);
    if (val === undefined || val === null || String(val).trim() === "") {
      fields[k] = requiredText;
    }
  }
  return { ok: Object.keys(fields).length === 0, fields };
}
