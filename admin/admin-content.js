/* ==========================================================
   Just.hi nail — Admin: nội dung
   Biên tập trang (trực quan), Bài viết, Sản phẩm, Dịch vụ/BST/FAQ, Thư viện media
   ========================================================== */

/* ---------- Thư viện media ---------- */
const Media = {
  all: () => DB.get("media", []),
  save: (l) => DB.set("media", l),
  add(item) { const l = Media.all(); l.unshift(item); return Media.save(l); },
  siteImages() {
    const set = new Map();
    PRODUCTS.forEach((p) => (p.images || []).forEach((s) => !s.startsWith("data:") && set.set(s, p.name)));
    COLLECTIONS.forEach((c) => c.img && set.set(c.img, c.name));
    ARTICLES.forEach((a) => a.img && !a.img.startsWith("data:") && set.set(a.img, a.title));
    return [...set].map(([src, name]) => ({ id: "site:" + src, kind: "image", src, name, site: true }));
  },
  usage() { let n = 0; lsKeys().forEach((k) => (n += (STORE_LS.getItem(k) || "").length + k.length)); return n * 2; },
};
function compressImage(file, max = 1600, q = 0.84) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => { const img = new Image(); img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height)); const c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      const ctx = c.getContext("2d"); ctx.drawImage(img, 0, 0, c.width, c.height);
      let out = c.toDataURL("image/webp", q); if (!out.startsWith("data:image/webp")) out = c.toDataURL("image/jpeg", q);
      res({ src: out, w: c.width, h: c.height });
    }; img.onerror = rej; img.src = r.result; };
    r.onerror = rej; r.readAsDataURL(file);
  });
}
async function uploadFiles(files) {
  const added = [];
  for (const f of files) {
    if (/^image\//.test(f.type)) {
      if (f.size > 15e6) { toast(`${f.name}: ảnh quá 15MB`, true); continue; }
      const { src, w, h } = await compressImage(f);
      const it = { id: uid("m"), kind: "image", name: f.name, src, w, h, size: Math.round(src.length * 0.75), at: new Date().toISOString(), by: Auth.me.id };
      if (!Media.add(it)) break; added.push(it); log("media", "Tải lên ảnh", f.name);
    } else if (/^video\//.test(f.type)) {
      if (f.size > 80e6) { toast(`${f.name}: video quá 80MB. Hãy đăng lên YouTube rồi nhúng link.`, true); continue; }
      const id = uid("v");
      try { await CMS.IDB.put(id, f); } catch { toast("Trình duyệt không cho lưu video. Hãy dùng link YouTube/Vimeo.", true); continue; }
      const it = { id, kind: "video", name: f.name, media: id, size: f.size, at: new Date().toISOString(), by: Auth.me.id };
      Media.add(it); added.push(it); log("media", "Tải lên video", f.name);
    } else toast(`${f.name}: định dạng không hỗ trợ`, true);
  }
  return added;
}
const kb = (n) => (n > 1e6 ? (n / 1e6).toFixed(1) + " MB" : Math.round(n / 1e3) + " KB");
function mediaTile(m, sel) {
  const prev = m.kind === "image" ? `<img src="${esc(U(m.src))}" alt="" loading="lazy">` : m.kind === "video" ? `<video ${m.media ? `data-media="${m.media}"` : `src="${esc(m.src)}"`} muted preload="metadata"></video>` : `<span>${esc((CMS.parseEmbed(m.src) || {}).label || "Liên kết")}<br><small>${esc(m.src.replace(/^https?:\/\//, "").slice(0, 40))}</small></span>`;
  return `<div class="m-item ${sel ? "sel" : ""}" data-mid="${esc(m.id)}"><span class="m-kind">${m.site ? "Có sẵn" : m.kind === "image" ? "Ảnh" : m.kind === "video" ? "Video" : "Link"}</span><div class="m-prev">${prev}</div><div class="m-meta"><b>${esc(m.name || m.title || m.src)}</b><span class="muted">${m.site ? "Ảnh trên website" : `${m.size ? kb(m.size) + " · " : ""}${Users.name(m.by)}`}</span></div></div>`;
}

