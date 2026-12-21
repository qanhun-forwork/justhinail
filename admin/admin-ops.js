/* ==========================================================
   Just.hi nail — Admin: vận hành & phân tích
   Đơn hàng, Lịch hẹn, Custom Nail, Tin nhắn, Khách hàng, Lượng truy cập
   Mỗi thay đổi ghi lại "người xử lý" + lịch sử + nhật ký.
   ========================================================== */
const BK = { pending: "Chờ xác nhận", confirmed: "Đã xác nhận", completed: "Hoàn thành", cancelled: "Đã huỷ" };
const CR = { new: "Yêu cầu mới", pending: "Chờ khách xác nhận", confirmed: "Đã xác nhận", progress: "Đang thực hiện", completed: "Hoàn thành", cancelled: "Đã huỷ" };
const OD = { pending: "Chờ thanh toán", paid: "Đã thanh toán", making: "Đang thực hiện", shipping: "Đang giao", completed: "Hoàn thành", cancelled: "Đã huỷ" };
const PAY = { unpaid: "Chưa thanh toán", paid: "Đã thanh toán" };
const tone = (s) => (["completed", "confirmed", "paid"].includes(s) ? "ok" : s === "cancelled" ? "bad" : ["pending", "new", "unpaid"].includes(s) ? "warn" : "plum");
const sel = (map, val, attr) => `<select ${attr}>${Object.entries(map).map(([k, v]) => `<option value="${k}" ${k === val ? "selected" : ""}>${v}</option>`).join("")}</select>`;
const staffFor = (perm) => Users.all().filter((u) => u.status === "active" && (u.role === "super" || (u.perms || []).includes(perm)));
const assignSel = (perm, val, attr) => `<select ${attr}><option value="">— Chưa giao —</option>${staffFor(perm).map((u) => `<option value="${u.id}" ${u.id === val ? "selected" : ""}>${esc(u.name)}</option>`).join("")}</select>`;
const thumbs = (arr) => `<div class="thumbs">${(arr || []).map((r) => `<img src="${esc(typeof r === "string" ? r : r.src)}" alt="" data-big>`).join("")}</div>`;
const histHTML = (h) => (h && h.length ? `<details><summary class="small" style="cursor:pointer;color:var(--plum)">Lịch sử (${h.length})</summary><ul class="history">${h.slice().reverse().map((x) => `<li>${dt(x.at)} · <b>${esc(Users.name(x.by))}</b>: ${esc(x.text)}</li>`).join("")}</ul></details>` : "");
/* Ghi thay đổi cho một bản ghi (đơn/lịch/custom) */
function track(key, idField, id, patch, text, type) {
  const l = DB.get(key, []); const it = l.find((x) => x[idField] === id); if (!it) return null;
  Object.assign(it, patch); if (!("handledBy" in patch)) it.handledBy = it.handledBy || Auth.me.id;
  (it.history = it.history || []).push({ at: new Date().toISOString(), by: Auth.me.id, text });
  DB.set(key, l); log(type, text, id); return it;
}
function opsFilter(st, list, statusMap, dateOf) {
  return list.filter((x) => (!st.s || x.status === st.s) && (!st.mine || x.handledBy === Auth.me.id) && (!st.q || JSON.stringify([x.name, x.phone, x.email, x.code, x.id]).toLowerCase().includes(st.q.toLowerCase())));
}
function opsToolbar(st, statusMap, list) {
  return `<div class="toolbar"><div class="chips"><button class="chip ${!st.s ? "active" : ""}" data-s="">Tất cả (${list.length})</button>${Object.entries(statusMap).map(([k, v]) => { const n = list.filter((x) => x.status === k).length; return n ? `<button class="chip ${st.s === k ? "active" : ""}" data-s="${k}">${v} (${n})</button>` : ""; }).join("")}</div>
    <label class="check"><input type="checkbox" id="mine" ${st.mine ? "checked" : ""}> Việc của tôi</label><input type="search" id="oq" placeholder="Tìm tên, SĐT, mã…" value="${esc(st.q || "")}"></div>`;
}
function bindOps(el, st, rerender) {
  $$("[data-s]", el).forEach((b) => (b.onclick = () => { st.s = b.dataset.s; rerender(); }));
  $("#mine", el).onchange = (e) => { st.mine = e.target.checked; rerender(); };
  $("#oq", el).onchange = (e) => { st.q = e.target.value; rerender(); };
  $$("[data-big]", el).forEach((i) => (i.onclick = () => lightbox(i.src)));
}

