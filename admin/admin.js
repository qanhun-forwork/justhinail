/* ==========================================================
   Just.hi nail — Admin: lõi (đăng nhập, phiên, phân quyền, nhật ký,
   khung giao diện, Tổng quan, Quản trị viên, Nhật ký, Cài đặt, Tài khoản)
   Các module nội dung & vận hành: admin-content.js, admin-ops.js
   BẢN DEMO: dữ liệu và mật khẩu lưu trên trình duyệt (localStorage).
   ========================================================== */

/* ---------- Helpers ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmt = (n) => (n || 0).toLocaleString("vi-VN") + "đ";
const num = (n) => (n || 0).toLocaleString("vi-VN");
const DB = {
  get(k, d) { try { return JSON.parse(STORE_LS.getItem("jh_" + k)) ?? d; } catch { return d; } },
  set(k, v) { try { STORE_LS.setItem("jh_" + k, JSON.stringify(v)); return true; } catch { toast("Bộ nhớ trình duyệt đã đầy. Hãy xoá bớt ảnh/video trong Thư viện media.", true); return false; } },
  del(k) { STORE_LS.removeItem("jh_" + k); },
};
const uid = (p = "") => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const U = (src) => (!src ? "" : /^(https?:|data:|blob:|\.\.\/|\/)/.test(src) ? src : "../" + src);
const pad = (n) => String(n).padStart(2, "0");
const dt = (iso) => { if (!iso) return "—"; const d = new Date(iso); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const dOnly = (iso) => { if (!iso) return "—"; const d = new Date(iso.length === 10 ? iso + "T00:00" : iso); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`; };
const ago = (iso) => {
  if (!iso) return "—"; const s = (Date.now() - new Date(iso)) / 1000;
  if (s < 60) return "vừa xong"; if (s < 3600) return Math.floor(s / 60) + " phút trước"; if (s < 86400) return Math.floor(s / 3600) + " giờ trước";
  if (s < 86400 * 7) return Math.floor(s / 86400) + " ngày trước"; return dOnly(iso);
};
const dur = (ms) => { const m = Math.round(ms / 6e4); if (m < 60) return m + " phút"; const h = Math.floor(m / 60); return `${h} giờ ${m % 60 ? (m % 60) + " phút" : ""}`.trim(); };
const dayKey = (d = new Date()) => CMS.today(d);
const slug = (t) => String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || uid("x");
const findService = (id) => SERVICE_GROUPS.flatMap((g) => g.items).find((s) => s.id === id);
const findProduct = (id) => PRODUCTS.find((p) => p.id === id);
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : "");

const IC = {
  dash: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>',
  page: '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="m13.5 6.5 4 4"/></svg>',
  article: '<svg viewBox="0 0 24 24"><path d="M5 4h11l3 3v13H5z"/><path d="M9 9h6M9 13h6M9 17h4"/></svg>',
  product: '<svg viewBox="0 0 24 24"><path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  catalog: '<svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h10"/></svg>',
  media: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m21 16-5-5-8 8"/></svg>',
  order: '<svg viewBox="0 0 24 24"><path d="M4 4h2l2 12h11l2-8H7"/><circle cx="9" cy="20" r="1.3"/><circle cx="18" cy="20" r="1.3"/></svg>',
  booking: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  custom: '<svg viewBox="0 0 24 24"><path d="M12 3l2.5 5 5.5.8-4 3.9.9 5.5L12 15.6 7.1 18.2 8 12.7 4 8.8 9.5 8z"/></svg>',
  msg: '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H8l-4 4z"/></svg>',
  users: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5.5 6.5-5.5s5.5 2 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c1.8.8 3 2.6 3.5 5.2"/></svg>',
  chart: '<svg viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  shield: '<svg viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="m9 12 2 2 4-4"/></svg>',
  log: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  me: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
  out: '<svg viewBox="0 0 24 24"><path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/></svg>',
  menu: '<svg viewBox="0 0 24 24"><path d="M3 7h18M3 12h18M3 17h18"/></svg>',
  close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  ext: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/></svg>',
  info: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
  up: '<svg viewBox="0 0 24 24"><path d="m6 15 6-6 6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>',
  trash: '<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
  lock: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  google: '<svg viewBox="0 0 48 48" style="stroke:none"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.9 6.1C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.7 6c4.5-4.2 6.9-10.3 6.9-17.7z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C.9 16.6 0 20.2 0 24s.9 7.4 2.6 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.2 1.5-5 2.3-8.2 2.3-6.3 0-11.6-4.2-13.5-10l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>',
};

/* ---------- Toast / modal / xác nhận ---------- */
function toast(msg, bad) { const t = document.createElement("div"); t.className = "toast" + (bad ? " bad" : ""); t.textContent = msg; $("#toasts").appendChild(t); setTimeout(() => t.remove(), 3600); }
const Modal = {
  open(html, { wide = false, onClose } = {}) {
    const m = $("#modal"); m.innerHTML = `<div class="box ${wide ? "wide" : ""}">${html}</div>`; m.classList.add("open"); Modal._onClose = onClose;
    $$("[data-x]", m).forEach((b) => (b.onclick = () => Modal.close()));
    m.onclick = (e) => { if (e.target === m) Modal.close(); };
    setTimeout(() => { const f = $("input:not([type=hidden]),textarea,select", m); if (f) f.focus(); }, 30);
    return m;
  },
  close(v) { const m = $("#modal"); if (!m.classList.contains("open")) return; m.classList.remove("open"); m.innerHTML = ""; const f = Modal._onClose; Modal._onClose = null; f && f(v); },
};
const head = (t) => `<div class="box-head"><h2>${t}</h2><button class="btn ghost sm" data-x aria-label="Đóng">${IC.close}</button></div>`;
function askConfirm(title, text, okLabel = "Đồng ý", danger = true) {
  return new Promise((res) => {
    let done = false;
    const m = Modal.open(`${head(title)}<div class="box-body"><p>${text}</p></div><div class="box-foot"><button class="btn" data-x>Huỷ</button><button class="btn ${danger ? "danger" : "primary"}" id="okBtn">${okLabel}</button></div>`, { onClose: () => { if (!done) res(false); } });
    $("#okBtn", m).onclick = () => { done = true; Modal.close(); res(true); };
  });
}
function askText(title, label, value = "", placeholder = "") {
  return new Promise((res) => {
    let done = false;
    const m = Modal.open(`${head(title)}<form class="box-body" id="askF"><div class="field"><label>${label}</label><input type="text" id="askV" value="${esc(value)}" placeholder="${esc(placeholder)}"></div><div class="actions" style="justify-content:flex-end"><button type="button" class="btn" data-x>Huỷ</button><button class="btn primary">Xác nhận</button></div></form>`, { onClose: () => { if (!done) res(null); } });
    $("#askF", m).onsubmit = (e) => { e.preventDefault(); done = true; const v = $("#askV", m).value.trim(); Modal.close(); res(v || null); };
  });
}
function lightbox(src) { const d = document.createElement("div"); d.className = "lightbox"; d.innerHTML = `<img src="${esc(src)}" alt="">`; d.onclick = () => d.remove(); document.body.appendChild(d); }

/* ---------- Phân quyền ---------- */
const PERMS = [
  ["pages", "Biên tập trang", "Sửa chữ, ảnh, liên kết, chèn video/khối nhúng trên các trang"],
  ["articles", "Bài viết (Journal)", "Viết, sửa, đăng, hẹn giờ bài viết"],
  ["products", "Sản phẩm", "Thêm, sửa, ẩn sản phẩm Nail Tip"],
  ["catalog", "Dịch vụ, BST & FAQ", "Bảng giá dịch vụ, bộ sưu tập, câu hỏi thường gặp"],
  ["media", "Thư viện media", "Tải ảnh/video lên, gắn link ngoài"],
  ["orders", "Đơn hàng", "Xử lý đơn, thanh toán, giao hàng"],
  ["bookings", "Lịch hẹn", "Xác nhận, đổi, huỷ lịch Studio"],
  ["customs", "Custom Nail", "Xử lý yêu cầu thiết kế riêng"],
  ["messages", "Tin nhắn", "Tin nhắn từ form liên hệ"],
  ["customers", "Khách hàng", "Xem danh sách khách hàng"],
  ["analytics", "Lượng truy cập", "Xem thống kê truy cập website"],
  ["settings", "Cài đặt website", "Thông tin cửa hàng, thanh thông báo, đăng nhập Google"],
];
const PRESETS = {
  "Biên tập nội dung": ["pages", "articles", "products", "catalog", "media", "analytics"],
  "Bán hàng & CSKH": ["orders", "bookings", "customs", "messages", "customers"],
  "Vận hành toàn bộ": PERMS.map((p) => p[0]).filter((p) => p !== "settings"),
};
const COLORS = ["#6e4a55", "#5f7a62", "#7a5a22", "#4a5f7a", "#8d6672", "#5b5550", "#9a6b4f"];

/* ---------- Mật khẩu (SHA-256 + salt) ---------- */
async function hashPw(pw, salt) {
  const data = new TextEncoder().encode(salt + "::" + pw);
  if (window.crypto && crypto.subtle) { const h = await crypto.subtle.digest("SHA-256", data); return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join(""); }
  let h = 2166136261; for (const b of data) { h ^= b; h = Math.imul(h, 16777619); } return "f" + (h >>> 0).toString(16);
}