/* Bộ chọn media: opts.only = "image" -> trả {src, alt}; opts.embed -> trả item khối nhúng */
function pickMedia(opts = {}) {
  return new Promise((res) => {
    let done = false, tab = "lib", selected = null;
    const finish = (v) => { done = true; Modal.close(); res(v); };
    const m = Modal.open(`${head(opts.only === "image" ? "Chọn ảnh" : "Chèn ảnh, video hoặc khối nhúng")}<div class="box-body">
      <div class="tabs" id="pkTabs"><button data-t="lib" class="active">Thư viện</button><button data-t="up">Tải lên</button><button data-t="url">${opts.only === "image" ? "Đường dẫn ảnh" : "Link YouTube / nhúng / link ngoài"}</button></div>
      <div id="pkBody"></div></div>
      <div class="box-foot"><input type="text" id="pkCap" placeholder="${opts.only === "image" ? "Mô tả ảnh (alt)" : "Chú thích (tuỳ chọn)"}" style="max-width:320px;margin-right:auto"><button class="btn" data-x>Huỷ</button><button class="btn primary" id="pkOk" disabled>Chèn</button></div>`, { wide: true, onClose: () => { if (!done) res(null); } });
    const body = $("#pkBody", m), ok = $("#pkOk", m);
    const setSel = (v) => { selected = v; ok.disabled = !v; };
    function draw() {
      $$("#pkTabs button", m).forEach((b) => b.classList.toggle("active", b.dataset.t === tab)); setSel(null);
      if (tab === "lib") {
        const items = [...Media.all(), ...Media.siteImages()].filter((x) => (opts.only === "image" ? x.kind === "image" : true));
        body.innerHTML = items.length ? `<div class="media-grid" style="max-height:52vh;overflow:auto">${items.map((x) => mediaTile(x)).join("")}</div>` : `<div class="empty-state">Thư viện trống.</div>`;
        CMS.resolveMedia(body);
        $$(".m-item", body).forEach((t) => (t.onclick = () => { $$(".m-item", body).forEach((x) => x.classList.toggle("sel", x === t)); setSel(items.find((x) => x.id === t.dataset.mid)); }));
      }
      if (tab === "up") {
        body.innerHTML = `<label class="drop" id="pkDrop"><b>Kéo thả hoặc bấm để chọn file</b><br><span class="small">${opts.only === "image" ? "Ảnh JPG, PNG, WEBP (tự nén còn ~1600px)" : "Ảnh JPG/PNG/WEBP hoặc video MP4/WEBM (tối đa 80MB)"}</span><input type="file" id="pkFile" ${opts.only === "image" ? 'accept="image/*"' : 'accept="image/*,video/*"'} multiple hidden></label><div id="pkUp" class="media-grid" style="margin-top:12px"></div>`;
        const handle = async (files) => { const add = await uploadFiles([...files]); if (!add.length) return; $("#pkUp", body).innerHTML = add.map((x) => mediaTile(x, x === add[0])).join(""); CMS.resolveMedia(body); setSel(add[0]);
          $$("#pkUp .m-item", body).forEach((t) => (t.onclick = () => { $$("#pkUp .m-item", body).forEach((x) => x.classList.toggle("sel", x === t)); setSel(add.find((x) => x.id === t.dataset.mid)); })); };
        $("#pkFile", body).onchange = (e) => handle(e.target.files);
        const d = $("#pkDrop", body); d.ondragover = (e) => { e.preventDefault(); d.classList.add("over"); }; d.ondragleave = () => d.classList.remove("over"); d.ondrop = (e) => { e.preventDefault(); d.classList.remove("over"); handle(e.dataTransfer.files); };
      }
      if (tab === "url") {
        body.innerHTML = `<div class="field"><label>${opts.only === "image" ? "Đường dẫn ảnh (https://…)" : "Dán link hoặc mã nhúng"}</label><textarea id="pkUrl" style="min-height:70px" placeholder="${opts.only === "image" ? "https://images.unsplash.com/…" : "https://www.youtube.com/watch?v=…  ·  https://vimeo.com/…  ·  TikTok, Instagram, Facebook, Spotify, Google Maps  ·  <iframe …>  ·  hoặc bất kỳ link nào để tạo thẻ liên kết"}"></textarea>
          <span class="hint">Hỗ trợ: YouTube (cả Shorts), Vimeo, TikTok, Instagram, Facebook, Spotify, Google Maps, mã &lt;iframe&gt;, link ảnh/video trực tiếp, link website khác.</span></div>
          ${opts.only === "image" ? "" : `<div class="field" id="pkTitleF" hidden><label>Tiêu đề thẻ liên kết</label><input type="text" id="pkTitle" placeholder="VD: Xem bảng màu mùa đông trên Pinterest"></div>`}<div class="embed-preview" id="pkPrev"></div>`;
        const upd = () => {
          const e = CMS.parseEmbed($("#pkUrl", body).value);
          if (!e || (opts.only === "image" && e.kind !== "image")) { $("#pkPrev", body).innerHTML = $("#pkUrl", body).value.trim() ? `<p class="small" style="color:var(--bad)">${opts.only === "image" ? "Đây không phải link ảnh trực tiếp (.jpg, .png, .webp…)" : "Không nhận dạng được link"}</p>` : ""; return setSel(null); }
          if ($("#pkTitleF", body)) $("#pkTitleF", body).hidden = e.kind !== "link";
          $("#pkPrev", body).innerHTML = `<p class="small muted">Xem trước · <b>${e.label}</b></p>` + CMS.embedHTML(e);
          setSel({ id: "url", kind: e.kind, src: e.src, ratio: e.ratio, height: e.height, label: e.label, url: true });
        };
        $("#pkUrl", body).oninput = upd;
      }
    }
    $$("#pkTabs button", m).forEach((b) => (b.onclick = () => { tab = b.dataset.t; draw(); }));
    ok.onclick = () => {
      if (!selected) return; const capv = $("#pkCap", m).value.trim();
      if (opts.only === "image") return finish({ src: selected.src, alt: capv || selected.name || "" });
      const it = { kind: selected.kind === "link" || selected.kind === "image" || selected.kind === "video" ? selected.kind : selected.kind, src: selected.src, caption: capv };
      if (selected.media) it.media = selected.media;
      if (selected.ratio) it.ratio = selected.ratio; if (selected.height) it.height = selected.height; if (selected.label) it.label = selected.label;
      if (selected.kind === "link") it.title = ($("#pkTitle", m) || {}).value || capv || selected.src;
      if (selected.kind === "image") it.alt = capv || selected.name || "";
      if (it.kind === "image") it.src = U(selected.src).replace(/^\.\.\//, "");
      if (selected.url && selected.kind !== "link" && selected.kind !== "image" && selected.kind !== "video") { /* đã là khối nhúng */ }
      if (!selected.url && selected.kind === "link") { const e = CMS.parseEmbed(selected.src); if (e) Object.assign(it, e, { caption: capv }); }
      Media.all().some((x) => x.src === selected.src) || !selected.url || Media.add({ id: uid("m"), kind: selected.kind === "image" ? "image" : "link", name: it.title || it.label || selected.src, src: selected.src, at: new Date().toISOString(), by: Auth.me.id });
      finish(it);
    };
    draw();
  });
}

/* Cầu nối cho khung biên tập trang (cms.js trong iframe gọi tới) */
window.CMSAdmin = {
  ready() { $("#edStatus") && ($("#edStatus").textContent = "Bấm vào chữ để sửa · bấm vào ảnh để đổi · thanh công cụ hiện phía trên phần tử"); },
  dirty() { PageEd.dirty = true; const s = $("#edStatus"); if (s) { s.textContent = "Có thay đổi chưa lưu"; s.classList.add("dirty"); } },
  pickMedia: (o) => pickMedia(o),
  ask: (t, p) => askText(t, p, "", "https://"),
};

/* ==================== BIÊN TẬP TRANG ==================== */
const SITE_PAGES = [
  ["index", "Trang chủ"], ["about", "About Us"], ["studio", "Nail Studio"], ["nail-tip", "Nail Tip (cửa hàng)"], ["custom-nail", "Custom Nail"],
  ["journal", "Journal"], ["contact", "Contact / FAQ"], ["booking", "Đặt lịch"], ["policy", "Chính sách"], ["checkout", "Thanh toán"], ["order-tracking", "Theo dõi đơn"], ["cart", "Giỏ hàng"],
];
const PageEd = { page: "index", dirty: false, mobile: false };
window.__dirtyGuard = () => {
  if (!PageEd.dirty || route().name === "pages") return true;
  const target = location.hash; history.replaceState(null, "", "#/pages");
  askConfirm("Rời trang khi chưa lưu?", "Các thay đổi trên trang đang biên tập sẽ bị mất.", "Rời trang").then((ok) => { if (ok) { PageEd.dirty = false; location.hash = target; } });
  return false;
};
addEventListener("beforeunload", (e) => { if (PageEd.dirty) { e.preventDefault(); e.returnValue = ""; } });
ROUTES.pages = { title: "Biên tập trang", icon: "page", perm: "pages", render(el) {
  PageEd.dirty = false;
  const saved = (p) => { const o = DB.get("cms_page_" + p, null); return o ? Object.keys(o.texts || {}).length + Object.keys(o.imgs || {}).length + (o.ins || []).length : 0; };
  el.innerHTML = `<div class="page-head"><div><h1>Biên tập trang</h1><p>Sửa trực tiếp trên trang thật: chữ, liên kết, hình ảnh; chèn ảnh, video, YouTube, khối nhúng hoặc link ngoài; ẩn bớt khối không dùng.</p></div></div>
    <div class="editor-shell"><div class="card page-list" style="padding:8px">${SITE_PAGES.map(([p, n]) => `<button data-pg="${p}" class="${p === PageEd.page ? "active" : ""}"><span>${n}</span>${saved(p) ? `<span class="small ${p === PageEd.page ? "" : "muted"}">${saved(p)} sửa</span>` : ""}</button>`).join("")}</div>
    <div><div class="ed-bar"><button class="btn primary" id="edSave">Lưu & xuất bản</button><button class="btn" id="edUndo">Huỷ thay đổi</button>
      <button class="btn ghost" id="edDev">${PageEd.mobile ? "Xem bản máy tính" : "Xem bản điện thoại"}</button><a class="btn ghost" id="edOpen" href="../${PageEd.page}.html" target="_blank" rel="noopener">${IC.ext} Mở trang</a>
      <button class="btn danger" id="edReset" ${saved(PageEd.page) ? "" : "disabled"}>Khôi phục bản gốc</button><span class="status" id="edStatus">Đang tải trang…</span></div>
      <div class="demo-note">${IC.info}<span>Nội dung do JavaScript vẽ (sản phẩm, bài viết, dịch vụ, FAQ) được sửa ở các mục riêng. Chữ sửa ở đây áp dụng cho bản tiếng Việt.</span></div>
      <div class="frame-wrap ${PageEd.mobile ? "mobile" : ""}"><iframe id="edFrame" data-cms-editor src="../${PageEd.page}.html" title="Trình biên tập trang"></iframe></div></div></div>`;
  const frame = $("#edFrame", el);
  $$("[data-pg]", el).forEach((b) => (b.onclick = async () => {
    if (PageEd.dirty && !(await askConfirm("Chuyển trang khi chưa lưu?", "Các thay đổi trên trang hiện tại sẽ bị mất.", "Chuyển trang"))) return;
    PageEd.page = b.dataset.pg; ROUTES.pages.render(el);
  }));
  $("#edDev", el).onclick = () => { PageEd.mobile = !PageEd.mobile; $(".frame-wrap", el).classList.toggle("mobile", PageEd.mobile); $("#edDev", el).textContent = PageEd.mobile ? "Xem bản máy tính" : "Xem bản điện thoại"; };
  $("#edUndo", el).onclick = () => { PageEd.dirty = false; frame.contentWindow.location.reload(); $("#edStatus", el).classList.remove("dirty"); };
  $("#edSave", el).onclick = () => {
    const w = frame.contentWindow; if (!w || !w.CMS_EDIT) return toast("Trang chưa tải xong", true);
    const data = w.CMS_EDIT.collect(); const n = Object.keys(data.texts).length + Object.keys(data.imgs).length + data.ins.length;
    if (!DB.set("cms_page_" + PageEd.page, data)) return;
    const name = SITE_PAGES.find((p) => p[0] === PageEd.page)[1];
    log("page", "Sửa nội dung trang", name, `${n} phần tử đã tuỳ chỉnh`); PageEd.dirty = false; toast(`Đã lưu trang ${name}`); ROUTES.pages.render(el);
  };
  $("#edReset", el).onclick = async () => {
    const name = SITE_PAGES.find((p) => p[0] === PageEd.page)[1];
    if (!(await askConfirm("Khôi phục bản gốc?", `Mọi chỉnh sửa trên trang <b>${name}</b> sẽ bị xoá.`, "Khôi phục"))) return;
    DB.del("cms_page_" + PageEd.page); log("page", "Khôi phục trang về bản gốc", name); PageEd.dirty = false; ROUTES.pages.render(el);
  };
}};

/* ==================== BÀI VIẾT ==================== */
const Articles = {
  save() { DB.set("cms_articles", ARTICLES); },
  status(a) { const s = a.status || "published"; if (s === "published" && a.date > dayKey()) return "scheduled"; return s; },
};
function artStatus(a) { const s = Articles.status(a); return { published: `<span class="pill ok">Đã đăng</span>`, draft: `<span class="pill">Nháp</span>`, scheduled: `<span class="pill warn">Hẹn giờ ${dOnly(a.date)}</span>`, review: `<span class="pill plum">Chờ duyệt</span>` }[s] || s; }
ROUTES.articles = { title: "Bài viết", icon: "article", perm: "articles", render(el) {
  const st = ROUTES.articles.st = ROUTES.articles.st || { f: "", q: "", by: "" };
  const views = DB.get("article_views", {});
  const list = ARTICLES.filter((a) => (!st.f || Articles.status(a) === st.f) && (!st.by || a.createdBy === st.by) && (!st.q || a.title.toLowerCase().includes(st.q.toLowerCase()))).sort((a, b) => (b.updatedAt || b.date).localeCompare(a.updatedAt || a.date));
  const cnt = (s) => ARTICLES.filter((a) => Articles.status(a) === s).length;
  el.innerHTML = `<div class="page-head"><div><h1>Bài viết</h1><p>Journal: viết bài, chèn ảnh, video, YouTube và khối nhúng; đăng ngay hoặc hẹn giờ.</p></div><div class="actions"><a class="btn primary" href="#/article/new">${IC.plus} Viết bài mới</a></div></div>
    <div class="card"><div class="toolbar"><div class="chips">${[["", `Tất cả (${ARTICLES.length})`], ["published", `Đã đăng (${cnt("published")})`], ["scheduled", `Hẹn giờ (${cnt("scheduled")})`], ["review", `Chờ duyệt (${cnt("review")})`], ["draft", `Nháp (${cnt("draft")})`]].map(([k, n]) => `<button class="chip ${st.f === k ? "active" : ""}" data-f="${k}">${n}</button>`).join("")}</div>
      <select id="aBy"><option value="">Mọi người viết</option>${Users.all().map((u) => `<option value="${u.id}" ${st.by === u.id ? "selected" : ""}>${esc(u.name)}</option>`).join("")}</select><input type="search" id="aQ" placeholder="Tìm tiêu đề…" value="${esc(st.q)}"></div>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th></th><th>Tiêu đề</th><th>Chuyên mục</th><th>Người viết</th><th>Trạng thái</th><th>Lượt xem</th><th>Cập nhật</th><th></th></tr></thead><tbody>
    ${list.map((a) => `<tr><td><img class="thumb" src="${esc(U(a.img))}" alt=""></td><td><a href="#/article/${a.id}"><b>${esc(a.title)}</b></a><div class="small muted">${esc((a.excerpt || "").slice(0, 90))}</div></td>
      <td class="small">${esc((BLOG_CATEGORIES.find((c) => c.id === a.cat) || {}).name || "")}</td><td class="small">${a.createdBy ? esc(Users.name(a.createdBy)) : esc(a.author || "")}${a.updatedBy && a.updatedBy !== a.createdBy ? `<div class="muted">sửa: ${esc(Users.name(a.updatedBy))}</div>` : ""}</td>
      <td>${artStatus(a)}</td><td>${num((a.views || 0) + (views[a.id] || 0))}</td><td class="small nowrap">${a.updatedAt ? ago(a.updatedAt) : dOnly(a.date)}</td>
      <td class="nowrap"><a class="btn sm" href="#/article/${a.id}">Sửa</a> ${Articles.status(a) === "published" ? `<a class="btn sm ghost" href="../article.html?id=${a.id}" target="_blank" rel="noopener">${IC.ext}</a>` : ""}</td></tr>`).join("") || `<tr><td colspan="8" class="empty-state">Không có bài viết phù hợp.</td></tr>`}</tbody></table></div></div>`;
  $$("[data-f]", el).forEach((b) => (b.onclick = () => { st.f = b.dataset.f; ROUTES.articles.render(el); }));
  $("#aBy", el).onchange = (e) => { st.by = e.target.value; ROUTES.articles.render(el); };
  $("#aQ", el).onchange = (e) => { st.q = e.target.value; ROUTES.articles.render(el); };
}};
const bodyToHTML = (body) => (body || []).map(([t, txt]) => `<${t === "h2" || t === "h3" ? t : "p"}>${txt}</${t === "h2" || t === "h3" ? t : "p"}>`).join("");
ROUTES.article = { parent: "articles", title: "Soạn bài viết", icon: "article", perm: "articles", render(el, id) {
  const isNew = id === "new";
  const a = isNew ? { id: "", title: "", excerpt: "", cat: BLOG_CATEGORIES[0].id, img: "", related: [], status: "draft", date: dayKey(), html: "" } : ARTICLES.find((x) => x.id === id);
  if (!a) { el.innerHTML = `<div class="card empty-state">Không tìm thấy bài viết.</div>`; return; }
  let cover = a.img;
  const canPublish = isSuper() || can("articles");
  el.innerHTML = `<p><a href="#/articles" class="linkish">← Bài viết</a></p>
    <div class="page-head"><div><h1>${isNew ? "Viết bài mới" : "Sửa bài viết"}</h1>${!isNew ? `<p>Tạo bởi ${esc(a.createdBy ? Users.name(a.createdBy) : a.author || "")}${a.updatedAt ? ` · cập nhật ${ago(a.updatedAt)}${a.updatedBy ? " bởi " + esc(Users.name(a.updatedBy)) : ""}` : ""}</p>` : ""}</div>
      <div class="actions">${!isNew ? `<button class="btn danger" id="arDel">${IC.trash} Xoá</button>` : ""}<button class="btn" id="arDraft">Lưu nháp</button><button class="btn primary" id="arPub">${a.status === "published" && !isNew ? "Cập nhật bài" : "Đăng bài"}</button></div></div>
    <div class="grid g-8-4">
      <div><div class="card"><div class="field"><label>Tiêu đề</label><input type="text" id="arT" value="${esc(a.title)}" style="font:500 22px/1.3 var(--serif)" placeholder="Tiêu đề bài viết"></div>
        <div class="field"><label>Mô tả ngắn (hiển thị ở danh sách & chia sẻ mạng xã hội)</label><textarea id="arEx" style="min-height:64px">${esc(a.excerpt)}</textarea></div>
        <div class="lbl" style="margin-bottom:6px">Nội dung</div>
        <div class="rte"><div class="rte-bar" id="rteBar">
          <select id="rteBlock" aria-label="Kiểu đoạn"><option value="p">Đoạn văn</option><option value="h2">Tiêu đề lớn (H2)</option><option value="h3">Tiêu đề nhỏ (H3)</option><option value="blockquote">Trích dẫn</option></select>
          <button data-c="bold" title="Đậm"><b>B</b></button><button data-c="italic" title="Nghiêng"><i>I</i></button><button data-c="underline" title="Gạch chân"><u>U</u></button>
          <button data-c="insertUnorderedList" title="Danh sách">• List</button><button data-c="insertOrderedList" title="Danh sách số">1. List</button><span class="sep"></span>
          <button data-c="link">Gắn link</button><button data-c="unlink">Bỏ link</button><span class="sep"></span>
          <button data-c="img">${IC.media} Ảnh</button><button data-c="embed">▶ Video / YouTube / Nhúng</button><button data-c="hr">— Ngăn cách</button><span class="sep"></span>
          <button data-c="undo" title="Hoàn tác">↶</button><button data-c="redo" title="Làm lại">↷</button></div>
          <div class="rte-body" id="rte" contenteditable="true" data-ph="Bắt đầu viết… Dùng thanh công cụ để chèn ảnh, video YouTube hoặc khối nhúng.">${a.html ? CMS.sanitize(a.html) : bodyToHTML(a.body)}</div></div></div></div>
      <div><div class="card"><h3>Xuất bản</h3>
          <div class="field"><label>Trạng thái</label><select id="arS"><option value="draft" ${a.status === "draft" ? "selected" : ""}>Nháp</option><option value="review" ${a.status === "review" ? "selected" : ""}>Chờ duyệt</option><option value="published" ${a.status === "published" || !a.status ? "selected" : ""}>Đăng</option></select></div>
          <div class="field"><label>Ngày đăng</label><input type="date" id="arD" value="${esc(a.date)}"><span class="hint">Chọn ngày tương lai để hẹn giờ đăng.</span></div>
          <div class="field"><label>Đường dẫn (slug)</label><input type="text" id="arId" value="${esc(a.id)}" ${isNew ? "" : "disabled"} placeholder="tu-dong-theo-tieu-de"><span class="hint">article.html?id=…</span></div></div>
        <div class="card"><h3>Ảnh bìa</h3><div id="arCover"></div></div>
        <div class="card"><h3>Phân loại</h3><div class="field"><label>Chuyên mục</label><select id="arC">${BLOG_CATEGORIES.map((c) => `<option value="${c.id}" ${a.cat === c.id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></div>
          <div class="field"><label>Sản phẩm liên quan</label><div style="max-height:180px;overflow:auto;border:1px solid var(--line);border-radius:8px;padding:6px 10px">${PRODUCTS.filter((p) => !p.accessory).map((p) => `<label class="check"><input type="checkbox" value="${p.id}" ${(a.related || []).includes(p.id) ? "checked" : ""} data-rel>${esc(p.name)}</label>`).join("")}</div></div>
          <label class="check"><input type="checkbox" id="arF" ${a.featured ? "checked" : ""}> Bài nổi bật (hiện ở đầu Journal)</label></div></div></div>`;
  const rte = $("#rte", el);
  const drawCover = () => { $("#arCover", el).innerHTML = cover ? `<img src="${esc(U(cover))}" alt="" style="border-radius:8px;aspect-ratio:4/3;object-fit:cover;width:100%"><div class="actions" style="margin-top:8px"><button class="btn sm" id="cvC">Đổi ảnh</button><button class="btn sm ghost" id="cvR">Bỏ</button></div>` : `<button class="drop" id="cvC" style="width:100%">Chọn ảnh bìa</button>`;
    $("#cvC", el).onclick = async () => { const r = await pickMedia({ only: "image" }); if (r) { cover = r.src; drawCover(); } }; if ($("#cvR", el)) $("#cvR", el).onclick = () => { cover = ""; drawCover(); }; };
  drawCover(); CMS.resolveMedia(rte);
  $$(".cms-embed", rte).forEach((f) => f.setAttribute("contenteditable", "false"));
  let range = null;
  const keep = () => { const s = getSelection(); if (s.rangeCount && rte.contains(s.anchorNode)) range = s.getRangeAt(0).cloneRange(); };
  rte.addEventListener("keyup", keep); rte.addEventListener("mouseup", keep); rte.addEventListener("input", () => { ROUTES.article.dirty = true; });
  const restore = () => { rte.focus(); if (range) { const s = getSelection(); s.removeAllRanges(); s.addRange(range); } };
  const insertBlock = (html) => { restore(); document.execCommand("insertHTML", false, html + "<p><br></p>"); $$(".cms-embed", rte).forEach((f) => f.setAttribute("contenteditable", "false")); CMS.resolveMedia(rte); keep(); };
  rte.addEventListener("click", (e) => { $$(".cms-embed.sel", rte).forEach((x) => x.classList.remove("sel")); const f = e.target.closest(".cms-embed"); if (f) { f.classList.add("sel"); toast("Đã chọn khối. Nhấn Delete/Backspace để xoá."); } });
  rte.addEventListener("keydown", (e) => { const f = $(".cms-embed.sel", rte); if (f && (e.key === "Delete" || e.key === "Backspace")) { e.preventDefault(); f.remove(); } });
  $("#rteBlock", el).onchange = (e) => { restore(); document.execCommand("formatBlock", false, e.target.value); e.target.value = "p"; };
  $("#rteBar", el).addEventListener("mousedown", (e) => { if (e.target.closest("button")) e.preventDefault(); });
  $("#rteBar", el).onclick = async (e) => {
    const b = e.target.closest("button"); if (!b) return; const c = b.dataset.c;
    if (["bold", "italic", "underline", "insertUnorderedList", "insertOrderedList", "unlink", "undo", "redo"].includes(c)) { restore(); document.execCommand(c); keep(); }
    if (c === "link") { keep(); const u = await askText("Gắn liên kết", "Đường dẫn (https://… hoặc trang trên web như booking.html)", "", "https://"); if (u) { restore(); if (getSelection().isCollapsed) document.execCommand("insertHTML", false, `<a href="${esc(u)}">${esc(u)}</a>`); else document.execCommand("createLink", false, u); } }
    if (c === "img") { keep(); const r = await pickMedia({ only: "image" }); if (r) insertBlock(CMS.embedHTML({ kind: "image", src: U(r.src).replace(/^\.\.\//, ""), alt: r.alt, caption: r.alt })); }
    if (c === "embed") { keep(); const it = await pickMedia({ embed: true }); if (it) insertBlock(CMS.embedHTML(it)); }
    if (c === "hr") { restore(); document.execCommand("insertHTML", false, "<hr><p><br></p>"); }
  };
  const collect = (status) => {
    const title = $("#arT", el).value.trim(); if (!title) { toast("Hãy nhập tiêu đề", true); return null; }
    const clone = rte.cloneNode(true); $$("[contenteditable]", clone).forEach((x) => x.removeAttribute("contenteditable")); $$(".sel", clone).forEach((x) => x.classList.remove("sel")); $$("[data-media-ok]", clone).forEach((x) => { x.removeAttribute("data-media-ok"); if (x.dataset.media) x.removeAttribute("src"); });
    const html = CMS.sanitize(clone.innerHTML);
    let newId = a.id || slug($("#arId", el).value || title); if (isNew) while (ARTICLES.some((x) => x.id === newId)) newId += "-2";
    return { ...a, id: newId, title, excerpt: $("#arEx", el).value.trim(), html, body: undefined, img: cover || (PRODUCTS[0] && PRODUCTS[0].images[0]), cat: $("#arC", el).value, related: $$("[data-rel]:checked", el).map((x) => x.value),
      featured: $("#arF", el).checked, status, date: $("#arD", el).value || dayKey(), author: a.author || Auth.me.name, createdBy: a.createdBy || Auth.me.id, createdAt: a.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(), updatedBy: Auth.me.id, views: a.views || 0 };
  };
  const save = (status) => {
    const n = collect(status); if (!n) return;
    if (isNew) ARTICLES.unshift(n); else ARTICLES.splice(ARTICLES.indexOf(a), 1, n);
    Articles.save(); ROUTES.article.dirty = false;
    const act = status === "published" ? (n.date > dayKey() ? "Hẹn giờ đăng bài" : isNew || a.status !== "published" ? "Đăng bài viết" : "Cập nhật bài viết") : status === "review" ? "Gửi duyệt bài viết" : "Lưu nháp bài viết";
    log("article", act, n.title); toast(act === "Đăng bài viết" ? "Đã đăng bài!" : "Đã lưu"); go("article", n.id);
  };
  $("#arDraft", el).onclick = () => save($("#arS", el).value === "published" ? "draft" : $("#arS", el).value);
  $("#arPub", el).onclick = () => save("published");
  if ($("#arDel", el)) $("#arDel", el).onclick = async () => { if (!(await askConfirm("Xoá bài viết?", `Bài <b>${esc(a.title)}</b> sẽ bị xoá khỏi website.`, "Xoá bài"))) return; ARTICLES.splice(ARTICLES.indexOf(a), 1); Articles.save(); log("article", "Xoá bài viết", a.title); toast("Đã xoá bài"); go("articles"); };
}};

/* ==================== SẢN PHẨM ==================== */
const P_STATUS = { new: "Mới", best: "Bán chạy", instock: "Còn hàng", soldout: "Hết hàng" };
ROUTES.products = { title: "Sản phẩm", icon: "product", perm: "products", render(el) {
  const st = ROUTES.products.st = ROUTES.products.st || { c: "", q: "" };
  const list = PRODUCTS.filter((p) => (!st.c || p.collection === st.c || (st.c === "acc" && p.accessory)) && (!st.q || p.name.toLowerCase().includes(st.q.toLowerCase())));
  el.innerHTML = `<div class="page-head"><div><h1>Sản phẩm</h1><p>${PRODUCTS.length} sản phẩm · ${PRODUCTS.filter((p) => p.hidden).length} đang ẩn</p></div><div class="actions"><a class="btn primary" href="#/product/new">${IC.plus} Thêm sản phẩm</a></div></div>
    <div class="card"><div class="toolbar"><div class="chips"><button class="chip ${!st.c ? "active" : ""}" data-c="">Tất cả</button>${COLLECTIONS.map((c) => `<button class="chip ${st.c === c.id ? "active" : ""}" data-c="${c.id}">${esc(c.name)}</button>`).join("")}<button class="chip ${st.c === "acc" ? "active" : ""}" data-c="acc">Phụ kiện</button></div><input type="search" id="pQ" placeholder="Tìm sản phẩm…" value="${esc(st.q)}"></div>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th></th><th>Sản phẩm</th><th>BST</th><th>Giá</th><th>Nhãn</th><th>Hiển thị</th><th></th></tr></thead><tbody>
    ${list.map((p) => `<tr><td><img class="thumb" src="${esc(U((p.images || [])[0]))}" alt=""></td><td><a href="#/product/${p.id}"><b>${esc(p.name)}</b></a><div class="small muted">${esc(p.sku || "")}${p.updatedBy ? ` · sửa bởi ${esc(Users.name(p.updatedBy))} ${ago(p.updatedAt)}` : ""}</div></td>
      <td class="small">${p.accessory ? "Phụ kiện" : esc((COLLECTIONS.find((c) => c.id === p.collection) || {}).name || "")}</td><td>${fmt(p.price)}</td><td>${p.status ? `<span class="pill ${p.status === "soldout" ? "bad" : p.status === "best" ? "plum" : ""}">${P_STATUS[p.status] || p.status}</span>` : ""}</td>
      <td>${p.hidden ? `<span class="pill">Đang ẩn</span>` : `<span class="pill ok">Hiển thị</span>`}</td><td class="nowrap"><a class="btn sm" href="#/product/${p.id}">Sửa</a> <a class="btn sm ghost" href="../product.html?id=${p.id}" target="_blank" rel="noopener">${IC.ext}</a></td></tr>`).join("")}</tbody></table></div></div>`;
  $$("[data-c]", el).forEach((b) => (b.onclick = () => { st.c = b.dataset.c; ROUTES.products.render(el); }));
  $("#pQ", el).onchange = (e) => { st.q = e.target.value; ROUTES.products.render(el); };
}};
ROUTES.product = { parent: "products", title: "Sửa sản phẩm", icon: "product", perm: "products", render(el, id) {
  const isNew = id === "new";
  const p = isNew ? { id: "", sku: "", name: "", collection: COLLECTIONS[0].id, price: 350000, status: "new", style: [], color: [], shape: "oval", length: "short", nails: 10, leadTime: "3 – 5 ngày", images: [], desc: "", material: "" } : PRODUCTS.find((x) => x.id === id);
  if (!p) { el.innerHTML = `<div class="card empty-state">Không tìm thấy sản phẩm.</div>`; return; }
  let imgs = [...(p.images || [])];
  const multi = (key, opts) => `<div class="chips">${opts.map(([k, n]) => `<label class="chip" style="cursor:pointer"><input type="checkbox" data-${key} value="${k}" ${(p[key] || []).includes(k) ? "checked" : ""} style="margin-right:5px;accent-color:var(--plum)">${n}</label>`).join("")}</div>`;
  el.innerHTML = `<p><a href="#/products" class="linkish">← Sản phẩm</a></p>
    <div class="page-head"><div><h1>${isNew ? "Thêm sản phẩm" : esc(p.name)}</h1></div><div class="actions">${!isNew ? `<button class="btn danger" id="pDel">${IC.trash} Xoá</button>` : ""}<button class="btn primary" id="pSave">Lưu sản phẩm</button></div></div>
    <div class="grid g-8-4"><div><div class="card"><div class="form-grid">
        <div class="field full"><label>Tên sản phẩm</label><input type="text" id="pN" value="${esc(p.name)}" required></div>
        <div class="field"><label>Mã SKU</label><input type="text" id="pSku" value="${esc(p.sku || "")}"></div><div class="field"><label>Giá (đ)</label><input type="number" id="pPr" min="0" step="1000" value="${p.price}"></div>
        <div class="field full"><label>Mô tả</label><textarea id="pDesc">${esc(p.desc || "")}</textarea></div>
        <div class="field full"><label>Chất liệu</label><input type="text" id="pMat" value="${esc(p.material || "")}"></div>
        <div class="field"><label>Số móng / bộ</label><input type="number" id="pNails" value="${p.nails || 10}"></div><div class="field"><label>Thời gian làm</label><input type="text" id="pLead" value="${esc(p.leadTime || "")}"></div></div></div>
      <div class="card"><h3>Hình ảnh <span class="small muted">(ảnh đầu tiên là ảnh đại diện)</span></h3><div class="img-list" id="pImgs"></div></div>
      <div class="card"><h3>Bộ lọc cửa hàng</h3><div class="field"><label>Phong cách</label>${multi("style", FILTERS.style)}</div><div class="field"><label>Màu</label>${multi("color", FILTERS.color)}</div>
        <div class="form-grid"><div class="field"><label>Dáng móng</label><select id="pSh">${FILTERS.shape.map(([k, n]) => `<option value="${k}" ${p.shape === k ? "selected" : ""}>${n}</option>`).join("")}</select></div>
        <div class="field"><label>Độ dài</label><select id="pLen">${FILTERS.length.map(([k, n]) => `<option value="${k}" ${p.length === k ? "selected" : ""}>${n}</option>`).join("")}</select></div></div></div></div>
    <div><div class="card"><h3>Hiển thị</h3><label class="check"><input type="checkbox" id="pHid" ${p.hidden ? "checked" : ""}> Ẩn khỏi website (bản nháp)</label><label class="check"><input type="checkbox" id="pFeat" ${p.featured ? "checked" : ""}> Nổi bật ở trang chủ</label>
      <div class="field" style="margin-top:10px"><label>Bộ sưu tập</label><select id="pCol">${COLLECTIONS.map((c) => `<option value="${c.id}" ${p.collection === c.id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}<option value="" ${p.accessory ? "selected" : ""}>Phụ kiện</option></select></div>
      <div class="field"><label>Nhãn</label><select id="pSt"><option value="">Không</option>${Object.entries(P_STATUS).map(([k, n]) => `<option value="${k}" ${p.status === k ? "selected" : ""}>${n}</option>`).join("")}</select></div></div></div></div>`;
  const drawImgs = () => {
    $("#pImgs", el).innerHTML = imgs.map((s, i) => `<div class="il"><img src="${esc(U(s))}" alt=""><div class="il-act"><button data-l="${i}" title="Lên trước">←</button><button data-rm="${i}" title="Bỏ ảnh">✕</button><button data-r="${i}" title="Ra sau">→</button></div></div>`).join("") + `<button class="add" id="pAdd">${IC.plus}</button>`;
    $$("[data-rm]", el).forEach((b) => (b.onclick = () => { imgs.splice(+b.dataset.rm, 1); drawImgs(); }));
    $$("[data-l]", el).forEach((b) => (b.onclick = () => { const i = +b.dataset.l; if (i) [imgs[i - 1], imgs[i]] = [imgs[i], imgs[i - 1]]; drawImgs(); }));
    $$("[data-r]", el).forEach((b) => (b.onclick = () => { const i = +b.dataset.r; if (i < imgs.length - 1) [imgs[i + 1], imgs[i]] = [imgs[i], imgs[i + 1]]; drawImgs(); }));
    $("#pAdd", el).onclick = async () => { const r = await pickMedia({ only: "image" }); if (r) { imgs.push(U(r.src).replace(/^\.\.\//, "")); drawImgs(); } };
  };
  drawImgs();
  $("#pSave", el).onclick = () => {
    const name = $("#pN", el).value.trim(); if (!name) return toast("Hãy nhập tên sản phẩm", true); if (!imgs.length) return toast("Hãy thêm ít nhất 1 ảnh", true);
    const col = $("#pCol", el).value;
    let nid = p.id || slug(name); if (isNew) while (PRODUCTS.some((x) => x.id === nid)) nid += "-2";
    const n = { ...p, id: nid, name, sku: $("#pSku", el).value.trim(), price: +$("#pPr", el).value || 0, desc: $("#pDesc", el).value.trim(), material: $("#pMat", el).value.trim(), nails: +$("#pNails", el).value || 10, leadTime: $("#pLead", el).value.trim(),
      images: imgs, style: $$("[data-style]:checked", el).map((x) => x.value), color: $$("[data-color]:checked", el).map((x) => x.value), shape: $("#pSh", el).value, length: $("#pLen", el).value,
      hidden: $("#pHid", el).checked, featured: $("#pFeat", el).checked, collection: col || p.collection || "", accessory: !col || undefined, status: $("#pSt", el).value, updatedAt: new Date().toISOString(), updatedBy: Auth.me.id };
    if (!n.accessory) delete n.accessory;
    if (isNew) PRODUCTS.push(n); else PRODUCTS.splice(PRODUCTS.indexOf(p), 1, n);
    DB.set("cms_products", PRODUCTS); log("product", isNew ? "Thêm sản phẩm" : "Cập nhật sản phẩm", name); toast("Đã lưu sản phẩm"); go("product", nid);
  };
  if ($("#pDel", el)) $("#pDel", el).onclick = async () => { if (!(await askConfirm("Xoá sản phẩm?", `<b>${esc(p.name)}</b> sẽ bị xoá khỏi cửa hàng. Nếu chỉ muốn tạm ngừng bán, hãy chọn "Ẩn khỏi website".`, "Xoá sản phẩm"))) return; PRODUCTS.splice(PRODUCTS.indexOf(p), 1); DB.set("cms_products", PRODUCTS); log("product", "Xoá sản phẩm", p.name); toast("Đã xoá"); go("products"); };
}};

/* ==================== DỊCH VỤ, BST & FAQ ==================== */
ROUTES.catalog = { title: "Dịch vụ, BST & FAQ", icon: "catalog", perm: "catalog", render(el) {
  const st = ROUTES.catalog.st = ROUTES.catalog.st || { tab: "services" };
  const svc = JSON.parse(JSON.stringify(SERVICE_GROUPS)), cols = JSON.parse(JSON.stringify(COLLECTIONS)), faq = JSON.parse(JSON.stringify(FAQ));
  el.innerHTML = `<div class="page-head"><div><h1>Dịch vụ, bộ sưu tập & FAQ</h1><p>Bảng giá Nail Studio, các bộ sưu tập Nail Tip và câu hỏi thường gặp.</p></div><div class="actions"><button class="btn primary" id="cSave">Lưu thay đổi</button></div></div>
    <div class="card"><div class="tabs">${[["services", "Bảng giá dịch vụ"], ["cols", "Bộ sưu tập"], ["faq", "FAQ"]].map(([k, n]) => `<button data-t="${k}" class="${st.tab === k ? "active" : ""}">${n}</button>`).join("")}</div><div id="cBody"></div></div>`;
  const body = $("#cBody", el);
  function draw() {
    if (st.tab === "services") body.innerHTML = svc.map((g, gi) => `<h3 style="margin-top:8px">${esc(g.vi)} <span class="muted small">· ${esc(g.name)}</span></h3>
      <div class="tbl-wrap" style="margin:0 0 18px"><table class="tbl"><thead><tr><th>Tên (EN)</th><th>Tên tiếng Việt</th><th style="width:130px">Giá (đ)</th><th style="width:90px">Phút</th><th>Mô tả</th><th></th></tr></thead><tbody>
      ${g.items.map((s, si) => `<tr><td><input type="text" data-g="${gi}" data-s="${si}" data-k="name" value="${esc(s.name)}"></td><td><input type="text" data-g="${gi}" data-s="${si}" data-k="vi" value="${esc(s.vi)}"></td><td><input type="number" step="10000" data-g="${gi}" data-s="${si}" data-k="price" value="${s.price}"></td><td><input type="number" data-g="${gi}" data-s="${si}" data-k="duration" value="${s.duration}"></td><td><input type="text" data-g="${gi}" data-s="${si}" data-k="desc" value="${esc(s.desc)}"></td><td><button class="btn sm ghost" data-del="${gi}:${si}" title="Xoá">${IC.trash}</button></td></tr>`).join("")}</tbody></table></div>
      <button class="btn sm" data-addsvc="${gi}" style="margin:-8px 0 18px">${IC.plus} Thêm dịch vụ vào nhóm</button>`).join("");
    if (st.tab === "cols") body.innerHTML = `<div class="grid g2">${cols.map((c, i) => `<div class="card" style="box-shadow:none"><div style="display:flex;gap:14px"><img src="${esc(U(c.img))}" alt="" style="width:110px;height:110px;object-fit:cover;border-radius:8px;cursor:pointer" data-cimg="${i}" title="Đổi ảnh">
      <div style="flex:1"><div class="field"><label>Tên</label><input type="text" data-c="${i}" data-k="name" value="${esc(c.name)}"></div><div class="field"><label>Tên tiếng Anh</label><input type="text" data-c="${i}" data-k="en" value="${esc(c.en)}"></div></div></div>
      <div class="field"><label>Mô tả</label><textarea data-c="${i}" data-k="desc" style="min-height:60px">${esc(c.desc)}</textarea></div></div>`).join("")}</div>`;
    if (st.tab === "faq") body.innerHTML = faq.map((g, gi) => `<h3>${esc(g.group)}</h3>${g.items.map(([q, a], qi) => `<div class="card" style="box-shadow:none;padding:14px;margin-bottom:10px"><div class="field"><label>Câu hỏi</label><input type="text" data-fg="${gi}" data-fq="${qi}" data-fk="0" value="${esc(q)}"></div><div class="field" style="margin:0"><label>Trả lời</label><textarea data-fg="${gi}" data-fq="${qi}" data-fk="1" style="min-height:60px">${esc(a)}</textarea></div><button class="linkish" data-fdel="${gi}:${qi}" style="margin-top:6px">Xoá câu hỏi</button></div>`).join("")}<button class="btn sm" data-fadd="${gi}" style="margin-bottom:18px">${IC.plus} Thêm câu hỏi</button>`).join("");
    $$("[data-g]", body).forEach((i) => (i.oninput = () => { const s = svc[i.dataset.g].items[i.dataset.s]; s[i.dataset.k] = i.type === "number" ? +i.value : i.value; }));
    $$("[data-del]", body).forEach((b) => (b.onclick = () => { const [g, s] = b.dataset.del.split(":"); svc[g].items.splice(s, 1); draw(); }));
    $$("[data-addsvc]", body).forEach((b) => (b.onclick = () => { const g = svc[b.dataset.addsvc]; g.items.push({ id: uid(g.id + "-"), name: "New service", vi: "Dịch vụ mới", price: 100000, duration: 30, desc: "" }); draw(); }));
    $$("[data-c]", body).forEach((i) => (i.oninput = () => (cols[i.dataset.c][i.dataset.k] = i.value)));
    $$("[data-cimg]", body).forEach((im) => (im.onclick = async () => { const r = await pickMedia({ only: "image" }); if (r) { cols[im.dataset.cimg].img = U(r.src).replace(/^\.\.\//, ""); draw(); } }));
    $$("[data-fg]", body).forEach((i) => (i.oninput = () => (faq[i.dataset.fg].items[i.dataset.fq][i.dataset.fk] = i.value)));
    $$("[data-fdel]", body).forEach((b) => (b.onclick = () => { const [g, q] = b.dataset.fdel.split(":"); faq[g].items.splice(q, 1); draw(); }));
    $$("[data-fadd]", body).forEach((b) => (b.onclick = () => { faq[b.dataset.fadd].items.push(["Câu hỏi mới", ""]); draw(); }));
  }
  $$(".tabs button", el).forEach((b) => (b.onclick = () => { st.tab = b.dataset.t; ROUTES.catalog.render(el); }));
  $("#cSave", el).onclick = () => {
    if (st.tab === "services") { replaceArr(SERVICE_GROUPS, svc); DB.set("cms_services", svc); log("catalog", "Cập nhật bảng giá dịch vụ", ""); }
    if (st.tab === "cols") { replaceArr(COLLECTIONS, cols); DB.set("cms_collections", cols); log("catalog", "Cập nhật bộ sưu tập", ""); }
    if (st.tab === "faq") { replaceArr(FAQ, faq); DB.set("cms_faq", faq); log("catalog", "Cập nhật FAQ", ""); }
    toast("Đã lưu");
  };
  draw();
}};

/* ==================== THƯ VIỆN MEDIA ==================== */
ROUTES.media = { title: "Thư viện media", icon: "media", perm: "media", render(el) {
  const st = ROUTES.media.st = ROUTES.media.st || { k: "" };
  const items = [...Media.all(), ...(st.k === "site" || !st.k ? Media.siteImages() : [])].filter((m) => !st.k || (st.k === "site" ? m.site : m.kind === st.k && !m.site));
  const used = Media.usage(), cap = 5e6;
  el.innerHTML = `<div class="page-head"><div><h1>Thư viện media</h1><p>Ảnh và video tải lên, link YouTube/nhúng và link website khác — dùng lại khi biên tập trang, viết bài, sửa sản phẩm.</p></div>
    <div class="actions"><button class="btn" id="mLink">${IC.plus} Thêm link / nhúng</button><label class="btn primary">${IC.plus} Tải lên<input type="file" id="mFile" accept="image/*,video/*" multiple hidden></label></div></div>
    <div class="card" style="margin-bottom:18px"><div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:6px"><span>Bộ nhớ trình duyệt đã dùng (ảnh, nội dung)</span><span>${kb(used)} / ~5 MB</span></div><div class="meter"><span style="width:${Math.min(100, (used / cap) * 100)}%"></span></div>
      <p class="small muted" style="margin:8px 0 0">Bản demo lưu ảnh trong trình duyệt (đã tự nén) và video trong IndexedDB. Khi chạy thật, file sẽ lưu trên máy chủ/CDN và không giới hạn như vậy. Video dài nên đăng YouTube rồi nhúng link.</p></div>
    <label class="drop" id="mDrop" style="display:block;margin-bottom:18px"><b>Kéo thả ảnh hoặc video vào đây</b><br><span class="small">JPG, PNG, WEBP, MP4, WEBM</span><input type="file" id="mFile2" accept="image/*,video/*" multiple hidden></label>
    <div class="card"><div class="toolbar"><div class="chips">${[["", "Tất cả"], ["image", "Ảnh tải lên"], ["video", "Video"], ["link", "Link & nhúng"], ["site", "Ảnh có sẵn trên web"]].map(([k, n]) => `<button class="chip ${st.k === k ? "active" : ""}" data-k="${k}">${n}</button>`).join("")}</div></div>
      ${items.length ? `<div class="media-grid">${items.map((m) => mediaTile(m)).join("")}</div>` : `<div class="empty-state">Chưa có mục nào.</div>`}</div>`;
  CMS.resolveMedia(el);
  const up = async (files) => { const a = await uploadFiles([...files]); if (a.length) { toast(`Đã tải lên ${a.length} file`); ROUTES.media.render(el); } };
  $("#mFile", el).onchange = (e) => up(e.target.files); $("#mFile2", el).onchange = (e) => up(e.target.files);
  const d = $("#mDrop", el); d.ondragover = (e) => { e.preventDefault(); d.classList.add("over"); }; d.ondragleave = () => d.classList.remove("over"); d.ondrop = (e) => { e.preventDefault(); d.classList.remove("over"); up(e.dataTransfer.files); };
  $$("[data-k]", el).forEach((b) => (b.onclick = () => { st.k = b.dataset.k; ROUTES.media.render(el); }));
  $("#mLink", el).onclick = async () => {
    const u = await askText("Thêm link hoặc khối nhúng", "Dán link YouTube, Vimeo, TikTok, Instagram, Google Maps… hoặc link website khác", "", "https://"); if (!u) return;
    const e = CMS.parseEmbed(u); if (!e) return toast("Link không hợp lệ", true);
    Media.add({ id: uid("m"), kind: e.kind === "image" ? "image" : "link", name: e.label + " · " + u.replace(/^https?:\/\//, "").slice(0, 50), src: e.kind === "image" ? e.src : u, at: new Date().toISOString(), by: Auth.me.id });
    log("media", "Thêm link", u); toast("Đã thêm vào thư viện"); ROUTES.media.render(el);
  };
  $$(".m-item", el).forEach((t) => (t.onclick = () => {
    const m = items.find((x) => x.id === t.dataset.mid); if (!m) return;
    const prev = m.kind === "image" ? `<img src="${esc(U(m.src))}" alt="" style="max-height:50vh;margin:0 auto;border-radius:8px">` : m.kind === "video" ? `<video controls ${m.media ? `data-media="${m.media}"` : `src="${esc(m.src)}"`} style="width:100%;max-height:50vh"></video>` : CMS.embedHTML(CMS.parseEmbed(m.src) || { kind: "link", src: m.src });
    const mm = Modal.open(`${head(esc(m.name || "Media"))}<div class="box-body"><div class="embed-preview" style="max-height:none">${prev}</div>
      <p class="small muted" style="margin-top:12px">${m.site ? "Ảnh đang dùng trên website (không xoá được ở đây)." : `${m.size ? kb(m.size) + " · " : ""}Thêm bởi ${esc(Users.name(m.by))} · ${dt(m.at)}`}</p>
      ${m.kind !== "video" ? `<div class="field"><label>Đường dẫn</label><input type="text" readonly value="${esc(m.src.startsWith("data:") ? "(ảnh lưu trong trình duyệt)" : m.src)}"></div>` : ""}</div>
      <div class="box-foot">${!m.site ? `<button class="btn danger" id="mDel">${IC.trash} Xoá</button>` : ""}<button class="btn" data-x>Đóng</button></div>`, { wide: true });
    CMS.resolveMedia(mm);
    if ($("#mDel", mm)) $("#mDel", mm).onclick = async () => { Modal.close(); if (!(await askConfirm("Xoá khỏi thư viện?", "Nơi nào đang dùng file này trên website sẽ không hiển thị được nữa.", "Xoá"))) return;
      Media.save(Media.all().filter((x) => x.id !== m.id)); if (m.media) CMS.IDB.del(m.media); log("media", "Xoá media", m.name || m.src); toast("Đã xoá"); ROUTES.media.render(el); };
  }));
}};