/* ==================== ĐƠN HÀNG ==================== */
ROUTES.orders = { title: "Đơn hàng", icon: "order", perm: "orders", render(el) {
  const st = ROUTES.orders.st = ROUTES.orders.st || {};
  const all = DB.get("orders", []).slice().reverse();
  const list = opsFilter(st, all);
  const re = () => ROUTES.orders.render(el);
  el.innerHTML = `<div class="page-head"><div><h1>Đơn hàng</h1><p>Đơn đặt Nail Tip. Khách thanh toán trước 100% và chốt đơn qua Instagram. Mỗi thay đổi ghi lại người xử lý.</p></div></div>
    <div class="card">${opsToolbar(st, OD, all)}<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Mã đơn</th><th>Khách hàng</th><th>Sản phẩm</th><th>Tổng</th><th>Thanh toán</th><th>Trạng thái</th><th>Người xử lý</th></tr></thead><tbody>
    ${list.map((o) => `<tr><td><b>${esc(o.code)}</b><div class="small muted">${dt(o.createdAt)}</div>${histHTML(o.history)}</td>
      <td>${esc(o.name)}<div class="small muted">${esc(o.phone)}${o.ig ? "<br>" + esc(o.ig) : ""}<br>${esc(o.address || "")}</div></td>
      <td class="small">${(o.items || []).map((i) => { const p = findProduct(i.id); return `${esc(p ? p.name : i.id)} ×${i.qty}${i.size ? ` (${esc(i.size)}${i.shape ? ", " + cap(i.shape) : ""})` : ""}${i.customSizes ? `<br><span class="muted">${esc(i.customSizes)}</span>` : ""}`; }).join("<br>")}</td>
      <td class="nowrap">${fmt(o.total)}</td><td>${sel(PAY, o.payment || "unpaid", `data-pay="${esc(o.code)}"`)}</td><td>${sel(OD, o.status, `data-od="${esc(o.code)}"`)}</td>
      <td>${assignSel("orders", o.handledBy, `data-as="${esc(o.code)}"`)}</td></tr>`).join("") || `<tr><td colspan="7" class="empty-state">Không có đơn hàng phù hợp.</td></tr>`}</tbody></table></div></div>`;
  bindOps(el, st, re);
  $$("[data-pay]", el).forEach((s) => (s.onchange = () => { track("orders", "code", s.dataset.pay, { payment: s.value }, `Thanh toán: ${PAY[s.value]}`, "order"); toast("Đã cập nhật thanh toán"); re(); }));
  $$("[data-od]", el).forEach((s) => (s.onchange = () => { track("orders", "code", s.dataset.od, { status: s.value }, `Trạng thái: ${OD[s.value]}`, "order"); toast(`${s.dataset.od}: ${OD[s.value]}`); re(); }));
  $$("[data-as]", el).forEach((s) => (s.onchange = () => { track("orders", "code", s.dataset.as, { handledBy: s.value || null }, `Giao cho: ${s.value ? Users.name(s.value) : "chưa giao"}`, "order"); toast("Đã giao việc"); re(); }));
}};