/* ---------- Kho dữ liệu admin ---------- */
const Users = {
  all: () => DB.get("adm_users", []),
  save: (l) => DB.set("adm_users", l),
  get: (id) => Users.all().find((u) => u.id === id),
  name: (id) => (Users.get(id) || {}).name || (id ? "Đã xoá" : "—"),
  update(id, patch) { const l = Users.all(); const u = l.find((x) => x.id === id); Object.assign(u, patch); Users.save(l); return u; },
};
const Sessions = {
  all: () => DB.get("adm_sessions", []),
  save: (l) => DB.set("adm_sessions", l.slice(-600)),
  online(s) { return !s.end && Date.now() - new Date(s.last) < 90e3; },
  endOf(s) { return s.end || (Date.now() - new Date(s.last) > 90e3 ? s.last : null); },
  reasonLabel(s) {
    if (!s.end) return Sessions.online(s) ? "Đang làm việc" : "Rời đi, không đăng xuất";
    return { logout: "Đăng xuất", timeout: "Hết phiên do không hoạt động", revoked: "Bị Admin cấp cao kết thúc", locked: "Tài khoản bị khoá", replaced: "Đăng nhập lại trên trình duyệt này" }[s.reason] || s.reason;
  },
};
const Logs = {
  all: () => DB.get("adm_logs", []),
  add(entry) { const l = Logs.all(); l.push({ id: uid("L"), at: new Date().toISOString(), ...entry }); DB.set("adm_logs", l.slice(-3000)); },
};
const LOG_TYPES = { auth: "Đăng nhập", page: "Trang", article: "Bài viết", product: "Sản phẩm", catalog: "Dịch vụ/BST/FAQ", media: "Media", order: "Đơn hàng", booking: "Lịch hẹn", custom: "Custom Nail", message: "Tin nhắn", customer: "Khách hàng", settings: "Cài đặt", admin: "Quản trị viên" };

/* ---------- Dữ liệu mẫu ---------- */
async function seed() {
  if (DB.get("adm_seed") === 1) return;
  const now = Date.now(), H = 36e5, D = 864e5;
  const mk = async (id, name, email, pw, role, title, perms, target, color) => { const salt = uid("s"); return { id, name, email, role, title, perms, target, color, status: "active", salt, hash: await hashPw(pw, salt), createdAt: new Date(now - 40 * D).toISOString(), createdBy: role === "super" ? null : "u_owner", lastLogin: null }; };
  const users = [
    await mk("u_owner", "Chủ tiệm Just.hi", "owner@justhinail.vn", "Owner@2026", "super", "Admin cấp cao nhất", [], 0, COLORS[0]),
    await mk("u_linh", "Linh", "linh@justhinail.vn", "Linh@2026", "staff", "Biên tập nội dung", PRESETS["Biên tập nội dung"], 6, COLORS[1]),
    await mk("u_mai", "Mai", "mai@justhinail.vn", "Mai@2026", "staff", "Bán hàng & CSKH", PRESETS["Bán hàng & CSKH"], 0, COLORS[3]),
  ];
  // Phiên & nhật ký 14 ngày qua (dữ liệu mẫu)
  const sessions = [], logs = [];
  const L = (at, uidv, sid, type, action, target) => logs.push({ id: uid("L"), at: new Date(at).toISOString(), uid: uidv, sid, type, action, target, demo: true });
  const ARTS = ARTICLES.slice(0, 4);
  for (let d = 13; d >= 1; d--) {
    const base = new Date(now - d * D); base.setHours(0, 0, 0, 0);
    [["u_linh", 9, 3.5], ["u_mai", 10, 6], ["u_owner", 20, 1]].forEach(([u, h0, len], k) => {
      if ((d + k) % 4 === 3) return; // nghỉ vài ngày
      const st = base.getTime() + h0 * H + ((d * 7 + k * 13) % 50) * 6e4, en = st + len * H - ((d * 3) % 40) * 6e4;
      const sid = uid("S"), reason = (d + k) % 5 === 0 ? "timeout" : "logout";
      sessions.push({ id: sid, uid: u, start: new Date(st).toISOString(), last: new Date(en).toISOString(), end: new Date(en).toISOString(), reason, device: k === 1 ? "iPhone · Safari" : "Mac · Chrome", demo: true });
      L(st, u, sid, "auth", "Đăng nhập", "");
      if (u === "u_linh") {
        if (d % 3 === 1 && ARTS[(d / 3) | 0]) L(st + 40 * 6e4, u, sid, "article", "Đăng bài viết", ARTS[(d / 3) | 0].title);
        if (d % 4 === 2) L(st + 70 * 6e4, u, sid, "page", "Sửa nội dung trang", "Trang chủ");
        if (d % 5 === 0) L(st + 95 * 6e4, u, sid, "product", "Cập nhật sản phẩm", "Winter Ash");
        L(st + 120 * 6e4, u, sid, "media", "Tải lên ảnh", `lookbook-${d}.jpg`);
      }
      if (u === "u_mai") {
        L(st + 30 * 6e4, u, sid, "booking", "Xác nhận lịch hẹn", `BK-09${pad(d)}`);
        if (d % 2) L(st + 80 * 6e4, u, sid, "order", "Cập nhật đơn hàng: Đang thực hiện", `JH2599${pad(d)}`);
        if (d % 3 === 0) L(st + 150 * 6e4, u, sid, "custom", "Báo giá Custom Nail", `CN-08${pad(d)}`);
      }
      if (u === "u_owner" && d % 6 === 2) L(st + 20 * 6e4, u, sid, "admin", "Cập nhật quyền", "Linh");
      L(en, u, sid, "auth", reason === "logout" ? "Đăng xuất" : "Hết phiên do không hoạt động", "");
    });
  }
  users.forEach((u) => { const s = sessions.filter((x) => x.uid === u.id).pop(); if (s) u.lastLogin = s.start; });
  logs.sort((a, b) => a.at.localeCompare(b.at)); sessions.sort((a, b) => a.start.localeCompare(b.start));
  DB.set("adm_users", users); DB.set("adm_sessions", sessions); DB.set("adm_logs", logs);

  // Bài viết: gắn người viết + trạng thái (lưu bản sao vào CMS)
  if (!DB.get("cms_articles", null)) {
    DB.set("cms_articles", ARTICLES.map((a, i) => ({ ...a, status: "published", createdBy: i < 4 ? "u_linh" : "u_owner", createdAt: a.date + "T09:00:00.000Z", updatedAt: a.date + "T09:00:00.000Z", publishedAt: a.date })));
    replaceArr(ARTICLES, DB.get("cms_articles"));
  }
  // Đơn hàng / lịch hẹn mẫu (giống trang công khai) + người xử lý
  if (!DB.get("seeded_v1")) {
    const iso = (o) => dayKey(new Date(now + o * D));
    DB.set("bookings", [
      { id: "BK-1001", service: "art-2", date: iso(1), time: "14:30", name: "Khách demo", phone: "0900000001", email: "", status: "confirmed", createdAt: new Date().toISOString(), refs: [], note: "" },
      { id: "BK-1002", service: "one-color", date: iso(2), time: "11:00", name: "Khách demo", phone: "0900000002", email: "", status: "confirmed", createdAt: new Date().toISOString(), refs: [], note: "" },
      { id: "BK-1003", service: "spa-care", date: iso(2), time: "16:00", name: "Khách demo", phone: "0900000003", email: "", status: "pending", createdAt: new Date().toISOString(), refs: [], note: "" },
    ]);
    DB.set("orders", [{ code: "JH260001", createdAt: new Date(now - 3 * D).toISOString(), phone: "0900000000", name: "Khách demo",
      items: [{ id: "winter-ash", qty: 1, size: "S", shape: "oval", length: "short" }], subtotal: 450000, shipping: 40000, discount: 0, total: 490000,
      payment: "paid", status: "shipping", shipMethod: "domestic", address: "Hà Nội" }]);
    DB.set("seeded_v1", true);
  }
  const orders = DB.get("orders", []);
  orders.forEach((o) => { if (!o.handledBy && o.code === "JH260001") { o.handledBy = "u_mai"; o.history = [{ at: new Date(now - 2 * D).toISOString(), by: "u_mai", text: "Thanh toán: Đã thanh toán" }, { at: new Date(now - D).toISOString(), by: "u_mai", text: "Trạng thái: Đang giao" }]; } });
  DB.set("orders", orders);
  const bk = DB.get("bookings", []);
  bk.forEach((b) => { if (!b.handledBy && b.status === "confirmed") { b.handledBy = "u_mai"; b.history = [{ at: new Date(now - 5 * H).toISOString(), by: "u_mai", text: "Trạng thái: Đã xác nhận" }]; } });
  DB.set("bookings", bk);

  // Lượt truy cập 30 ngày (dữ liệu mẫu, đánh dấu demo)
  const st = DB.get("stats", { days: {} });
  const pagesW = { index: 34, "nail-tip": 22, product: 18, studio: 9, booking: 6, journal: 5, article: 4, "custom-nail": 4, about: 3, contact: 2 };
  const refs = { "Trực tiếp": 40, "instagram.com": 30, "facebook.com": 12, "google.com": 10, "tiktok.com": 8 };
  for (let d = 30; d >= 1; d--) {
    const k = dayKey(new Date(now - d * D)); if (st.days[k]) continue;
    const wk = new Date(now - d * D).getDay(), base = 90 + (30 - d) * 3 + (wk === 0 || wk === 6 ? 45 : 0) + ((d * 37) % 23);
    const v = Math.round(base * 2.6), u = base;
    const day = { v, u, pages: {}, ref: {}, dev: { m: Math.round(u * .72), d: u - Math.round(u * .72) }, demo: true };
    Object.entries(pagesW).forEach(([p, w]) => (day.pages[p] = Math.round((v * w) / 107)));
    Object.entries(refs).forEach(([r, w]) => (day.ref[r] = Math.round((u * w) / 100)));
    st.days[k] = day;
  }
  st.demo = true; DB.set("stats", st);
  DB.set("adm_seed", 1);
}
function replaceArr(arr, val) { if (Array.isArray(val)) arr.splice(0, arr.length, ...val); }

