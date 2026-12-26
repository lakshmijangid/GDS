const BASE = import.meta.env.VITE_API_URL || "/api";

const TOKEN_KEY = "gds_admin_token";
const LANG_KEY = "gds_lang";

/** Server ko bataye ki messages kis bhasha mein chahiye. */
function currentLang() {
  try {
    const l = localStorage.getItem(LANG_KEY);
    return l === "hi" ? "hi" : "en";
  } catch {
    return "en";
  }
}

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

async function request(path, { method = "GET", body, auth = false, raw = false } = {}) {
  const headers = { "X-Lang": currentLang() };
  if (body) headers["Content-Type"] = "application/json";
  if (auth) {
    const t = tokenStore.get();
    if (t) headers.Authorization = `Bearer ${t}`;
  }

  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw Object.assign(new Error("Network error"), { network: true });
  }

  if (raw) return res;

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    if (res.status === 401 && auth) tokenStore.clear();
    throw Object.assign(new Error(data.message || "Something went wrong"), {
      status: res.status,
      fields: data.fields,
    });
  }
  return data;
}

/**
 * Multipart upload — XMLHttpRequest se, kyunki fetch upload progress nahi deta
 * aur phone par bade photo ke liye progress bar zaroori hai.
 */
function upload(path, files, { auth = false, onProgress } = {}) {
  return new Promise((resolve, reject) => {
    const fd = new FormData();
    for (const f of files) fd.append("files", f);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${BASE}${path}`);
    xhr.setRequestHeader("X-Lang", currentLang());
    if (auth) {
      const t = tokenStore.get();
      if (t) xhr.setRequestHeader("Authorization", `Bearer ${t}`);
    }

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) onProgress(Math.round((e.loaded / e.total) * 100));
    };

    xhr.onload = () => {
      let data = {};
      try { data = JSON.parse(xhr.responseText || "{}"); } catch { /* non-JSON */ }
      if (xhr.status >= 200 && xhr.status < 300) return resolve(data);
      if (xhr.status === 401 && auth) tokenStore.clear();
      reject(Object.assign(new Error(data.message || "Upload failed"), { status: xhr.status }));
    };
    xhr.onerror = () => reject(Object.assign(new Error("Network error"), { network: true }));
    xhr.onabort = () => reject(Object.assign(new Error("Upload cancelled"), { aborted: true }));

    xhr.send(fd);
  });
}

const qs = (params = {}) => {
  const q = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== "" && v != null && v !== false)
  ).toString();
  return q ? `?${q}` : "";
};

export const api = {
  /* ---------- Public ---------- */
  getProduct: () => request("/product"),
  checkPincode: (pincode) => request("/pincode/check", { method: "POST", body: { pincode } }),
  placeOrder: (payload) => request("/orders", { method: "POST", body: payload }),
  trackOrder: (orderNumber, phone) =>
    request(`/orders/track?orderNumber=${encodeURIComponent(orderNumber)}&phone=${encodeURIComponent(phone)}`),
  /* ---------- Reviews ---------- */
  reviews: (params = {}) => request(`/reviews${qs(params)}`),
  reviewPhotos: (limit = 12) => request(`/reviews/photos?limit=${limit}`),
  verifyOrderForReview: (orderNumber, phone) =>
    request("/reviews/verify-order", { method: "POST", body: { orderNumber, phone } }),
  uploadReviewImages: (files, onProgress) => upload("/reviews/images", files, { onProgress }),
  submitReview: (payload) => request("/reviews", { method: "POST", body: payload }),
  markHelpful: (id) => request(`/reviews/${id}/helpful`, { method: "POST" }),
  reportReview: (id) => request(`/reviews/${id}/report`, { method: "POST" }),
  submitEnquiry: (payload) => request("/enquiries", { method: "POST", body: payload }),

  /* ---------- Admin auth ---------- */
  login: (email, password) => request("/auth/login", { method: "POST", body: { email, password } }),
  me: () => request("/auth/me", { auth: true }),
  changePassword: (currentPassword, newPassword) =>
    request("/auth/change-password", { method: "POST", body: { currentPassword, newPassword }, auth: true }),

  /* ---------- Admin ---------- */
  stats: () => request("/admin/stats", { auth: true }),
  orders: (params = {}) => request(`/admin/orders${qs(params)}`, { auth: true }),
  order: (id) => request(`/admin/orders/${id}`, { auth: true }),
  updateOrder: (id, payload) => request(`/admin/orders/${id}`, { method: "PATCH", body: payload, auth: true }),
  exportOrdersUrl: () => `${BASE}/admin/orders/export.csv`,
  exportOrders: () => request("/admin/orders/export.csv", { auth: true, raw: true }),

  adminProduct: () => request("/admin/product", { auth: true }),
  saveProduct: (id, payload) => request(`/admin/product/${id}`, { method: "PUT", body: payload, auth: true }),

  uploadsReady: () => request("/admin/uploads/status", { auth: true }),
  uploadImages: (files, { folder, onProgress } = {}) =>
    upload(`/admin/uploads${folder ? `?folder=${folder}` : ""}`, files, { auth: true, onProgress }),
  deleteUpload: (publicId) =>
    request(`/admin/uploads?publicId=${encodeURIComponent(publicId)}`, { method: "DELETE", auth: true }),

  adminReviews: (status) => request(`/admin/reviews${status ? `?status=${status}` : ""}`, { auth: true }),
  bulkReviews: (ids, action) =>
    request("/admin/reviews/bulk", { method: "POST", body: { ids, action }, auth: true }),
  updateReview: (id, payload) => request(`/admin/reviews/${id}`, { method: "PATCH", body: payload, auth: true }),
  addReview: (payload) => request("/admin/reviews", { method: "POST", body: payload, auth: true }),
  deleteReview: (id) => request(`/admin/reviews/${id}`, { method: "DELETE", auth: true }),

  adminEnquiries: (status) => request(`/admin/enquiries${status ? `?status=${status}` : ""}`, { auth: true }),
  updateEnquiry: (id, isHandled) =>
    request(`/admin/enquiries/${id}`, { method: "PATCH", body: { isHandled }, auth: true }),
  deleteEnquiry: (id) => request(`/admin/enquiries/${id}`, { method: "DELETE", auth: true }),

  settings: () => request("/admin/settings", { auth: true }),
  saveSettings: (payload) => request("/admin/settings", { method: "PUT", body: payload, auth: true }),
};

/* ---------- Helpers ---------- */
export const inr = (n) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(n) || 0);

const localeOf = () => (currentLang() === "hi" ? "hi-IN" : "en-IN");

export const dateIN = (d) =>
  new Date(d).toLocaleString(localeOf(), {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

export const dayIN = (d) =>
  new Date(d).toLocaleDateString(localeOf(), { day: "2-digit", month: "short", year: "numeric" });