/* ==================== LỊCH HẸN ==================== */
ROUTES.bookings = { title: "Lịch hẹn", icon: "booking", perm: "bookings", render(el) {
  const st = ROUTES.bookings.st = ROUTES.bookings.st || {};
  const all = DB.get("bookings", []).slice().sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const list = opsFilter(st, all);
  const re = () => ROUTES.bookings.render(el);
  el.innerHTML = `<div class="page-head"><div><h1>Lịch hẹn Studio</h1><p>Xác nhận lịch, kiểm tra trùng giờ, giao cho nhân viên phụ trách.</p></div></div>
    <div class="card">${opsToolbar(st, BK, all)}<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Mã</th><th>Ngày & giờ</th><th>Khách hàng</th><th>Dịch vụ</th><th>Ảnh mẫu</th><th>Ghi chú</th><th>Trạng thái</th><th>Người xử lý</th></tr></thead><tbody>
    ${list.map((b) => `<tr><td><b>${esc(b.id)}</b>${b.customId ? `<div class="small muted">${esc(b.customId)}</div>` : ""}${histHTML(b.history)}</td><td class="nowrap">${dOnly(b.date)}<br><b>${esc(b.time)}</b>${b.date === dayKey() ? ` <span class="pill plum">Hôm nay</span>` : ""}</td>
      <td>${esc(b.name)}<div class="small muted">${esc(b.phone)}${b.email ? "<br>" + esc(b.email) : ""}</div></td><td class="small">${esc((findService(b.service) || {}).name || b.service)}</td><td>${thumbs(b.refs)}</td>
      <td class="small">${esc(b.designNote || "")} ${esc(b.note || "")}</td><td>${sel(BK, b.status, `data-bk="${esc(b.id)}"`)}</td><td>${assignSel("bookings", b.handledBy, `data-as="${esc(b.id)}"`)}</td></tr>`).join("") || `<tr><td colspan="8" class="empty-state">Không có lịch hẹn phù hợp.</td></tr>`}</tbody></table></div></div>`;
  bindOps(el, st, re);
  $$("[data-bk]", el).forEach((s) => (s.onchange = () => {
    const l = DB.get("bookings", []); const it = l.find((x) => x.id === s.dataset.bk);
    if (s.value === "confirmed" && l.some((x) => x !== it && x.date === it.date && x.time === it.time && x.status === "confirmed")) { toast("Trùng khung giờ với một lịch đã xác nhận!", true); s.value = it.status; return; }
    track("bookings", "id", it.id, { status: s.value }, `Trạng thái: ${BK[s.value]}`, "booking"); toast(`${it.id}: ${BK[s.value]}`); re();
  }));
  $$("[data-as]", el).forEach((s) => (s.onchange = () => { track("bookings", "id", s.dataset.as, { handledBy: s.value || null }, `Giao cho: ${s.value ? Users.name(s.value) : "chưa giao"}`, "booking"); re(); }));
}};