/* ---------- Phiên đăng nhập ---------- */
const Auth = {
  me: null, sid: null, lastAct: Date.now(),
  timeoutMin() { return (DB.get("cms_settings", {}) || {}).sessionTimeout || 30; },
  session() { return Sessions.all().find((s) => s.id === DB.get("adm_current", null)); },
  check() {
    const s = Auth.session();
    if (!s) return null;
    const u = Users.get(s.uid);
    if (s.end) { DB.del("adm_current"); if (s.reason === "revoked" || s.reason === "locked") Auth.flash = s.reason; return null; }
    if (!u || u.status !== "active") { Auth.end(s.id, "locked"); DB.del("adm_current"); Auth.flash = "locked"; return null; }
    if (Date.now() - new Date(s.last) > Auth.timeoutMin() * 6e4) { Auth.end(s.id, "timeout"); DB.del("adm_current"); Auth.flash = "timeout"; return null; }
    Auth.me = u; Auth.sid = s.id; return u;
  },
  async login(email, pw) {
    email = email.trim().toLowerCase();
    const att = DB.get("adm_attempts", {}); const a = att[email] || { n: 0, until: 0 };
    if (a.until > Date.now()) return `Đăng nhập sai nhiều lần. Thử lại sau ${Math.ceil((a.until - Date.now()) / 6e4)} phút.`;
    const u = Users.all().find((x) => x.email.toLowerCase() === email);
    const ok = u && (await hashPw(pw, u.salt)) === u.hash;
    if (!ok) { a.n++; if (a.n >= 5) { a.until = Date.now() + 5 * 6e4; a.n = 0; } att[email] = a; DB.set("adm_attempts", att); return "Email hoặc mật khẩu không đúng."; }
    if (u.status !== "active") return "Tài khoản đang bị khoá. Liên hệ Admin cấp cao.";
    delete att[email]; DB.set("adm_attempts", att);
    const old = Auth.session(); if (old && !old.end) Auth.end(old.id, "replaced");
    const ua = navigator.userAgent;
    const device = `${/iPhone|iPad/.test(ua) ? "iPhone/iPad" : /Android/.test(ua) ? "Android" : /Mac/.test(ua) ? "Mac" : /Windows/.test(ua) ? "Windows" : "Máy tính"} · ${/Edg\//.test(ua) ? "Edge" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : /Firefox\//.test(ua) ? "Firefox" : "Trình duyệt"}`;
    const s = { id: uid("S"), uid: u.id, start: new Date().toISOString(), last: new Date().toISOString(), end: null, reason: null, device };
    const all = Sessions.all(); all.push(s); Sessions.save(all);
    Users.update(u.id, { lastLogin: s.start });
    DB.set("adm_current", s.id); Auth.me = u; Auth.sid = s.id; Auth.lastAct = Date.now();
    log("auth", "Đăng nhập", device);
    return null;
  },
  end(sid, reason) { const l = Sessions.all(); const s = l.find((x) => x.id === sid); if (s && !s.end) { s.end = new Date().toISOString(); s.reason = reason; if (reason === "timeout") s.end = s.last; Sessions.save(l); Logs.add({ uid: s.uid, sid, type: "auth", action: { logout: "Đăng xuất", timeout: "Hết phiên do không hoạt động", revoked: "Phiên bị Admin cấp cao kết thúc", locked: "Bị đăng xuất do tài khoản bị khoá", replaced: "Kết thúc phiên cũ" }[reason] || reason, target: "" }); } },
  logout() { if (Auth.sid) { Auth.end(Auth.sid, "logout"); } DB.del("adm_current"); Auth.me = null; Auth.sid = null; render(); },
  beat() {
    if (!Auth.me) return;
    const s = Auth.session();
    if (!s || s.end || Auth.check() === null) { Auth.me = null; render(); return; }
    if (Date.now() - Auth.lastAct > Auth.timeoutMin() * 6e4) { Auth.end(s.id, "timeout"); DB.del("adm_current"); Auth.me = null; Auth.flash = "timeout"; render(); return; }
    const l = Sessions.all(); const x = l.find((y) => y.id === s.id); x.last = new Date().toISOString(); Sessions.save(l);
    Auth.me = Users.get(s.uid);
  },
};
function can(p) { const u = Auth.me; return !!u && (u.role === "super" || (u.perms || []).includes(p)); }
const isSuper = () => Auth.me && Auth.me.role === "super";
function log(type, action, target = "", detail = "") { if (!Auth.me) return; Logs.add({ uid: Auth.me.id, sid: Auth.sid, type, action, target, detail }); }
function avatar(u, lg) { const n = (u && u.name) || "?"; return `<span class="av ${lg ? "lg" : ""}" style="background:${(u && u.color) || "#8a8580"}">${esc(n.trim()[0] || "?").toUpperCase()}</span>`; }

