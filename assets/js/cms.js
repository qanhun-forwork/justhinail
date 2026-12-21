/* ==========================================================
   Just.hi nail — CMS (lớp nội dung do trang /admin quản lý)
   - Ghi đè dữ liệu: cài đặt cửa hàng, sản phẩm, bài viết, dịch vụ, BST, FAQ
   - Ghi đè chữ / ảnh / khối media chèn thêm trên từng trang tĩnh
   - Chế độ biên tập trực quan khi trang được mở trong khung editor của admin
   - Đếm lượt truy cập (trang công khai)
   Bản demo: dữ liệu lưu trên trình duyệt (localStorage + IndexedDB).
   Nạp sau data.js + i18n.js, trước app.js.
   ========================================================== */

const CMS = (() => {
  const get = (k, d) => { try { return JSON.parse(STORE_LS.getItem("jh_" + k)) ?? d; } catch { return d; } };
  const set = (k, v) => { STORE_LS.setItem("jh_" + k, JSON.stringify(v)); };
  const IS_ADMIN = !!window.JH_ADMIN;
  let EDIT = false;
  try { EDIT = !!(window.frameElement && window.frameElement.hasAttribute("data-cms-editor")); } catch { EDIT = false; }
  const pageId = () => (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, "") || "index";
  const today = (d = new Date()) => { const x = new Date(d.getTime() - d.getTimezoneOffset() * 6e4); return x.toISOString().slice(0, 10); };

  /* ---------- 1. Ghi đè dữ liệu ---------- */
  function replaceArr(arr, val) { if (Array.isArray(val)) arr.splice(0, arr.length, ...val); }
  const s = get("cms_settings", null);
  if (s) {
    ["name", "tagline", "phone", "email", "address", "igHandle", "igDM", "announce", "googleClientId"].forEach((k) => { if (s[k] != null && s[k] !== "") STORE[k] = s[k]; });
    if (s.phone) STORE.phoneRaw = "84" + String(s.phone).replace(/\D/g, "").replace(/^0/, "");
    if (Array.isArray(s.hours)) STORE.hours = s.hours;
    if (s.social) Object.assign(STORE.social, s.social);
    if (s.bank) Object.assign(STORE.bank, s.bank);
  }
  replaceArr(COLLECTIONS, get("cms_collections", null));
  replaceArr(SERVICE_GROUPS, get("cms_services", null));
  replaceArr(FAQ, get("cms_faq", null));
  replaceArr(PRODUCTS, get("cms_products", null));
  replaceArr(ARTICLES, get("cms_articles", null));
  if (!IS_ADMIN) {
    // Trang công khai: ẩn sản phẩm nháp, bài nháp và bài hẹn giờ chưa tới ngày
    replaceArr(PRODUCTS, PRODUCTS.filter((p) => !p.hidden));
    const t = today();
    replaceArr(ARTICLES, ARTICLES.filter((a) => (a.status || "published") === "published" && (a.date || "") <= t));
  }

  /* ---------- 2. Làm sạch HTML & khối nhúng ---------- */
  function sanitize(html) {
    const doc = new DOMParser().parseFromString(`<div>${html}</div>`, "text/html");
    doc.querySelectorAll("script,style,object,embed,link,meta,base,form").forEach((n) => n.remove());
    doc.querySelectorAll("*").forEach((el) => {
      [...el.attributes].forEach((a) => {
        const n = a.name.toLowerCase(), v = a.value.trim().toLowerCase();
        if (n.startsWith("on") || n === "srcdoc") el.removeAttribute(a.name);
        else if (["href", "src", "action", "formaction", "poster"].includes(n) && /^(javascript|vbscript|data:text)/.test(v)) el.removeAttribute(a.name);
      });
      if (el.tagName === "IFRAME" && !/^https:\/\//i.test(el.getAttribute("src") || "")) el.remove();
    });
    return doc.body.firstChild.innerHTML;
  }

  function parseEmbed(input) {
    let url = String(input || "").trim();
    const code = url.match(/<iframe[^>]*\ssrc=["']([^"']+)["']/i);
    if (code) url = code[1];
    let m;
    if ((m = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/|youtube-nocookie\.com\/embed\/)([\w-]{11})/i)))
      return { kind: "youtube", label: "YouTube", src: `https://www.youtube-nocookie.com/embed/${m[1]}`, ratio: /shorts\//.test(url) ? "9/16" : "16/9" };
    if ((m = url.match(/vimeo\.com\/(?:video\/)?(\d+)/i))) return { kind: "vimeo", label: "Vimeo", src: `https://player.vimeo.com/video/${m[1]}`, ratio: "16/9" };
    if ((m = url.match(/tiktok\.com\/@[^/]+\/video\/(\d+)/i)) || (m = url.match(/tiktok\.com\/embed\/(?:v2\/)?(\d+)/i)))
      return { kind: "tiktok", label: "TikTok", src: `https://www.tiktok.com/embed/v2/${m[1]}`, ratio: "9/16" };
    if ((m = url.match(/instagram\.com\/(p|reel|tv)\/([\w-]+)/i))) return { kind: "instagram", label: "Instagram", src: `https://www.instagram.com/${m[1]}/${m[2]}/embed`, ratio: "4/5" };
    if (/facebook\.com\/.+\/(videos|posts|reel)\//i.test(url) || /fb\.watch\//i.test(url))
      return { kind: "facebook", label: "Facebook", src: `https://www.facebook.com/plugins/${/video|reel|fb\.watch/i.test(url) ? "video" : "post"}.php?href=${encodeURIComponent(url)}&show_text=false`, ratio: "16/9" };
    if ((m = url.match(/open\.spotify\.com\/(track|album|playlist|episode|show)\/(\w+)/i))) return { kind: "spotify", label: "Spotify", src: `https://open.spotify.com/embed/${m[1]}/${m[2]}`, ratio: "", height: 152 };
    if (/google\.[a-z.]+\/maps\/embed/i.test(url)) return { kind: "map", label: "Google Maps", src: url, ratio: "4/3" };
    if (/^https:\/\/.+\.(mp4|webm|mov)(\?.*)?$/i.test(url)) return { kind: "video", label: "Video", src: url };
    if (/^https?:\/\/.+\.(jpe?g|png|webp|gif|avif)(\?.*)?$/i.test(url)) return { kind: "image", label: "Ảnh", src: url };
    if (code && /^https:\/\//i.test(url)) return { kind: "iframe", label: "Nhúng", src: url, ratio: "16/9" };
    if (/^https?:\/\//i.test(url)) return { kind: "link", label: "Liên kết", src: url };
    return null;
  }

  const escA = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  /* item: {kind, src, caption, title, media(id IndexedDB), ratio, height} */
  function embedHTML(it) {
    const cap = it.caption ? `<figcaption>${escA(it.caption)}</figcaption>` : "";
    if (it.kind === "image") return `<figure class="cms-embed cms-image"><img src="${escA(it.src)}" alt="${escA(it.alt || it.caption || "")}" loading="lazy">${cap}</figure>`;
    if (it.kind === "video") return `<figure class="cms-embed cms-video"><video controls playsinline preload="metadata" ${it.media ? `data-media="${escA(it.media)}"` : `src="${escA(it.src)}"`}></video>${cap}</figure>`;
    if (it.kind === "link") {
      let host = ""; try { host = new URL(it.src).hostname.replace(/^www\./, ""); } catch {}
      return `<figure class="cms-embed"><a class="cms-linkcard" href="${escA(it.src)}" target="_blank" rel="noopener"><small>${escA(host)}</small><b>${escA(it.title || it.caption || it.src)}</b><span>Mở liên kết ↗</span></a></figure>`;
    }
    const style = it.height ? `height:${+it.height}px` : `aspect-ratio:${it.ratio || "16/9"}`;
    const narrow = it.ratio === "9/16" || it.ratio === "4/5" ? " is-portrait" : "";
    return `<figure class="cms-embed cms-${escA(it.kind)}${narrow}"><div class="ce-frame" style="${style}"><iframe src="${escA(it.src)}" loading="lazy" allowfullscreen allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" title="${escA(it.label || it.kind)}"></iframe></div>${cap}</figure>`;
  }

  /* ---------- 3. Media trong IndexedDB (video tải lên) ---------- */
  const IDB = {
    open() {
      return new Promise((res, rej) => {
        if (!window.indexedDB) return rej(new Error("no idb"));
        const r = indexedDB.open("jh_media", 1);
        r.onupgradeneeded = () => r.result.createObjectStore("files");
        r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
      });
    },
    async put(id, blob) { const db = await IDB.open(); return new Promise((res, rej) => { const tx = db.transaction("files", "readwrite"); tx.objectStore("files").put(blob, id); tx.oncomplete = res; tx.onerror = () => rej(tx.error); }); },
    async get(id) { const db = await IDB.open(); return new Promise((res) => { const r = db.transaction("files").objectStore("files").get(id); r.onsuccess = () => res(r.result); r.onerror = () => res(null); }); },
    async del(id) { const db = await IDB.open(); return new Promise((res) => { const tx = db.transaction("files", "readwrite"); tx.objectStore("files").delete(id); tx.oncomplete = res; tx.onerror = res; }); },
  };
  const urlCache = {};
  async function resolveMedia(root = document) {
    for (const el of root.querySelectorAll("[data-media]:not([data-media-ok])")) {
      el.setAttribute("data-media-ok", "");
      const id = el.dataset.media;
      try {
        if (!urlCache[id]) { const b = await IDB.get(id); if (b) urlCache[id] = URL.createObjectURL(b); }
        if (urlCache[id]) el.src = urlCache[id];
        else el.insertAdjacentHTML("afterend", `<p class="cms-missing">Video này chỉ có trên trình duyệt đã tải lên (bản demo).</p>`);
      } catch { /* trình duyệt chặn IndexedDB */ }
    }
  }

  /* ---------- 4. Ghi đè nội dung trang tĩnh ---------- */
  const TEXT_SEL = "h1,h2,h3,h4,h5,p,li,blockquote,figcaption,dt,dd,.eyebrow,.script,.btn,.link-arrow,.link-btn,summary,td,th";
  const tagged = { texts: [], imgs: [] };
  function tagPage() {
    const main = document.querySelector("main"); if (!main) return;
    const skip = (el) => el.closest("form,select,.filters,[data-cms-skip],.cms-insert") || (el.id && !/^s\d+$/.test(el.id));
    let cand = [...main.querySelectorAll(TEXT_SEL)].filter((el) => !skip(el) && el.textContent.trim());
    cand = cand.filter((el) => !cand.some((o) => o !== el && o.contains(el)));
    cand.forEach((el, i) => { el.dataset.cms = "t" + i; tagged.texts.push(el); });
    [...main.querySelectorAll("img")].filter((el) => !skip(el)).forEach((el, i) => { el.dataset.cmsImg = "i" + i; tagged.imgs.push(el); });
  }
  function applyPage() {
    const ov = get("cms_page_" + pageId(), null);
    tagged.texts.forEach((el) => { el._orig = { h: el.innerHTML, href: el.getAttribute("href") }; });
    tagged.imgs.forEach((el) => { el._orig = { src: el.getAttribute("src"), alt: el.getAttribute("alt") || "" }; });
    if (!ov) return;
    Object.entries(ov.texts || {}).forEach(([k, v]) => {
      const el = document.querySelector(`[data-cms="${k}"]`); if (!el) return;
      if (v.h != null) { el.innerHTML = sanitize(v.h); el.removeAttribute("data-i18n"); }
      if (v.href != null && el.tagName === "A") el.setAttribute("href", v.href);
      if (v.hide) el.classList.add(EDIT ? "cms-hidden-edit" : "cms-hidden");
    });
    Object.entries(ov.imgs || {}).forEach(([k, v]) => {
      const el = document.querySelector(`[data-cms-img="${k}"]`); if (!el) return;
      if (v.src) { el.src = v.src; el.removeAttribute("srcset"); }
      if (v.alt != null) el.alt = v.alt;
    });
    (ov.ins || []).forEach((ins) => {
      const after = document.querySelector(`[data-cms="${ins.after}"],[data-cms-img="${ins.after}"]`); if (!after) return;
      const box = document.createElement("div");
      box.className = "cms-insert"; box.dataset.insId = ins.id; box.dataset.after = ins.after;
      box.innerHTML = sanitize(embedHTML(ins.item));
      (after.closest("figure,.split-img,.hero-visual") || after).after(box);
    });
  }

  /* ---------- 5. Đếm lượt truy cập ---------- */
  function track() {
    if (IS_ADMIN || EDIT || /^(admin)$/.test(pageId())) return;
    try {
      const st = get("stats", { days: {} });
      const d = today(); const day = st.days[d] || (st.days[d] = { v: 0, u: 0, pages: {}, ref: {}, dev: { m: 0, d: 0 } });
      day.v++; day.pages[pageId()] = (day.pages[pageId()] || 0) + 1;
      if (get("visitor_day", "") !== d) { set("visitor_day", d); day.u++; day.dev[matchMedia("(max-width: 760px)").matches ? "m" : "d"]++;
        let ref = "Trực tiếp"; try { if (document.referrer && new URL(document.referrer).host !== location.host) ref = new URL(document.referrer).hostname.replace(/^www\./, ""); } catch {}
        const utm = new URLSearchParams(location.search).get("utm_source"); if (utm) ref = utm;
        day.ref[ref] = (day.ref[ref] || 0) + 1; }
      const keys = Object.keys(st.days).sort(); while (keys.length > 120) delete st.days[keys.shift()];
      set("stats", st);
      if (pageId() === "article") { const id = new URLSearchParams(location.search).get("id"); if (id) { const av = get("article_views", {}); av[id] = (av[id] || 0) + 1; set("article_views", av); } }
    } catch { /* bộ nhớ đầy hoặc bị chặn */ }
  }

  /* ---------- 6. Chế độ biên tập trực quan (trong khung editor) ---------- */
  function startEditor() {
    const P = window.parent;
    document.documentElement.classList.add("cms-editing");
    const st = document.createElement("style");
    st.textContent = `
      .cms-editing [data-cms]{outline:1px dashed transparent;outline-offset:3px;transition:outline-color .15s;cursor:text}
      .cms-editing [data-cms]:hover{outline-color:rgba(110,74,85,.55)}
      .cms-editing [data-cms]:focus{outline:2px solid #6e4a55;background:rgba(110,74,85,.04)}
      .cms-editing [data-cms-img]{cursor:pointer}
      .cms-editing [data-cms-img]:hover{outline:3px solid #6e4a55;outline-offset:-3px}
      .cms-editing .cms-hidden-edit{opacity:.35;text-decoration:line-through}
      .cms-editing .cms-insert{outline:2px dashed #6e4a55;outline-offset:4px;position:relative}
      .cms-editing .cms-insert::before{content:"Khối media chèn thêm · bấm để xoá";position:absolute;top:-26px;left:0;font:500 11px/1 'Be Vietnam Pro',sans-serif;background:#6e4a55;color:#fff;padding:6px 8px;border-radius:4px;z-index:3}
      .cms-editing .reveal{opacity:1!important;transform:none!important}
      .cms-editing *,.cms-editing *::before,.cms-editing *::after{animation:none!important}
      #cmsBar{position:absolute;z-index:9999;display:none;gap:2px;align-items:center;background:#2b2725;color:#fff;border-radius:8px;padding:4px;box-shadow:0 8px 24px rgba(0,0,0,.25);font:500 12px/1 'Be Vietnam Pro',sans-serif}
      #cmsBar button{all:unset;cursor:pointer;padding:7px 9px;border-radius:5px;white-space:nowrap}
      #cmsBar button:hover{background:rgba(255,255,255,.14)}
      #cmsBar input{all:unset;background:#fff;color:#222;border-radius:4px;padding:6px 8px;width:220px;font-size:12px}
      #cmsBar .sep{width:1px;height:18px;background:rgba(255,255,255,.2);margin:0 3px}`;
    document.head.appendChild(st);
    const bar = document.createElement("div"); bar.id = "cmsBar"; bar.setAttribute("data-cms-skip", ""); document.body.appendChild(bar);
    let cur = null;
    const dirty = () => { try { P.CMSAdmin && P.CMSAdmin.dirty(); } catch {} };
    const place = (el) => { const r = el.getBoundingClientRect(); bar.style.display = "flex"; bar.style.top = Math.max(4, scrollY + r.top - bar.offsetHeight - 10) + "px"; bar.style.left = Math.max(4, Math.min(scrollX + r.left, scrollX + innerWidth - bar.offsetWidth - 8)) + "px"; };
    const hide = () => { bar.style.display = "none"; cur = null; };

    tagged.texts.forEach((el) => { el.contentEditable = "true"; el.spellcheck = false; el.addEventListener("input", dirty); });
    document.addEventListener("click", (e) => { const a = e.target.closest("a"); if (a && !e.target.closest("#cmsBar")) e.preventDefault(); }, true);
    document.addEventListener("submit", (e) => e.preventDefault(), true);
    document.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.closest && e.target.closest("[data-cms]") && !/^(P|LI|BLOCKQUOTE|DD|TD)$/.test(e.target.tagName)) e.preventDefault(); });

    function textBar(el) {
      cur = el;
      const isA = el.tagName === "A";
      const hidden = el.classList.contains("cms-hidden-edit");
      bar.innerHTML = `<button data-c="bold"><b>B</b></button><button data-c="italic"><i>I</i></button><button data-c="link">Gắn link</button><button data-c="unlink">Bỏ link</button>
        ${isA ? `<span class="sep"></span><input id="cmsHref" placeholder="Đường dẫn (URL)" value="${escA(el.getAttribute("href") || "")}">` : ""}
        <span class="sep"></span><button data-c="media">＋ Chèn media bên dưới</button><button data-c="hide">${hidden ? "Hiện lại" : "Ẩn khối"}</button><button data-c="reset">Khôi phục</button>`;
      place(el);
      const h = bar.querySelector("#cmsHref"); if (h) h.oninput = () => { el.setAttribute("href", h.value.trim()); dirty(); };
    }
    function imgBar(el) {
      cur = el;
      bar.innerHTML = `<button data-c="img">Đổi ảnh</button><span class="sep"></span><input id="cmsAlt" placeholder="Mô tả ảnh (alt)" value="${escA(el.alt)}"><span class="sep"></span><button data-c="media">＋ Chèn media bên dưới</button><button data-c="reset">Khôi phục</button>`;
      place(el);
      bar.querySelector("#cmsAlt").oninput = (e) => { el.alt = e.target.value; dirty(); };
    }
    document.addEventListener("focusin", (e) => { const el = e.target.closest && e.target.closest("[data-cms]"); if (el) textBar(el); });
    document.addEventListener("click", (e) => {
      if (e.target.closest("#cmsBar")) return;
      const img = e.target.closest("[data-cms-img]"); if (img) { e.preventDefault(); imgBar(img); return; }
      const ins = e.target.closest(".cms-insert");
      if (ins) { e.preventDefault(); if (ins.dataset.armed) { ins.remove(); dirty(); hide(); } else { ins.dataset.armed = "1"; ins.style.outlineColor = "#b8323c"; setTimeout(() => { delete ins.dataset.armed; ins.style.outlineColor = ""; }, 2500); } return; }
      if (!e.target.closest("[data-cms]")) hide();
    });
    bar.addEventListener("mousedown", (e) => { if (e.target.tagName !== "INPUT") e.preventDefault(); });
    bar.addEventListener("click", async (e) => {
      const b = e.target.closest("button"); if (!b || !cur) return;
      const c = b.dataset.c, el = cur;
      if (c === "bold" || c === "italic" || c === "unlink") { document.execCommand(c); dirty(); }
      if (c === "link") { const u = await P.CMSAdmin.ask("Gắn liên kết", "Dán đường dẫn (https://… hoặc tên trang như booking.html)"); if (u) { el.focus(); document.execCommand("createLink", false, u); dirty(); } }
      if (c === "hide") { el.classList.toggle("cms-hidden-edit"); dirty(); textBar(el); }
      if (c === "reset") {
        if (el.dataset.cmsImg) { el.src = el._orig.src; el.alt = el._orig.alt; }
        else { el.innerHTML = el._orig.h; if (el._orig.href != null) el.setAttribute("href", el._orig.href); el.classList.remove("cms-hidden-edit"); }
        dirty(); hide();
      }
      if (c === "img") { const r = await P.CMSAdmin.pickMedia({ only: "image" }); if (r) { el.src = r.src; el.removeAttribute("srcset"); if (r.alt) el.alt = r.alt; dirty(); imgBar(el); } }
      if (c === "media") {
        const item = await P.CMSAdmin.pickMedia({ embed: true }); if (!item) return;
        const box = document.createElement("div"); box.className = "cms-insert"; box.dataset.insId = "x" + Date.now().toString(36);
        box.dataset.after = el.dataset.cms || el.dataset.cmsImg; box._item = item; box.innerHTML = sanitize(embedHTML(item));
        (el.closest("figure,.split-img,.hero-visual") || el).after(box); resolveMedia(box); dirty(); hide();
      }
    });
    addEventListener("scroll", () => { if (cur) place(cur); }, { passive: true });

    window.CMS_EDIT = {
      collect() {
        const old = get("cms_page_" + pageId(), {}) || {};
        const out = { texts: {}, imgs: {}, ins: [] };
        tagged.texts.forEach((el) => {
          const k = el.dataset.cms, v = {};
          if (el.innerHTML !== el._orig.h) v.h = el.innerHTML;
          if (el.tagName === "A" && el.getAttribute("href") !== el._orig.href) v.href = el.getAttribute("href");
          if (el.classList.contains("cms-hidden-edit")) v.hide = true;
          // giữ phần đã lưu trước đó nếu không thay đổi trong lần này
          const prev = (old.texts || {})[k];
          if (prev && prev.h != null && v.h == null && el.innerHTML === sanitize(prev.h)) v.h = prev.h;
          if (Object.keys(v).length) out.texts[k] = v;
        });
        tagged.imgs.forEach((el) => {
          const k = el.dataset.cmsImg, v = {};
          if (el.getAttribute("src") !== el._orig.src) v.src = el.getAttribute("src");
          if ((el.getAttribute("alt") || "") !== el._orig.alt) v.alt = el.getAttribute("alt") || "";
          const prev = (old.imgs || {})[k]; if (prev && !v.src && prev.src && el.getAttribute("src") === prev.src) v.src = prev.src;
          if (Object.keys(v).length) out.imgs[k] = v;
        });
        const oldIns = Object.fromEntries((old.ins || []).map((i) => [i.id, i]));
        document.querySelectorAll(".cms-insert").forEach((b) => { const item = b._item || (oldIns[b.dataset.insId] || {}).item; if (item) out.ins.push({ id: b.dataset.insId, after: b.dataset.after, item }); });
        // Phần tử đã được ghi đè trước đó: _orig là bản đã ghi đè => so với HTML gốc lấy từ admin
        return out;
      },
      count() { const c = this.collect(); return Object.keys(c.texts).length + Object.keys(c.imgs).length + c.ins.length; },
    };
    try { P.CMSAdmin && P.CMSAdmin.ready(window); } catch {}
  }

  /* ---------- Khởi động ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    tagPage();
    if (EDIT) {
      // Trong editor: ghi nhớ bản GỐC trước khi áp bản đã lưu, để collect() so với bản gốc
      tagged.texts.forEach((el) => { el._base = { h: el.innerHTML, href: el.getAttribute("href") }; });
      tagged.imgs.forEach((el) => { el._base = { src: el.getAttribute("src"), alt: el.getAttribute("alt") || "" }; });
    }
    applyPage();
    if (EDIT) {
      tagged.texts.forEach((el) => { el._orig = el._base; });
      tagged.imgs.forEach((el) => { el._orig = el._base; });
      document.querySelectorAll(".cms-insert").forEach((b) => { const ov = get("cms_page_" + pageId(), {}); const f = (ov.ins || []).find((i) => i.id === b.dataset.insId); if (f) b._item = f.item; });
      startEditor();
    }
    resolveMedia();
    track();
  });
  // Nội dung do JS vẽ sau (bài viết, sản phẩm) có thể chứa video IndexedDB
  addEventListener("load", () => resolveMedia());

  return { get, set, sanitize, parseEmbed, embedHTML, IDB, resolveMedia, pageId, today, EDIT, IS_ADMIN };
})();