/* ==================== CUSTOM NAIL ==================== */
ROUTES.customs = { title: "Custom Nail", icon: "custom", perm: "customs", render(el) {
  const st = ROUTES.customs.st = ROUTES.customs.st || {};
  const all = DB.get("customs", []).slice().reverse();
  const list = opsFilter(st, all);
  const re = () => ROUTES.customs.render(el);
  el.innerHTML = `<div class="page-head"><div><h1>Yêu cầu Custom Nail</h1><p>Yêu cầu thiết kế riêng gửi từ website.</p></div></div>
    <div class="card">${opsToolbar(st, CR, all)}${list.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Mã</th><th>Khách hàng</th><th>Ảnh tham khảo</th><th>Tuỳ chọn</th><th>Ý tưởng</th><th>Trạng thái</th><th>Người xử lý</th></tr></thead><tbody>
    ${list.map((c) => `<tr><td><b>${esc(c.id)}</b><div class="small muted">${dt(c.createdAt)}</div>${histHTML(c.history)}</td><td>${esc(c.name)}<div class="small muted">${esc(c.phone)}${c.ig ? "<br>" + esc(c.ig) : ""}</div></td><td>${thumbs(c.refs)}</td>
      <td class="small">${cap(c.shape)} · ${cap(c.length)} · ${esc(c.size)}<br>${esc((c.colors || []).join(", "))}<br>${c.qty} bộ · ${esc(c.budget)}</td><td class="small">${esc(c.idea)}</td>
      <td>${sel(CR, c.status, `data-cr="${esc(c.id)}"`)}</td><td>${assignSel("customs", c.handledBy, `data-as="${esc(c.id)}"`)}</td></tr>`).join("")}</tbody></table></div>`
      : `<div class="empty-state">Chưa có yêu cầu. Thử gửi một yêu cầu tại <a href="../custom-nail.html" target="_blank" rel="noopener">trang Custom Nail</a>.</div>`}</div>`;
  bindOps(el, st, re);
  $$("[data-cr]", el).forEach((s) => (s.onchange = () => { track("customs", "id", s.dataset.cr, { status: s.value }, `Trạng thái: ${CR[s.value]}`, "custom"); toast("Đã cập nhật"); re(); }));
  $$("[data-as]", el).forEach((s) => (s.onchange = () => { track("customs", "id", s.dataset.as, { handledBy: s.value || null }, `Giao cho: ${s.value ? Users.name(s.value) : "chưa giao"}`, "custom"); re(); }));
}};

/* ==================== TIN NHẮN ==================== */
ROUTES.messages = { title: "Tin nhắn", icon: "msg", perm: "messages", render(el) {
  const l = DB.get("messages", []); l.forEach((m, i) => (m.id = m.id || "MS" + (i + 1))); DB.set("messages", l);
  const list = l.slice().reverse();
  el.innerHTML = `<div class="page-head"><div><h1>Tin nhắn liên hệ</h1><p>Tin nhắn gửi từ form trang Contact.</p></div></div>
    <div class="card">${list.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Thời gian</th><th>Người gửi</th><th>Chủ đề</th><th>Nội dung</th><th>Xử lý</th></tr></thead><tbody>
    ${list.map((m) => `<tr><td class="small nowrap">${dt(m.at)}</td><td>${esc(m.name)}<div class="small muted">${esc(m.email)}${m.phone ? "<br>" + esc(m.phone) : ""}</div></td><td>${esc(m.topic)}</td><td>${esc(m.msg)}</td>
      <td>${m.handled ? `<span class="pill ok">Đã trả lời</span><div class="small muted">${esc(Users.name(m.handledBy))} · ${ago(m.handledAt)}</div>` : `<button class="btn sm" data-done="${m.id}">Đánh dấu đã trả lời</button>`}</td></tr>`).join("")}</tbody></table></div>`
      : `<div class="empty-state">Chưa có tin nhắn từ form liên hệ.</div>`}</div>`;
  $$("[data-done]", el).forEach((b) => (b.onclick = () => { const l2 = DB.get("messages", []); const m = l2.find((x) => x.id === b.dataset.done); Object.assign(m, { handled: true, handledBy: Auth.me.id, handledAt: new Date().toISOString() }); DB.set("messages", l2); log("message", "Trả lời tin nhắn", `${m.name} · ${m.topic}`); render(); }));
}};