/* ---------- Định tuyến ---------- */
const ROUTES = {}; // name -> { title, icon, perm, group, render(el, arg), nav }
const NAV_ORDER = [
  ["", [["dash"]]],
  ["Nội dung", [["pages"], ["articles"], ["products"], ["catalog"], ["media"]]],
  ["Vận hành", [["orders"], ["bookings"], ["customs"], ["messages"], ["customers"]]],
  ["Phân tích", [["analytics"]]],
  ["Quản trị", [["admins"], ["logs"], ["settings"]]],
];
function route() { const h = location.hash.replace(/^#\/?/, "").split("/"); return { name: h[0] || "dash", arg: decodeURIComponent(h.slice(1).join("/")) }; }
function go(name, arg) { location.hash = "#/" + name + (arg ? "/" + encodeURIComponent(arg) : ""); }
function allowed(r) { return !r.perm || (r.perm === "super" ? isSuper() : can(r.perm)); }

/* ---------- Giao diện chính ---------- */
function render() {
  const app = $("#app");
  if (!Auth.me && !Auth.check()) return renderLogin(app);
  const { name, arg } = route();
  const r = ROUTES[name] && allowed(ROUTES[name]) ? ROUTES[name] : null;
  const counts = {
    orders: DB.get("orders", []).filter((o) => ["pending"].includes(o.status) || o.payment !== "paid").filter((o) => o.status !== "cancelled").length,
    bookings: DB.get("bookings", []).filter((b) => b.status === "pending").length,
    customs: DB.get("customs", []).filter((c) => ["new", "pending"].includes(c.status)).length,
    messages: DB.get("messages", []).filter((m) => !m.handled).length,
  };
  const nav = NAV_ORDER.map(([g, items]) => {
    const links = items.map(([n]) => ROUTES[n]).filter((x) => x && allowed(x));
    if (!links.length) return "";
    return (g ? `<div class="grp">${g}</div>` : "") + links.map((x) => `<a href="#/${x.name}" class="${x.name === (r && (r.parent || r.name)) ? "active" : ""}">${IC[x.icon]}<span>${x.title}</span>${counts[x.name] ? `<span class="count">${counts[x.name]}</span>` : ""}</a>`).join("");
  }).join("");
  const me = Auth.me;
  app.innerHTML = `<div class="shell">
    <aside class="side" id="side">
      <a class="brand" href="#/dash"><img src="../assets/img/brand/favicon-64.png" alt=""><div><b>Just.hi nail</b><small>Quản trị website</small></div></a>
      <nav>${nav}<div class="grp">Cá nhân</div><a href="#/me" class="${name === "me" ? "active" : ""}">${IC.me}<span>Tài khoản của tôi</span></a></nav>
      <div class="side-foot"><a href="../index.html" target="_blank" rel="noopener">${"Xem website ↗"}</a><br>Bản demo · dữ liệu lưu trên trình duyệt này</div>
    </aside>
    <div class="side-backdrop" id="sideBg"></div>
    <div class="main">
      <header class="top">
        <button class="btn ghost sm menu-btn" id="menuBtn" aria-label="Menu">${IC.menu}</button>
        <div class="crumb"><span class="crumb-root">Just.hi Admin / </span><b>${r ? r.title : "Không có quyền"}</b></div>
        <div class="spacer"></div>
        <span class="small muted nowrap" id="sessInfo"></span>
        <a class="me-chip" href="#/me" style="text-decoration:none;color:inherit">${avatar(me)}<span class="who">${esc(me.name)}<small>${me.role === "super" ? "Admin cấp cao nhất" : esc(me.title || "Quản trị viên")}</small></span></a>
        <button class="btn sm" id="logoutBtn" aria-label="Đăng xuất">${IC.out}<span class="lo-t">Đăng xuất</span></button>
      </header>
      <div class="content" id="view"></div>
    </div></div>`;
  $("#logoutBtn").onclick = () => { Auth.logout(); toast("Đã đăng xuất"); };
  $("#menuBtn").onclick = () => { $("#side").classList.add("open"); $("#sideBg").classList.add("open"); };
  $("#sideBg").onclick = () => { $("#side").classList.remove("open"); $("#sideBg").classList.remove("open"); };
  sessInfo();
  const view = $("#view");
  if (!r) { view.innerHTML = `<div class="card empty-state"><h2>Bạn chưa được cấp quyền vào mục này</h2><p>Liên hệ Admin cấp cao nhất để được phân quyền.</p><a class="btn" href="#/dash">Về Tổng quan</a></div>`; return; }
  document.title = `${r.title} | Just.hi Admin`;
  try { r.render(view, arg); } catch (e) { console.error(e); view.innerHTML = `<div class="card">Có lỗi khi hiển thị mục này: ${esc(e.message)}</div>`; }
}
function sessInfo() {
  const s = Auth.session(); const el = $("#sessInfo"); if (!s || !el) return;
  el.textContent = `Phiên bắt đầu ${dt(s.start).slice(-5)} · ${dur(Date.now() - new Date(s.start))}`;
}
function renderLogin(app) {
  const flash = { revoked: "Phiên làm việc của bạn đã bị Admin cấp cao kết thúc.", locked: "Tài khoản của bạn đã bị khoá.", timeout: "Phiên làm việc đã hết do không hoạt động. Vui lòng đăng nhập lại." }[Auth.flash];
  Auth.flash = null;
  document.title = "Đăng nhập | Just.hi Admin";
  app.innerHTML = `<div class="login-wrap">
    <div class="login-art"><div class="la-text"><b>Little nuance,<br><em>lasting love.</em></b><span>Khu vực quản trị website Just.hi nail</span></div></div>
    <div class="login-box"><form class="login-card" id="loginF">
      <div class="brand"><img src="../assets/img/brand/favicon-64.png" alt=""><div><b>Just.hi Admin</b><div class="small muted">Đăng nhập để quản trị website</div></div></div>
      ${flash ? `<div class="demo-note">${IC.info}<span>${flash}</span></div>` : ""}
      <div class="field"><label for="lE">Email</label><input type="email" id="lE" required autocomplete="username"></div>
      <div class="field"><label for="lP">Mật khẩu</label><input type="password" id="lP" required autocomplete="current-password"></div>
      <p class="small" id="lErr" style="color:var(--bad);min-height:1.4em;margin:0 0 8px"></p>
      <button class="btn primary block" style="height:44px">Đăng nhập</button>
      <div class="demo-creds"><b>Tài khoản demo</b> (bấm để điền):
        <button type="button" data-e="owner@justhinail.vn" data-p="Owner@2026">Admin cấp cao nhất · owner@justhinail.vn / Owner@2026</button>
        <button type="button" data-e="linh@justhinail.vn" data-p="Linh@2026">Biên tập nội dung · linh@justhinail.vn / Linh@2026</button>
        <button type="button" data-e="mai@justhinail.vn" data-p="Mai@2026">Bán hàng &amp; CSKH · mai@justhinail.vn / Mai@2026</button>
      </div>
      <p class="small muted" style="margin-top:14px">Bản demo: tài khoản, mật khẩu và dữ liệu lưu trên trình duyệt này. Khi chạy thật cần máy chủ xác thực.</p>
    </form></div></div>`;
  $$(".demo-creds button").forEach((b) => (b.onclick = () => { $("#lE").value = b.dataset.e; $("#lP").value = b.dataset.p; }));
  $("#loginF").onsubmit = async (e) => {
    e.preventDefault(); $("#lErr").textContent = "";
    const err = await Auth.login($("#lE").value, $("#lP").value);
    if (err) { $("#lErr").textContent = err; return; }
    toast(`Xin chào, ${Auth.me.name}`); if (!location.hash) go("dash"); else render();
  };
}

/* ---------- Biểu đồ cột (1 chuỗi) ---------- */
function barChart(data, { h = 220, label = "lượt xem" } = {}) {
  // data: [{k: "2026-12-01", v: 12, l: "01/12"}]
  const W = 720, pl = 40, pr = 6, pt = 12, pb = 26, iw = W - pl - pr, ih = h - pt - pb;
  const max = Math.max(1, ...data.map((d) => d.v)); const step = Math.pow(10, Math.floor(Math.log10(max))); const top = Math.ceil(max / step) * step || 1;
  const n = data.length, slot = iw / n, bw = Math.max(4, Math.min(28, slot - 2));
  const ticks = [0, .5, 1].map((t) => Math.round(top * t));
  const every = Math.ceil(n / 8);
  const bars = data.map((d, i) => {
    const x = pl + i * slot + (slot - bw) / 2, bh = Math.max(d.v ? 2 : 0, (d.v / top) * ih), y = pt + ih - bh, r = Math.min(4, bw / 2, bh);
    const path = bh ? `M${x},${pt + ih} V${y + r} Q${x},${y} ${x + r},${y} H${x + bw - r} Q${x + bw},${y} ${x + bw},${y + r} V${pt + ih} Z` : "";
    return `<path class="bar" data-i="${i}" d="${path}"/><rect class="hit" data-i="${i}" x="${pl + i * slot}" y="${pt}" width="${slot}" height="${ih}"/>` +
      (i % every === 0 || i === n - 1 ? `<text class="axis-t" x="${x + bw / 2}" y="${h - 8}" text-anchor="middle">${d.l}</text>` : "");
  }).join("");
  const grid = ticks.map((t) => { const y = pt + ih - (t / top) * ih; return `<line class="grid-line" x1="${pl}" x2="${W - pr}" y1="${y}" y2="${y}"/><text class="axis-t" x="${pl - 8}" y="${y + 4}" text-anchor="end">${num(t)}</text>`; }).join("");
  const id = uid("c");
  setTimeout(() => {
    const box = document.getElementById(id); if (!box) return; const tip = $(".chart-tip", box), svg = $("svg", box);
    $$(".hit", box).forEach((hit) => {
      hit.onmouseenter = () => {
        const i = +hit.dataset.i, d = data[i]; $$(".bar", box).forEach((b) => b.classList.toggle("dim", +b.dataset.i !== i));
        const sr = svg.getBoundingClientRect(), k = sr.width / W; tip.innerHTML = `${d.full || d.l}<br><b>${num(d.v)}</b> ${label}`;
        tip.style.left = (pl + i * slot + slot / 2) * k + "px"; tip.style.top = (pt + ih - (d.v / top) * ih) * k + "px"; tip.style.opacity = 1;
      };
    });
    svg.onmouseleave = () => { tip.style.opacity = 0; $$(".bar", box).forEach((b) => b.classList.remove("dim")); };
  });
  return `<div class="chart" id="${id}"><svg viewBox="0 0 ${W} ${h}" role="img" aria-label="Biểu đồ ${label} theo ngày">${grid}${bars}</svg><div class="chart-tip"></div></div>`;
}
function statsRange(days) {
  const st = DB.get("stats", { days: {} }); const out = [];
  for (let i = days - 1; i >= 0; i--) { const d = new Date(Date.now() - i * 864e5), k = dayKey(d); const x = st.days[k] || { v: 0, u: 0, pages: {}, ref: {}, dev: { m: 0, d: 0 } }; out.push({ k, ...x, l: `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`, full: dOnly(k) }); }
  return { list: out, demo: !!st.demo };
}

/* ---------- Thống kê theo admin ---------- */
function adminStats(u, days = 30) {
  const since = Date.now() - days * 864e5;
  const ses = Sessions.all().filter((s) => s.uid === u.id && new Date(s.start) > since);
  const online = ses.reduce((t, s) => t + (new Date(Sessions.endOf(s) || new Date()) - new Date(s.start)), 0);
  const logs = Logs.all().filter((l) => l.uid === u.id && new Date(l.at) > since && l.type !== "auth");
  const month = new Date(); month.setDate(1); month.setHours(0, 0, 0, 0);
  const postsMonth = ARTICLES.filter((a) => a.createdBy === u.id && a.status === "published" && a.date <= dayKey() && new Date(a.date + "T00:00") >= month).length;
  const handled = ["orders", "bookings", "customs"].reduce((t, k) => t + DB.get(k, []).filter((x) => x.handledBy === u.id).length, 0)
    + Logs.all().filter((l) => l.demo && l.uid === u.id && ["order", "booking", "custom"].includes(l.type) && new Date(l.at) > since).length;
  const live = Sessions.all().some((s) => s.uid === u.id && Sessions.online(s));
  return { sessions: ses.length, online, actions: logs.length, postsMonth, handled, live };
}

/* ==================== TỔNG QUAN ==================== */
ROUTES.dash = { name: "dash", title: "Tổng quan", icon: "dash", render(el) {
  const me = Auth.me; const { list } = statsRange(14);
  const t = list[list.length - 1], y = list[list.length - 2];
  const diff = y.v ? Math.round(((t.v - y.v) / y.v) * 100) : 0;
  const orders = DB.get("orders", []), bookings = DB.get("bookings", []), customs = DB.get("customs", []);
  const month = new Date(); month.setDate(1);
  const postsMonth = ARTICLES.filter((a) => a.status === "published" && new Date(a.date + "T00:00") >= new Date(month.toDateString())).length;
  const kpi = (label, val, sub, ic, href) => `<a class="kpi" href="${href || "#/dash"}" style="color:inherit;text-decoration:none"><div class="k-label">${IC[ic]} ${label}</div><div class="k-val">${val}</div><div class="k-sub">${sub}</div></a>`;
  const k = [];
  if (can("analytics")) k.push(kpi("Lượt xem hôm nay", num(t.v), `<span class="${diff >= 0 ? "up" : "down"}">${diff >= 0 ? "▲" : "▼"} ${Math.abs(diff)}%</span> so với hôm qua`, "chart", "#/analytics"));
  if (can("orders")) k.push(kpi("Đơn cần xử lý", orders.filter((o) => !["completed", "cancelled"].includes(o.status)).length, `${orders.filter((o) => o.payment !== "paid" && o.status !== "cancelled").length} đơn chưa thanh toán`, "order", "#/orders"));
  if (can("bookings")) k.push(kpi("Lịch chờ xác nhận", bookings.filter((b) => b.status === "pending").length, `${bookings.filter((b) => b.date === dayKey() && b.status !== "cancelled").length} lịch hôm nay`, "booking", "#/bookings"));
  if (can("customs")) k.push(kpi("Custom Nail mới", customs.filter((c) => ["new", "pending"].includes(c.status)).length, "yêu cầu chờ báo giá", "custom", "#/customs"));
  if (can("articles")) k.push(kpi("Bài đăng tháng này", postsMonth, `${ARTICLES.filter((a) => a.status === "draft").length} bài nháp · ${ARTICLES.filter((a) => a.status === "published" && a.date > dayKey()).length} hẹn giờ`, "article", "#/articles"));

  const team = Users.all().filter((u) => u.role !== "super");
  const teamRows = team.map((u) => { const s = adminStats(u); const pct = u.target ? Math.min(100, Math.round((s.postsMonth / u.target) * 100)) : null;
    return `<tr class="clickable" data-u="${u.id}"><td><div style="display:flex;gap:10px;align-items:center">${avatar(u)}<div><b>${esc(u.name)}</b><div class="small muted">${esc(u.title || "")}</div></div></div></td>
      <td><span class="dot ${s.live ? "on" : ""}"></span> ${s.live ? "Đang online" : u.status === "locked" ? `<span class="pill bad">Đã khoá</span>` : ago(u.lastLogin)}</td>
      <td>${u.target ? `<div style="display:flex;gap:8px;align-items:center"><div class="progress" style="flex:1"><span style="width:${pct}%"></span></div><span class="small nowrap">${s.postsMonth}/${u.target}</span></div>` : `<span class="small muted">${s.postsMonth} bài</span>`}</td>
      <td>${s.handled}</td><td>${s.actions}</td><td>${dur(s.online)}</td></tr>`; }).join("");
  const feedLogs = Logs.all().filter((l) => isSuper() || l.uid === me.id).slice(-12).reverse();
  el.innerHTML = `<div class="page-head"><div><h1>Xin chào, ${esc(me.name)}</h1><p>${me.role === "super" ? "Bạn có toàn quyền với website và đội ngũ quản trị." : `Quyền của bạn: ${(me.perms || []).map((p) => (PERMS.find((x) => x[0] === p) || [, p])[1]).join(", ") || "chưa có"}`}</p></div>
      <div class="actions"><a class="btn" href="../index.html" target="_blank" rel="noopener">${IC.ext} Xem website</a>${can("articles") ? `<a class="btn primary" href="#/article/new">${IC.plus} Viết bài mới</a>` : ""}</div></div>
    ${k.length ? `<div class="kpis">${k.join("")}</div>` : ""}
    <div class="grid ${can("analytics") ? "g-7-5" : ""}">
      ${can("analytics") ? `<div class="card"><div class="card-head"><h2>Lượt xem 14 ngày</h2><a class="linkish" href="#/analytics">Chi tiết →</a></div>${barChart(list)}</div>` : ""}
      <div class="card"><div class="card-head"><h2>${isSuper() ? "Hoạt động gần đây" : "Hoạt động của tôi"}</h2>${isSuper() ? `<a class="linkish" href="#/logs">Toàn bộ nhật ký →</a>` : ""}</div>${feed(feedLogs)}</div>
    </div>
    ${isSuper() ? `<div class="card" style="margin-top:18px"><div class="card-head"><div><h2>Đội ngũ quản trị · 30 ngày</h2><p class="small muted" style="margin:0">Tiến độ đăng bài theo chỉ tiêu tháng, việc đã xử lý, thời gian làm việc. Bấm vào một người để xem chi tiết.</p></div><a class="btn sm" href="#/admins">Quản lý quản trị viên</a></div>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Quản trị viên</th><th>Trạng thái</th><th>Bài đăng tháng / chỉ tiêu</th><th>Việc đã xử lý</th><th>Thao tác</th><th>Thời gian làm việc</th></tr></thead><tbody>${teamRows || `<tr><td colspan="6" class="empty-state">Chưa có quản trị viên cấp dưới.</td></tr>`}</tbody></table></div></div>` : ""}`;
  $$("[data-u]", el).forEach((r) => (r.onclick = () => go("admin", r.dataset.u)));
}};
function feed(logs) {
  if (!logs.length) return `<div class="empty-state">Chưa có hoạt động.</div>`;
  return `<ul class="feed">${logs.map((l) => { const u = Users.get(l.uid); return `<li>${avatar(u)}<div class="what"><b>${esc(u ? u.name : "Đã xoá")}</b> ${esc(l.action.toLowerCase())}${l.target ? `: <span>${esc(l.target)}</span>` : ""}<div class="small muted">${LOG_TYPES[l.type] || l.type}${l.demo ? " · dữ liệu mẫu" : ""}</div></div><span class="when" title="${dt(l.at)}">${ago(l.at)}</span></li>`; }).join("")}</ul>`;
}

/* ==================== QUẢN TRỊ VIÊN ==================== */
ROUTES.admins = { name: "admins", title: "Quản trị viên", icon: "shield", perm: "super", render(el) {
  const users = Users.all();
  el.innerHTML = `<div class="page-head"><div><h1>Quản trị viên</h1><p>Tạo tài khoản admin cấp dưới, phân quyền từng mục, khoá tài khoản và kết thúc phiên đăng nhập.</p></div>
    <div class="actions"><button class="btn primary" id="newAdm">${IC.plus} Thêm quản trị viên</button></div></div>
    <div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Quản trị viên</th><th>Vai trò & quyền</th><th>Trạng thái</th><th>Đăng nhập gần nhất</th><th></th></tr></thead><tbody>
    ${users.map((u) => { const live = Sessions.all().filter((s) => s.uid === u.id && Sessions.online(s)); return `<tr>
      <td><div style="display:flex;gap:10px;align-items:center;cursor:pointer" data-open="${u.id}">${avatar(u)}<div><b>${esc(u.name)}</b>${u.id === Auth.me.id ? ` <span class="pill">Bạn</span>` : ""}<div class="small muted">${esc(u.email)}</div></div></div></td>
      <td>${u.role === "super" ? `<span class="pill plum">${IC.shield} Admin cấp cao nhất</span><div class="small muted" style="margin-top:4px">Toàn quyền</div>` : `<b class="small">${esc(u.title || "Quản trị viên")}</b><div class="chips" style="margin-top:5px">${(u.perms || []).map((p) => `<span class="pill">${(PERMS.find((x) => x[0] === p) || [, p])[1]}</span>`).join("") || `<span class="small muted">Chưa có quyền</span>`}</div>`}</td>
      <td>${u.status === "locked" ? `<span class="pill bad">${IC.lock} Đã khoá</span>` : live.length ? `<span class="pill ok"><span class="dot on"></span> Đang online</span>` : `<span class="pill">Hoạt động</span>`}</td>
      <td class="small">${u.lastLogin ? `${dt(u.lastLogin)}<div class="muted">${ago(u.lastLogin)}</div>` : "Chưa đăng nhập"}</td>
      <td class="nowrap"><button class="btn sm" data-open="${u.id}">Chi tiết</button> ${u.role !== "super" ? `<button class="btn sm" data-edit="${u.id}">Sửa quyền</button>` : ""}</td></tr>`; }).join("")}
    </tbody></table></div></div>`;
  $$("[data-open]", el).forEach((b) => (b.onclick = () => go("admin", b.dataset.open)));
  $$("[data-edit]", el).forEach((b) => (b.onclick = () => adminForm(Users.get(b.dataset.edit))));
  $("#newAdm").onclick = () => adminForm(null);
}};
function adminForm(u) {
  const isNew = !u; u = u || { name: "", email: "", title: "", perms: [], target: 0 };
  const m = Modal.open(`${head(isNew ? "Thêm quản trị viên" : "Sửa quyền: " + esc(u.name))}<form class="box-body" id="admF">
    <div class="form-grid"><div class="field"><label>Họ tên</label><input type="text" id="aN" value="${esc(u.name)}" required></div>
      <div class="field"><label>Email đăng nhập</label><input type="email" id="aE" value="${esc(u.email)}" required></div>
      <div class="field"><label>Chức danh</label><input type="text" id="aT" value="${esc(u.title || "")}" placeholder="VD: Biên tập nội dung"></div>
      <div class="field"><label>Chỉ tiêu bài viết / tháng</label><input type="number" id="aG" min="0" value="${u.target || 0}"><span class="hint">0 = không đặt chỉ tiêu</span></div>
      ${isNew ? `<div class="field full"><label>Mật khẩu tạm</label><input type="text" id="aP" required minlength="8" value="Justhi@${Math.floor(1000 + Math.random() * 9000)}"><span class="hint">Gửi cho người dùng; họ đổi lại ở "Tài khoản của tôi".</span></div>` : ""}</div>
    <div class="lbl" style="margin:4px 0 8px">Quyền truy cập · mẫu nhanh: ${Object.keys(PRESETS).map((p) => `<button type="button" class="chip" data-preset="${esc(p)}">${esc(p)}</button>`).join(" ")}</div>
    <div class="perm-grid">${PERMS.map(([k, n, d]) => `<label class="check"><input type="checkbox" value="${k}" ${u.perms.includes(k) ? "checked" : ""}><span><b>${n}</b><br><span class="small muted">${d}</span></span></label>`).join("")}</div>
    <p class="small muted" style="margin:10px 0 0">Quản lý quản trị viên và xem nhật ký là quyền riêng của Admin cấp cao nhất.</p>
    <div class="actions" style="justify-content:flex-end;margin-top:16px"><button type="button" class="btn" data-x>Huỷ</button><button class="btn primary">${isNew ? "Tạo tài khoản" : "Lưu thay đổi"}</button></div></form>`, { wide: true });
  $$("[data-preset]", m).forEach((b) => (b.onclick = () => { const p = PRESETS[b.dataset.preset]; $$(".perm-grid input", m).forEach((c) => (c.checked = p.includes(c.value))); if (!$("#aT", m).value) $("#aT", m).value = b.dataset.preset; }));
  $("#admF", m).onsubmit = async (e) => {
    e.preventDefault();
    const email = $("#aE", m).value.trim().toLowerCase();
    if (Users.all().some((x) => x.email.toLowerCase() === email && x.id !== u.id)) return toast("Email này đã có tài khoản", true);
    const perms = $$(".perm-grid input:checked", m).map((c) => c.value);
    const data = { name: $("#aN", m).value.trim(), email, title: $("#aT", m).value.trim(), perms, target: +$("#aG", m).value || 0 };
    if (isNew) {
      const salt = uid("s"); const pw = $("#aP", m).value;
      const l = Users.all(); l.push({ id: uid("u_"), role: "staff", status: "active", color: COLORS[l.length % COLORS.length], salt, hash: await hashPw(pw, salt), createdAt: new Date().toISOString(), createdBy: Auth.me.id, lastLogin: null, ...data });
      Users.save(l); log("admin", "Tạo quản trị viên", data.name, perms.join(", ")); toast(`Đã tạo tài khoản. Mật khẩu tạm: ${pw}`);
    } else {
      const before = (u.perms || []).join(","); Users.update(u.id, data);
      log("admin", "Cập nhật quyền", data.name, `${before} → ${perms.join(",")}`); toast("Đã lưu quyền truy cập");
    }
    Modal.close(); render();
  };
}
ROUTES.admin = { name: "admin", parent: "admins", title: "Chi tiết quản trị viên", icon: "shield", perm: "super", render(el, id) {
  const u = Users.get(id); if (!u) { el.innerHTML = `<div class="card empty-state">Không tìm thấy quản trị viên.</div>`; return; }
  const s30 = adminStats(u, 30);
  const ses = Sessions.all().filter((s) => s.uid === u.id).reverse();
  const logs = Logs.all().filter((l) => l.uid === u.id).reverse();
  const posts = ARTICLES.filter((a) => a.createdBy === u.id);
  const handled = [...DB.get("orders", []).filter((o) => o.handledBy === u.id).map((o) => ["Đơn hàng", o.code, o.status, "#/orders"]),
    ...DB.get("bookings", []).filter((b) => b.handledBy === u.id).map((b) => ["Lịch hẹn", b.id, b.status, "#/bookings"]),
    ...DB.get("customs", []).filter((c) => c.handledBy === u.id).map((c) => ["Custom Nail", c.id, c.status, "#/customs"])];
  const live = ses.filter(Sessions.online);
  const self = u.id === Auth.me.id;
  el.innerHTML = `<p><a href="#/admins" class="linkish">← Quản trị viên</a></p>
    <div class="page-head"><div style="display:flex;gap:14px;align-items:center">${avatar(u, true)}<div><h1 style="margin:0">${esc(u.name)}</h1><p>${esc(u.email)} · ${u.role === "super" ? "Admin cấp cao nhất" : esc(u.title || "Quản trị viên")} · tạo ${dOnly(u.createdAt)}</p></div></div>
      <div class="actions">${!self && u.role !== "super" ? `
        <button class="btn" id="aEdit">Sửa quyền</button>
        <button class="btn" id="aReset">Đặt lại mật khẩu</button>
        ${live.length ? `<button class="btn" id="aKick">Kết thúc phiên đang mở</button>` : ""}
        <button class="btn ${u.status === "locked" ? "" : "danger"}" id="aLock">${u.status === "locked" ? "Mở khoá" : "Khoá tài khoản"}</button>
        <button class="btn danger" id="aDel">${IC.trash} Xoá</button>` : `<a class="btn" href="#/me">Tài khoản của tôi</a>`}</div></div>
    <div class="kpis">
      <div class="kpi"><div class="k-label">Trạng thái</div><div class="k-val" style="font-size:22px;margin-top:10px">${u.status === "locked" ? "Đã khoá" : live.length ? `<span class="dot on"></span> Đang online` : "Ngoại tuyến"}</div><div class="k-sub">Đăng nhập gần nhất: ${u.lastLogin ? dt(u.lastLogin) : "—"}</div></div>
      <div class="kpi"><div class="k-label">Phiên làm việc · 30 ngày</div><div class="k-val">${s30.sessions}</div><div class="k-sub">Tổng ${dur(s30.online)}</div></div>
      <div class="kpi"><div class="k-label">Bài đăng tháng này</div><div class="k-val">${s30.postsMonth}${u.target ? `<span class="small muted"> / ${u.target}</span>` : ""}</div><div class="k-sub">${posts.length} bài do người này tạo</div></div>
      <div class="kpi"><div class="k-label">Việc đã xử lý · 30 ngày</div><div class="k-val">${s30.handled}</div><div class="k-sub">${s30.actions} thao tác trên website</div></div>
    </div>
    <div class="card"><div class="tabs" id="dTabs"><button data-t="ses" class="active">Phiên đăng nhập</button><button data-t="act">Hoạt động</button><button data-t="posts">Bài viết</button><button data-t="handled">Đơn & lịch đã xử lý</button></div>
      <div data-p="ses">${sessionTable(ses.slice(0, 60), false)}</div>
      <div data-p="act" hidden>${logTable(logs.slice(0, 150), false)}</div>
      <div data-p="posts" hidden>${posts.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Bài viết</th><th>Trạng thái</th><th>Ngày đăng</th><th>Cập nhật</th></tr></thead><tbody>${posts.map((a) => `<tr><td><a href="#/article/${a.id}">${esc(a.title)}</a></td><td>${artStatus(a)}</td><td>${dOnly(a.date)}</td><td class="small">${dt(a.updatedAt)}</td></tr>`).join("")}</tbody></table></div>` : `<div class="empty-state">Chưa có bài viết.</div>`}</div>
      <div data-p="handled" hidden>${handled.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Loại</th><th>Mã</th><th>Trạng thái</th></tr></thead><tbody>${handled.map(([t, c, s, h]) => `<tr><td>${t}</td><td><a href="${h}">${esc(c)}</a></td><td>${esc(s)}</td></tr>`).join("")}</tbody></table></div>` : `<div class="empty-state">Chưa xử lý đơn/lịch nào (dữ liệu mẫu nằm trong tab Hoạt động).</div>`}</div>
    </div>`;
  $$("#dTabs button", el).forEach((b) => (b.onclick = () => { $$("#dTabs button", el).forEach((x) => x.classList.toggle("active", x === b)); $$("[data-p]", el).forEach((p) => (p.hidden = p.dataset.p !== b.dataset.t)); }));
  if (self || u.role === "super") return;
  $("#aEdit").onclick = () => adminForm(u);
  $("#aReset").onclick = async () => { const pw = "Justhi@" + Math.floor(1000 + Math.random() * 9000); const salt = uid("s"); Users.update(u.id, { salt, hash: await hashPw(pw, salt) }); log("admin", "Đặt lại mật khẩu", u.name); Modal.open(`${head("Mật khẩu mới")}<div class="box-body"><p>Mật khẩu tạm của <b>${esc(u.name)}</b>:</p><p style="font:500 22px/1 monospace;background:var(--sand);padding:12px;border-radius:8px">${pw}</p><p class="small muted">Gửi cho người dùng qua kênh riêng. Họ nên đổi lại sau khi đăng nhập.</p></div><div class="box-foot"><button class="btn primary" data-x>Đã ghi lại</button></div>`); };
  if ($("#aKick")) $("#aKick").onclick = () => { live.forEach((s) => Auth.end(s.id, "revoked")); log("admin", "Kết thúc phiên đăng nhập", u.name); toast("Đã kết thúc phiên. Người dùng sẽ bị đăng xuất trong vài giây."); render(); };
  $("#aLock").onclick = async () => {
    const lock = u.status !== "locked";
    if (lock && !(await askConfirm("Khoá tài khoản?", `<b>${esc(u.name)}</b> sẽ bị đăng xuất và không thể đăng nhập cho đến khi được mở khoá.`, "Khoá tài khoản"))) return;
    Users.update(u.id, { status: lock ? "locked" : "active" }); if (lock) Sessions.all().filter((s) => s.uid === u.id && !s.end).forEach((s) => Auth.end(s.id, "locked"));
    log("admin", lock ? "Khoá tài khoản" : "Mở khoá tài khoản", u.name); toast(lock ? "Đã khoá tài khoản" : "Đã mở khoá"); render();
  };
  $("#aDel").onclick = async () => {
    if (!(await askConfirm("Xoá quản trị viên?", `Tài khoản <b>${esc(u.name)}</b> sẽ bị xoá. Nhật ký và bài viết của người này vẫn được giữ lại.`, "Xoá vĩnh viễn"))) return;
    Sessions.all().filter((s) => s.uid === u.id && !s.end).forEach((s) => Auth.end(s.id, "revoked"));
    Users.save(Users.all().filter((x) => x.id !== u.id)); log("admin", "Xoá quản trị viên", u.name); toast("Đã xoá"); go("admins");
  };
}};
function sessionTable(list, withUser = true) {
  if (!list.length) return `<div class="empty-state">Chưa có phiên đăng nhập.</div>`;
  return `<div class="tbl-wrap"><table class="tbl"><thead><tr>${withUser ? "<th>Quản trị viên</th>" : ""}<th>Bắt đầu</th><th>Kết thúc</th><th>Thời lượng</th><th>Kết thúc vì</th><th>Thiết bị</th>${isSuper() ? "<th></th>" : ""}</tr></thead><tbody>
    ${list.map((s) => { const u = Users.get(s.uid), end = Sessions.endOf(s), live = Sessions.online(s); return `<tr>${withUser ? `<td><div style="display:flex;gap:8px;align-items:center">${avatar(u)}${esc(u ? u.name : "Đã xoá")}</div></td>` : ""}
      <td class="nowrap">${dt(s.start)}</td><td class="nowrap">${live ? `<span class="pill ok"><span class="dot on"></span> Đang online</span>` : dt(end)}</td><td>${dur(new Date(end || new Date()) - new Date(s.start))}</td>
      <td class="small">${Sessions.reasonLabel(s)}${s.demo ? `<div class="muted">dữ liệu mẫu</div>` : ""}</td><td class="small">${esc(s.device || "")}</td>
      ${isSuper() ? `<td>${!s.end && s.id !== Auth.sid && u && u.role !== "super" ? `<button class="btn sm danger" data-kick="${s.id}">Kết thúc</button>` : ""}</td>` : ""}</tr>`; }).join("")}</tbody></table></div>`;
}
function logTable(list, withUser = true) {
  if (!list.length) return `<div class="empty-state">Không có hoạt động phù hợp.</div>`;
  return `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Thời gian</th>${withUser ? "<th>Quản trị viên</th>" : ""}<th>Mục</th><th>Thao tác</th><th>Đối tượng</th></tr></thead><tbody>
    ${list.map((l) => { const u = Users.get(l.uid); return `<tr><td class="nowrap small">${dt(l.at)}</td>${withUser ? `<td><div style="display:flex;gap:8px;align-items:center">${avatar(u)}${esc(u ? u.name : "Đã xoá")}</div></td>` : ""}<td><span class="pill">${LOG_TYPES[l.type] || l.type}</span></td><td>${esc(l.action)}${l.demo ? ` <span class="small muted">(mẫu)</span>` : ""}</td><td class="small">${esc(l.target || "")}${l.detail ? `<div class="muted">${esc(l.detail)}</div>` : ""}</td></tr>`; }).join("")}</tbody></table></div>`;
}
document.addEventListener("click", (e) => { const b = e.target.closest("[data-kick]"); if (!b) return; const s = Sessions.all().find((x) => x.id === b.dataset.kick); Auth.end(b.dataset.kick, "revoked"); log("admin", "Kết thúc phiên đăng nhập", Users.name(s && s.uid)); toast("Đã kết thúc phiên"); render(); });

/* ==================== NHẬT KÝ ==================== */
ROUTES.logs = { name: "logs", title: "Phiên & nhật ký", icon: "log", perm: "super", render(el) {
  const st = ROUTES.logs.st = ROUTES.logs.st || { tab: "act", u: "", t: "", from: "", to: "", q: "" };
  const users = Users.all();
  const inRange = (iso) => (!st.from || iso.slice(0, 10) >= st.from) && (!st.to || iso.slice(0, 10) <= st.to);
  let logs = Logs.all().filter((l) => (!st.u || l.uid === st.u) && (!st.t || l.type === st.t) && inRange(l.at) && (!st.q || `${l.action} ${l.target} ${l.detail || ""}`.toLowerCase().includes(st.q.toLowerCase()))).reverse();
  const ses = Sessions.all().filter((s) => (!st.u || s.uid === st.u) && inRange(s.start)).reverse();
  el.innerHTML = `<div class="page-head"><div><h1>Phiên đăng nhập & nhật ký</h1><p>Ai đăng nhập lúc nào, kết thúc khi nào, đã làm gì trên website.</p></div><div class="actions"><button class="btn" id="csv">Xuất CSV</button></div></div>
    <div class="card"><div class="tabs"><button data-t="act" class="${st.tab === "act" ? "active" : ""}">Nhật ký thao tác (${logs.length})</button><button data-t="ses" class="${st.tab === "ses" ? "active" : ""}">Phiên đăng nhập (${ses.length})</button></div>
      <div class="toolbar"><select id="fU"><option value="">Tất cả quản trị viên</option>${users.map((u) => `<option value="${u.id}" ${st.u === u.id ? "selected" : ""}>${esc(u.name)}</option>`).join("")}</select>
        ${st.tab === "act" ? `<select id="fT"><option value="">Mọi mục</option>${Object.entries(LOG_TYPES).map(([k, v]) => `<option value="${k}" ${st.t === k ? "selected" : ""}>${v}</option>`).join("")}</select><input type="search" id="fQ" placeholder="Tìm thao tác, đối tượng…" value="${esc(st.q)}">` : ""}
        <label class="small muted">Từ <input type="date" id="fF" value="${st.from}" style="width:auto"></label><label class="small muted">đến <input type="date" id="fTo" value="${st.to}" style="width:auto"></label></div>
      ${st.tab === "act" ? logTable(logs.slice(0, 400)) : sessionTable(ses.slice(0, 300))}</div>`;
  const re = () => ROUTES.logs.render(el);
  $$(".tabs button", el).forEach((b) => (b.onclick = () => { st.tab = b.dataset.t; re(); }));
  $("#fU", el).onchange = (e) => { st.u = e.target.value; re(); };
  if ($("#fT", el)) $("#fT", el).onchange = (e) => { st.t = e.target.value; re(); };
  if ($("#fQ", el)) $("#fQ", el).onchange = (e) => { st.q = e.target.value; re(); };
  $("#fF", el).onchange = (e) => { st.from = e.target.value; re(); };
  $("#fTo", el).onchange = (e) => { st.to = e.target.value; re(); };
  $("#csv", el).onclick = () => {
    const rows = st.tab === "act" ? [["Thời gian", "Quản trị viên", "Mục", "Thao tác", "Đối tượng", "Chi tiết"], ...logs.map((l) => [dt(l.at), Users.name(l.uid), LOG_TYPES[l.type] || l.type, l.action, l.target || "", l.detail || ""])]
      : [["Quản trị viên", "Bắt đầu", "Kết thúc", "Thời lượng (phút)", "Kết thúc vì", "Thiết bị"], ...ses.map((s) => { const e2 = Sessions.endOf(s); return [Users.name(s.uid), dt(s.start), e2 ? dt(e2) : "Đang online", Math.round((new Date(e2 || new Date()) - new Date(s.start)) / 6e4), Sessions.reasonLabel(s), s.device || ""]; })];
    download(`justhi-${st.tab === "act" ? "nhat-ky" : "phien"}-${dayKey()}.csv`, "\ufeff" + rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n"), "text/csv");
  };
}};
function download(name, text, type) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }

/* ==================== CÀI ĐẶT ==================== */
ROUTES.settings = { name: "settings", title: "Cài đặt website", icon: "gear", perm: "settings", render(el) {
  const s = Object.assign({ sessionTimeout: 30 }, DB.get("cms_settings", {}) || {});
  const v = (k) => esc(s[k] ?? STORE[k] ?? "");
  const so = (k) => esc((s.social || {})[k] ?? STORE.social[k] ?? "");
  el.innerHTML = `<div class="page-head"><div><h1>Cài đặt website</h1><p>Thông tin hiển thị ở chân trang, trang Liên hệ, thanh thông báo và đăng nhập Google cho khách.</p></div></div>
    <form id="setF"><div class="grid g2">
      <div class="card"><h2>Thông tin cửa hàng</h2>
        <div class="form-grid"><div class="field"><label>Tên cửa hàng</label><input type="text" id="sName" value="${v("name")}"></div><div class="field"><label>Khẩu hiệu</label><input type="text" id="sTag" value="${v("tagline")}"></div>
        <div class="field"><label>Số điện thoại / WhatsApp</label><input type="text" id="sPhone" value="${v("phone")}"></div><div class="field"><label>Email</label><input type="email" id="sEmail" value="${v("email")}"></div>
        <div class="field full"><label>Địa chỉ Studio</label><input type="text" id="sAddr" value="${v("address")}"></div>
        <div class="field full"><label>Giờ mở cửa (mỗi dòng: Ngày | Giờ)</label><textarea id="sHours" style="min-height:70px">${esc((s.hours || STORE.hours).map((h) => h.join(" | ")).join("\n"))}</textarea></div>
        <div class="field full"><label>Thanh thông báo đầu trang</label><input type="text" id="sAnn" value="${esc(s.announce || "")}" placeholder="Để trống = dùng câu mặc định (có bản dịch EN/JA)"></div></div></div>
      <div class="card"><h2>Mạng xã hội & đặt hàng</h2>
        <div class="form-grid">${[["instagram", "Instagram"], ["facebook", "Facebook"], ["tiktok", "TikTok"], ["threads", "Threads"], ["pinterest", "Pinterest"], ["whatsapp", "WhatsApp"]].map(([k, n]) => `<div class="field"><label>${n}</label><input type="url" data-so="${k}" value="${so(k)}"></div>`).join("")}
        <div class="field"><label>Tên Instagram</label><input type="text" id="sIg" value="${v("igHandle")}"></div><div class="field"><label>Link nhắn tin IG (đặt hàng)</label><input type="url" id="sDM" value="${v("igDM")}"></div></div></div>
      <div class="card"><h2>${IC.google} Đăng nhập Google cho khách hàng</h2>
        <div class="field"><label>Google OAuth Client ID</label><input type="text" id="sGid" value="${esc(s.googleClientId || "")}" placeholder="xxxxxxxx.apps.googleusercontent.com"><span class="hint">Để trống: nút "Tiếp tục với Google" chạy ở chế độ mô phỏng.</span></div>
        <details class="small"><summary style="cursor:pointer;color:var(--plum)">Cách lấy Client ID</summary><ol style="padding-left:18px;margin:8px 0 0">
          <li>Vào Google Cloud Console → APIs &amp; Services → Credentials.</li><li>Tạo OAuth client ID loại <b>Web application</b>.</li>
          <li>Ở "Authorized JavaScript origins" thêm tên miền website (VD: <code>https://loccoc.com.vn</code>, <code>https://justhinail.vn</code>).</li>
          <li>Dán Client ID vào ô trên rồi bấm Lưu. Khi có máy chủ riêng, nên xác minh mã đăng nhập (ID token) phía máy chủ.</li></ol></details></div>
      <div class="card"><h2>Bảo mật quản trị</h2>
        <div class="field"><label>Tự đăng xuất khi không hoạt động (phút)</label><input type="number" id="sTo" min="5" max="480" value="${s.sessionTimeout}"></div>
        <p class="small muted">Đăng nhập sai 5 lần liên tiếp sẽ bị khoá 5 phút. Admin cấp cao nhất có thể kết thúc phiên của bất kỳ ai ở mục Quản trị viên.</p>
        ${isSuper() ? `<hr style="border:0;border-top:1px solid var(--line);margin:16px 0"><h3>Sao lưu dữ liệu</h3><p class="small muted">Xuất toàn bộ nội dung, tài khoản, nhật ký ra file JSON để chuyển sang máy khác hoặc lưu trữ.</p>
          <div class="actions"><button type="button" class="btn" id="exp">Xuất file sao lưu</button><label class="btn">Nhập từ file<input type="file" id="imp" accept="application/json" hidden></label><button type="button" class="btn danger" id="rst">Xoá toàn bộ dữ liệu demo</button></div>` : ""}</div>
    </div><div class="actions" style="margin-top:18px;justify-content:flex-end"><button class="btn primary">Lưu cài đặt</button></div></form>`;
  $("#setF", el).onsubmit = (e) => {
    e.preventDefault();
    const social = {}; $$("[data-so]", el).forEach((i) => (social[i.dataset.so] = i.value.trim()));
    const hours = $("#sHours", el).value.split("\n").map((l) => l.split("|").map((x) => x.trim())).filter((x) => x[0]);
    const ns = { name: $("#sName", el).value.trim(), tagline: $("#sTag", el).value.trim(), phone: $("#sPhone", el).value.trim(), email: $("#sEmail", el).value.trim(), address: $("#sAddr", el).value.trim(),
      hours, announce: $("#sAnn", el).value.trim(), social, igHandle: $("#sIg", el).value.trim(), igDM: $("#sDM", el).value.trim(), googleClientId: $("#sGid", el).value.trim(), sessionTimeout: Math.max(5, +$("#sTo", el).value || 30) };
    if (DB.set("cms_settings", ns)) { log("settings", "Cập nhật cài đặt website", ""); toast("Đã lưu cài đặt"); }
  };
  if (!isSuper()) return;
  $("#exp", el).onclick = () => { const out = {}; lsKeys().filter((k) => k.startsWith("jh_")).forEach((k) => (out[k] = STORE_LS.getItem(k))); download(`justhi-sao-luu-${dayKey()}.json`, JSON.stringify(out), "application/json"); log("settings", "Xuất file sao lưu", ""); };
  $("#imp", el).onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try { const data = JSON.parse(await f.text()); if (!(await askConfirm("Nhập dữ liệu?", "Dữ liệu hiện tại trên trình duyệt này sẽ bị thay bằng nội dung file sao lưu.", "Nhập"))) return;
      Object.entries(data).forEach(([k, v]) => k.startsWith("jh_") && STORE_LS.setItem(k, v)); toast("Đã nhập dữ liệu. Đang tải lại…"); setTimeout(() => location.reload(), 800);
    } catch { toast("File không hợp lệ", true); }
  };
  $("#rst", el).onclick = async () => { if (!(await askConfirm("Xoá toàn bộ dữ liệu demo?", "Mọi nội dung đã sửa, đơn hàng, lịch hẹn, tài khoản admin và nhật ký trên trình duyệt này sẽ bị xoá và tạo lại dữ liệu mẫu.", "Xoá tất cả"))) return;
    lsKeys().filter((k) => k.startsWith("jh_")).forEach((k) => STORE_LS.removeItem(k)); location.hash = ""; location.reload(); };
}};

/* ==================== TÀI KHOẢN CỦA TÔI ==================== */
ROUTES.me = { name: "me", title: "Tài khoản của tôi", icon: "me", render(el) {
  const u = Auth.me;
  const ses = Sessions.all().filter((s) => s.uid === u.id).reverse().slice(0, 30);
  const logs = Logs.all().filter((l) => l.uid === u.id).reverse().slice(0, 100);
  el.innerHTML = `<div class="page-head"><div style="display:flex;gap:14px;align-items:center">${avatar(u, true)}<div><h1 style="margin:0">${esc(u.name)}</h1><p>${esc(u.email)} · ${u.role === "super" ? "Admin cấp cao nhất" : esc(u.title || "Quản trị viên")}</p></div></div></div>
    <div class="grid g2"><form class="card" id="meF"><h2>Thông tin</h2><div class="field"><label>Họ tên</label><input type="text" id="mN" value="${esc(u.name)}" required></div>
      <div class="field"><label>Email đăng nhập</label><input type="email" value="${esc(u.email)}" disabled><span class="hint">${u.role === "super" ? "" : "Liên hệ Admin cấp cao để đổi email."}</span></div><button class="btn primary">Lưu</button></form>
    <form class="card" id="pwF"><h2>Đổi mật khẩu</h2><div class="field"><label>Mật khẩu hiện tại</label><input type="password" id="p0" required autocomplete="current-password"></div>
      <div class="field"><label>Mật khẩu mới</label><input type="password" id="p1" required minlength="8" autocomplete="new-password"><span class="hint">Tối thiểu 8 ký tự, nên có chữ hoa, số và ký tự đặc biệt.</span></div>
      <div class="field"><label>Nhập lại mật khẩu mới</label><input type="password" id="p2" required minlength="8" autocomplete="new-password"></div><button class="btn primary">Đổi mật khẩu</button></form></div>
    <div class="card" style="margin-top:18px"><div class="tabs" id="mTabs"><button data-t="ses" class="active">Phiên đăng nhập của tôi</button><button data-t="act">Hoạt động của tôi</button></div>
      <div data-p="ses">${sessionTable(ses, false)}</div><div data-p="act" hidden>${logTable(logs, false)}</div></div>`;
  $$("#mTabs button", el).forEach((b) => (b.onclick = () => { $$("#mTabs button", el).forEach((x) => x.classList.toggle("active", x === b)); $$("[data-p]", el).forEach((p) => (p.hidden = p.dataset.p !== b.dataset.t)); }));
  $("#meF", el).onsubmit = (e) => { e.preventDefault(); Users.update(u.id, { name: $("#mN", el).value.trim() }); Auth.me = Users.get(u.id); log("admin", "Cập nhật thông tin cá nhân", Auth.me.name); toast("Đã lưu"); render(); };
  $("#pwF", el).onsubmit = async (e) => {
    e.preventDefault();
    if ((await hashPw($("#p0", el).value, u.salt)) !== u.hash) return toast("Mật khẩu hiện tại không đúng", true);
    if ($("#p1", el).value !== $("#p2", el).value) return toast("Hai mật khẩu mới không khớp", true);
    const salt = uid("s"); Users.update(u.id, { salt, hash: await hashPw($("#p1", el).value, salt) }); Auth.me = Users.get(u.id);
    log("admin", "Đổi mật khẩu", ""); toast("Đã đổi mật khẩu"); e.target.reset();
  };
}};

/* ---------- Khởi động ---------- */
Object.entries(ROUTES).forEach(([k, r]) => (r.name = k));
document.addEventListener("DOMContentLoaded", async () => {
  Object.entries(ROUTES).forEach(([k, r]) => (r.name = k));
  await seed();
  Auth.check();
  render();
  addEventListener("hashchange", () => { if (window.__dirtyGuard && !window.__dirtyGuard()) return; render(); window.scrollTo(0, 0); });
  ["click", "keydown", "mousemove", "scroll", "touchstart"].forEach((ev) => addEventListener(ev, () => (Auth.lastAct = Date.now()), { passive: true, capture: true }));
  setInterval(() => { Auth.beat(); sessInfo(); }, 15000);
  addEventListener("storage", (e) => { if (e.key === "jh_adm_current" || e.key === "jh_adm_users") { Auth.me = null; Auth.check(); render(); } });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) Auth.beat(); });
});