/* ==================== KHÁCH HÀNG ==================== */
ROUTES.customers = { title: "Khách hàng", icon: "users", perm: "customers", render(el) {
  const st = ROUTES.customers.st = ROUTES.customers.st || { q: "", p: "" };
  const reg = DB.get("customers", []);
  const orders = DB.get("orders", []), bookings = DB.get("bookings", []);
  const norm = (p) => String(p || "").replace(/\D/g, "");
  const map = new Map();
  reg.forEach((c) => map.set((c.email || c.phone).toLowerCase(), { ...c }));
  [...orders, ...bookings].forEach((x) => {
    const hit = [...map.values()].find((c) => (c.phone && norm(c.phone) === norm(x.phone)) || (c.email && x.email && c.email.toLowerCase() === x.email.toLowerCase()));
    if (!hit && x.phone) map.set(norm(x.phone), { name: x.name, phone: x.phone, email: x.email || "", providers: [], guest: true, createdAt: x.createdAt });
  });
  let list = [...map.values()].map((c) => ({ ...c, orders: orders.filter((o) => (c.phone && norm(o.phone) === norm(c.phone)) || (c.email && o.email === c.email)), books: bookings.filter((b) => (c.phone && norm(b.phone) === norm(c.phone)) || (c.email && b.email === c.email)) }));
  list = list.filter((c) => (!st.q || JSON.stringify([c.name, c.email, c.phone]).toLowerCase().includes(st.q.toLowerCase())) && (!st.p || (st.p === "guest" ? c.guest : (c.providers || []).includes(st.p))));
  const g = reg.filter((c) => (c.providers || []).includes("google")).length;
  el.innerHTML = `<div class="page-head"><div><h1>Khách hàng</h1><p>${reg.length} tài khoản (${g} đăng nhập bằng Google) · khách vãng lai lấy từ đơn hàng & lịch hẹn.</p></div></div>
    <div class="card"><div class="toolbar"><div class="chips">${[["", "Tất cả"], ["google", "Google"], ["email", "Email/SĐT"], ["guest", "Khách vãng lai"]].map(([k, n]) => `<button class="chip ${st.p === k ? "active" : ""}" data-p="${k}">${n}</button>`).join("")}</div><input type="search" id="cq" placeholder="Tìm tên, email, SĐT…" value="${esc(st.q)}"></div>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Khách hàng</th><th>Liên hệ</th><th>Đăng nhập bằng</th><th>Lần đăng nhập cuối</th><th>Đơn hàng</th><th>Lịch hẹn</th><th>Đã chi</th></tr></thead><tbody>
    ${list.map((c) => `<tr><td><div style="display:flex;gap:10px;align-items:center">${c.picture ? `<img src="${esc(c.picture)}" alt="" class="av" referrerpolicy="no-referrer">` : avatar({ name: c.name, color: "#a1968b" })}<b>${esc(c.name || "—")}</b></div></td>
      <td class="small">${esc(c.email || "")}${c.phone ? "<br>" + esc(c.phone) : ""}</td>
      <td>${c.guest ? `<span class="pill">Vãng lai</span>` : (c.providers || []).map((p) => (p === "google" ? `<span class="pill">${IC.google} Google</span>` : `<span class="pill">Email/SĐT</span>`)).join(" ")}</td>
      <td class="small">${c.lastLogin ? `${dt(c.lastLogin)}<div class="muted">${c.logins || 1} lần</div>` : "—"}</td><td>${c.orders.length}</td><td>${c.books.length}</td><td class="nowrap">${fmt(c.orders.filter((o) => o.payment === "paid").reduce((s, o) => s + o.total, 0))}</td></tr>`).join("") || `<tr><td colspan="7" class="empty-state">Chưa có khách hàng. Khách đăng ký/đăng nhập ở trang Tài khoản sẽ hiện ở đây.</td></tr>`}</tbody></table></div></div>`;
  $$("[data-p]", el).forEach((b) => (b.onclick = () => { st.p = b.dataset.p; ROUTES.customers.render(el); }));
  $("#cq", el).onchange = (e) => { st.q = e.target.value; ROUTES.customers.render(el); };
}};

/* ==================== LƯỢNG TRUY CẬP ==================== */
const PAGE_NAMES = { index: "Trang chủ", about: "About Us", studio: "Nail Studio", "nail-tip": "Nail Tip", product: "Trang sản phẩm", "custom-nail": "Custom Nail", journal: "Journal", article: "Bài viết", contact: "Contact / FAQ", booking: "Đặt lịch", cart: "Giỏ hàng", checkout: "Thanh toán", account: "Tài khoản", wishlist: "Yêu thích", "order-tracking": "Theo dõi đơn", search: "Tìm kiếm", policy: "Chính sách" };
ROUTES.analytics = { title: "Lượng truy cập", icon: "chart", perm: "analytics", render(el) {
  const st = ROUTES.analytics.st = ROUTES.analytics.st || { days: 30, table: false };
  const { list, demo } = statsRange(st.days);
  const prev = statsRange(st.days * 2).list.slice(0, st.days);
  const sum = (arr, f) => arr.reduce((s, d) => s + f(d), 0);
  const V = sum(list, (d) => d.v), Vp = sum(prev, (d) => d.v), Uv = sum(list, (d) => d.u), M = sum(list, (d) => d.dev.m || 0), Dk = sum(list, (d) => d.dev.d || 0);
  const ch = Vp ? Math.round(((V - Vp) / Vp) * 100) : 0;
  const agg = (f) => { const o = {}; list.forEach((d) => Object.entries(d[f] || {}).forEach(([k, v]) => (o[k] = (o[k] || 0) + v))); return Object.entries(o).sort((a, b) => b[1] - a[1]); };
  const pages = agg("pages").slice(0, 10), refs = agg("ref").slice(0, 8);
  const hb = (rows, names = {}) => { const mx = Math.max(1, ...rows.map((r) => r[1])); return rows.map(([k, v]) => `<div class="hbar"><span title="${esc(k)}" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(names[k] || k)}</span><div class="track"><span style="width:${(v / mx) * 100}%"></span></div><b>${num(v)}</b></div>`).join("") || `<div class="empty-state">Chưa có dữ liệu.</div>`; };
  const av = DB.get("article_views", {});
  const topArt = ARTICLES.map((a) => [a.title, (a.views || 0) + (av[a.id] || 0)]).sort((a, b) => b[1] - a[1]).slice(0, 6);
  el.innerHTML = `<div class="page-head"><div><h1>Lượng truy cập</h1><p>Số lượt xem trang và khách truy cập website.</p></div>
      <div class="chips">${[7, 14, 30, 90].map((d) => `<button class="chip ${st.days === d ? "active" : ""}" data-d="${d}">${d} ngày</button>`).join("")}</div></div>
    ${demo ? `<div class="demo-note">${IC.info}<span>Bản demo: số liệu trước hôm nay là <b>dữ liệu mẫu</b>; lượt xem thật được đếm trên chính trình duyệt này. Khi chạy thật, nên gắn Google Analytics 4 hoặc Vercel Analytics để đếm khách của mọi thiết bị.</span></div>` : ""}
    <div class="kpis"><div class="kpi"><div class="k-label">Lượt xem trang</div><div class="k-val">${num(V)}</div><div class="k-sub"><span class="${ch >= 0 ? "up" : "down"}">${ch >= 0 ? "▲" : "▼"} ${Math.abs(ch)}%</span> so với ${st.days} ngày trước đó</div></div>
      <div class="kpi"><div class="k-label">Khách truy cập</div><div class="k-val">${num(Uv)}</div><div class="k-sub">${(V / Math.max(1, Uv)).toFixed(1)} trang / khách</div></div>
      <div class="kpi"><div class="k-label">Trung bình / ngày</div><div class="k-val">${num(Math.round(V / st.days))}</div><div class="k-sub">lượt xem</div></div>
      <div class="kpi"><div class="k-label">Từ điện thoại</div><div class="k-val">${Math.round((M / Math.max(1, M + Dk)) * 100)}%</div><div class="k-sub">${num(M)} điện thoại · ${num(Dk)} máy tính</div></div></div>
    <div class="card"><div class="card-head"><h2>Lượt xem theo ngày</h2><button class="linkish" id="tblT">${st.table ? "Xem biểu đồ" : "Xem bảng số liệu"}</button></div>
      ${st.table ? `<div class="tbl-wrap" style="max-height:360px;overflow:auto"><table class="tbl"><thead><tr><th>Ngày</th><th>Lượt xem</th><th>Khách</th></tr></thead><tbody>${list.slice().reverse().map((d) => `<tr><td>${d.full}</td><td>${num(d.v)}</td><td>${num(d.u)}</td></tr>`).join("")}</tbody></table></div>` : barChart(list, { h: 240 })}</div>
    <div class="grid g3" style="margin-top:18px">
      <div class="card"><h2>Trang được xem nhiều</h2>${hb(pages, PAGE_NAMES)}</div>
      <div class="card"><h2>Nguồn truy cập</h2>${hb(refs)}</div>
      <div class="card"><h2>Bài viết đọc nhiều</h2>${hb(topArt)}</div></div>`;
  $$("[data-d]", el).forEach((b) => (b.onclick = () => { st.days = +b.dataset.d; ROUTES.analytics.render(el); }));
  $("#tblT", el).onclick = () => { st.table = !st.table; ROUTES.analytics.render(el); };
}};
