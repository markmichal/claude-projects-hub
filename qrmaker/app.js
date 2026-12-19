// QR Maker screens, yellow look (2026-12-15). Data comes from window.QRData (see data.js).
(function () {
  const D = window.QRData;
  const app = document.getElementById("app");
  const state = {
    me: null, access: null, codes: [],
    filter: localStorage.getItem("qr-filter") || "all", q: "", showAll: false, owner: null,
    extraGroups: JSON.parse(localStorage.getItem("qr-extra-groups") || "[]"),
  };

  // ---------- Small helpers ----------
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const shortUrl = (c) => D.shortBase + "/" + c.slug;
  const niceUrl = (u) => String(u).replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/$/, "");
  const $ = (id) => document.getElementById(id);
  function cleanUrl(u) {
    u = u.trim(); if (!/^https?:\/\//i.test(u)) u = "https://" + u;
    try { const x = new URL(u); return /\./.test(x.hostname) && !/\s/.test(u) ? x.href : ""; } catch { return ""; }
  }
  const canEdit = (c) => state.access.admin || c.owner_email === state.me.email;
  const plural = (n, w) => n + " " + w + (+n === 1 ? "" : "s");
  function toast(msg) {
    const t = document.createElement("div"); t.className = "toast"; t.textContent = msg;
    document.body.appendChild(t); setTimeout(() => t.remove(), 2200);
  }
  function ago(iso) {
    if (!iso) return "Not yet";
    const m = Math.round((Date.now() - Date.parse(iso)) / 6e4);
    if (m < 60) return m <= 1 ? "Just now" : m + " min ago";
    const h = Math.round(m / 60); if (h < 24) return h + " hr ago";
    const d = Math.round(h / 24); if (d === 1) return "Yesterday";
    if (d < 14) return d + " days ago";
    if (d < 60) return Math.round(d / 7) + " weeks ago";
    return Math.round(d / 30) + " months ago";
  }
  const initials = (name, email) => {
    const w = String(name || email || "?").replace(/@.*/, "").split(/[\s._-]+/).filter(Boolean);
    return ((w[0] || "?")[0] + (w[1] ? w[1][0] : "")).toUpperCase();
  };
  const fmt = (d, o) => d.toLocaleDateString("en-US", o);
  const dayKey = (d) => d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();

  // ---------- QR drawing (with styles) ----------
  // Official Cru brandmark (from Mark's cru-branding skill, assets/logo/cru-brandmark.svg). Used as-is, never redrawn.
  const CRU_MARK = `<path d="M1064.32,692.4c-1.56,0-3.02-.29-4.38-.87-1.36-.58-2.56-1.39-3.59-2.42-1.03-1.03-1.84-2.23-2.42-3.59-.58-1.36-.87-2.82-.87-4.38s.29-3.02.87-4.38c.58-1.36,1.39-2.56,2.42-3.59,1.03-1.03,2.23-1.84,3.59-2.42,1.36-.58,2.82-.87,4.38-.87s3.02.29,4.38.87c1.36.58,2.56,1.39,3.59,2.42,1.03,1.03,1.84,2.23,2.42,3.59.58,1.36.87,2.82.87,4.38s-.29,3.02-.87,4.38c-.58,1.36-1.39,2.56-2.42,3.59s-2.23,1.84-3.59,2.42c-1.36.58-2.82.87-4.38.87ZM1064.32,690.3c1.69,0,3.23-.41,4.62-1.24s2.49-1.93,3.32-3.32c.83-1.39,1.24-2.93,1.24-4.62s-.41-3.23-1.24-4.62c-.83-1.39-1.93-2.49-3.32-3.32-1.39-.83-2.92-1.24-4.62-1.24s-3.23.41-4.62,1.24c-1.39.83-2.49,1.93-3.32,3.32-.83,1.39-1.24,2.93-1.24,4.62s.41,3.23,1.24,4.62c.83,1.39,1.93,2.49,3.32,3.32s2.93,1.24,4.62,1.24ZM1060.5,686.2v-10.4h4.99c.53,0,1.04.12,1.53.37.49.25.9.62,1.23,1.1s.49,1.08.49,1.78-.17,1.31-.5,1.83c-.33.51-.76.9-1.27,1.18-.51.27-1.04.41-1.59.41h-3.86v-1.42h3.38c.48,0,.91-.17,1.29-.51.38-.34.57-.83.57-1.47s-.19-1.13-.57-1.41c-.38-.28-.8-.42-1.25-.42h-2.62v8.98h-1.82ZM1066.56,681.36l2.59,4.83h-2.03l-2.52-4.83h1.96Z"/><polygon fill="#ffd000" points="955.07 426.93 955.07 624.93 930.32 624.93 930.32 451.68 757.07 451.68 757.07 426.93 955.07 426.93"/><polygon fill="#007890" points="930.32 371.24 806.57 371.24 806.57 395.99 955.07 395.99 955.07 247.5 930.32 247.5 930.32 371.24"/><polygon fill="#f08020" points="986.01 426.93 986.01 692.99 1010.76 692.99 1010.76 451.68 1134.5 451.68 1134.5 426.93 986.01 426.93"/><polygon fill="#00c0d8" points="1010.76 371.24 1010.76 198 986.01 198 986.01 395.99 1184 395.99 1184 371.24 1010.76 371.24"/><path d="M409.8,731.53l17.86,16.67-4.65,5.49c-27.79,32.52-60.46,48.31-99.9,48.31-69.02,0-125.17-57.4-125.17-127.97v-.92c0-33.94,12.81-65.9,36.08-89.99,23.61-24.49,55.44-37.96,89.57-37.96,48.52,0,76.68,22.87,97.78,45.25l5.18,5.52-17.96,16.75-5.1-5.47c-24.14-25.78-49.71-37.8-80.38-37.8-56.08,0-99.98,45.38-99.98,103.28v.9c0,57.42,45.06,104.15,100.45,104.15,31.09,0,56.9-12.81,81.12-40.36l5.1-5.84ZM497.76,594.74v-44.06h-24.75v245.78h24.75v-127.05c0-41.73,32.41-99.98,85.24-99.98h9.83v-24.22l-8.43-.08c-39.36,0-68.97,21.87-86.64,49.6M806.57,550.68v137.19c0,57.08-29.4,89.86-80.64,89.86s-80.61-32.78-80.61-89.86v-137.19h-24.72v138.12c0,69.81,39.99,113.21,104.41,113.21h1.85c64.42,0,104.47-43.4,104.47-113.21v-138.12h-24.75Z"/>`;
  // Same official file with every part black, for one-color use (the brand rules allow black or white).
  const CRU_MARK_BLACK = CRU_MARK.replace(/fill="#[0-9a-fA-F]+"/g, 'fill="#000000"');
  const CRU_MARK_WHITE = CRU_MARK.replace(/fill="#[0-9a-fA-F]+"/g, 'fill="#ffffff"');
  const STYLE0 = { shape: "square", eye: "square", color: "#000000", bg: "#ffffff", logo: "none" };
  const styleOf = (c) => ({ ...STYLE0, ...((c && c.style) || {}) });
  // A logo covers the middle, so use the strongest error fixing (H) then; M otherwise.
  function matrix(text, level) { const q = qrcode(0, level); q.addData(text); q.make(); return q; }
  function qrSvg(text, o) {
    o = { ...STYLE0, ...(o || {}) };
    const hasLogo = o.logo === "cru" || o.logo === "cru-black" || o.logo === "cru-white" || (o.logo === "yours" && o.img);
    const clearBg = o.bg === "transparent";
    const q = matrix(text, hasLogo ? "H" : "M"), n = q.getModuleCount(), m = 4, u = 10, S = (n + m * 2) * u;
    const inEye = (r, c) => (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);
    const mid = (n - 1) / 2, clear = hasLogo ? Math.round(n * 0.16) : -1, k = clear / 5;
    let out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}">${clearBg ? "" : `<rect width="${S}" height="${S}" fill="${o.bg}"/>`}<g fill="${o.color}">`;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      if (!q.isDark(r, c) || inEye(r, c)) continue;
      if (clear > 0 && Math.abs(r - mid) <= clear && Math.abs(c - mid) <= clear) continue;
      const x = (c + m) * u, y = (r + m) * u;
      if (o.shape === "dots") out += `<circle cx="${x + 5}" cy="${y + 5}" r="4.6"/>`;
      else if (o.shape === "rounded") out += `<rect x="${x + .4}" y="${y + .4}" width="9.2" height="9.2" rx="3.6"/>`;
      else if (o.shape === "tiles") out += `<rect x="${x + .8}" y="${y + .8}" width="8.4" height="8.4" rx="1.4"/><path d="M${x + .8} ${y + 9.2}L${x + .8} ${y + 2.2}Q${x + .8} ${y + .8} ${x + 2.2} ${y + .8}L${x + 9.2} ${y + .8}Z" fill="#fff" fill-opacity=".28"/>`;
      else out += `<rect x="${x}" y="${y}" width="10.2" height="10.2"/>`;
    }
    out += "</g>";
    [[0, 0], [0, n - 7], [n - 7, 0]].forEach(([r, c]) => {
      const x = (c + m) * u, y = (r + m) * u;
      // Corners are always square: rounded and circle corners made phones slow to find the code
      // (tested 2026-12-15 with two QR readers). Old codes saved with other corners draw square too.
      {
        const rx = [0, 0];
        out += `<rect x="${x + 5}" y="${y + 5}" width="60" height="60" rx="${rx[0]}" fill="none" stroke="${o.color}" stroke-width="10"/><rect x="${x + 20}" y="${y + 20}" width="30" height="30" rx="${rx[1]}" fill="${o.color}"/>`;
      }
    });
    const c0 = (mid + m) * u + 5;
    if (o.logo === "cru") {
      // The color logo sits on a white tile (brand rule). Black and white logos have no tile.
      out += `<g transform="translate(${c0} ${c0}) scale(${k})"><rect x="-52" y="-36" width="104" height="72" rx="14" fill="#ffffff"/><svg x="-46" y="-30" width="92" height="60" viewBox="190 180 1010 640">${CRU_MARK}</svg></g>`;
    } else if (o.logo === "cru-black") {
      out += `<g transform="translate(${c0} ${c0}) scale(${k})"><svg x="-46" y="-30" width="92" height="60" viewBox="190 180 1010 640">${CRU_MARK_BLACK}</svg></g>`;
    } else if (o.logo === "cru-white") {
      out += `<g transform="translate(${c0} ${c0}) scale(${k})"><svg x="-46" y="-30" width="92" height="60" viewBox="190 180 1010 640" fill="#ffffff">${CRU_MARK_WHITE}</svg></g>`;
    } else if (o.logo === "yours" && o.img) {
      out += `<g transform="translate(${c0} ${c0}) scale(${k})"><image href="${esc(o.img)}" x="-40" y="-40" width="80" height="80" preserveAspectRatio="xMidYMid meet"/></g>`;
    }
    return out + "</svg>";
  }
  function download(name, blob) {
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  function pngBlob(svg, px) {
    return new Promise((ok, bad) => {
      const img = new Image();
      const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
      img.onload = () => {
        const cv = document.createElement("canvas"); cv.width = cv.height = px;
        cv.getContext("2d").drawImage(img, 0, 0, px, px); URL.revokeObjectURL(url);
        cv.toBlob(ok, "image/png");
      };
      img.onerror = () => { URL.revokeObjectURL(url); bad(new Error("Couldn't make the picture.")); };
      img.src = url;
    });
  }
  const fileName = (c) => (c.name.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase() || c.slug) + "-qr";

  // Website picture: the site's icon on a soft tile, covered by a screenshot if one loads.
  function shot(url, size) {
    let host = ""; try { host = new URL(url).hostname; } catch { /* leave blank */ }
    const w = size === "lg" ? 600 : 240;
    return `<span class="shot ${size}"><img class="fav" alt="" src="https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64" onerror="this.remove()"><img class="pic" alt="" loading="lazy" src="https://s0.wp.com/mshots/v1/${encodeURIComponent(url)}?w=${w}" onerror="this.remove()"></span>`;
  }

  // ---------- Shared bits of the yellow top ----------
  const LOGO = `<svg width="28" height="28" viewBox="0 0 26 26" aria-hidden="true"><rect x="1" y="1" width="10" height="10"/><rect x="15" y="1" width="10" height="10"/><rect x="1" y="15" width="10" height="10"/><rect x="16" y="16" width="4" height="4"/><rect x="21" y="21" width="4" height="4"/></svg>`;
  const DECO = `<svg class="deco" width="520" height="520" viewBox="0 0 520 520" aria-hidden="true"><g fill="none" stroke="#000" stroke-width="28"><rect width="160" height="160"/><rect x="360" width="160" height="160"/><rect y="360" width="160" height="160"/></g><rect x="220" y="220" width="60" height="60"/><rect x="320" y="300" width="40" height="40"/><rect x="400" y="400" width="80" height="80"/></svg>`;
  const ARROW_L = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M19 12H5M11 18l-6-6 6-6"/></svg>`;
  function topbar(extra) {
    return `<header class="topbar wrap">
      <a class="logo" href="#">${LOGO}QR Maker${extra || ""}</a>
      <div class="me"><button type="button" class="avatar" id="meBtn" aria-label="Your account">${esc(initials(state.me.name, state.me.email))}</button>
        <div id="meMenu" hidden><div class="shade" data-close></div><div class="menu">
          <div class="who"><b>${esc(state.me.name || state.me.email)}</b><span>${esc(state.me.email)}</span></div>
          ${state.access.admin ? `<a class="mi" href="#/admin">Admin<span class="n">admins only</span></a>` : ""}
          <button type="button" class="mi" id="outBtn">Sign out</button></div></div></div>
    </header>`;
  }
  function wireTop() {
    const btn = $("meBtn"), menu = $("meMenu");
    btn.onclick = () => (menu.hidden = !menu.hidden);
    menu.querySelector("[data-close]").onclick = () => (menu.hidden = true);
    $("outBtn").onclick = async () => { await D.signOut(); location.hash = ""; start(); };
    addFooter();
  }

  // ---------- Feedback (bottom of every page) ----------
  function addFooter() {
    const f = document.createElement("footer"); f.className = "foot";
    f.innerHTML = `<span>Have an idea, or is something not working right?</span><button type="button" class="softbtn" id="fbBtn">Send feedback</button>`;
    app.appendChild(f);
    $("fbBtn").onclick = feedbackForm;
  }
  function feedbackForm() {
    const box = document.createElement("div"); box.className = "modal";
    box.innerHTML = `<div class="shade" data-close style="background:rgba(31,31,71,.35)"></div>
      <form class="card modalcard" id="fbForm">
        <h2 style="font-size:22px">Tell us what you'd change</h2>
        <p style="margin:6px 0 6px;font-size:14px;color:var(--mute)">New ideas, things that bug you, anything. Mark reads every one.</p>
        <p style="margin:0 0 14px;font-size:13px;color:var(--mute)">From <b style="color:var(--ink)">${esc(state.me.name || state.me.email)}</b>${state.me.name ? ` (${esc(state.me.email)})` : ""}, so we can tell you when it's done.</p>
        <div class="segs" style="display:inline-flex;margin-bottom:12px" id="fbKind">${["Idea", "Problem", "Other"].map((k, i) => `<button type="button" class="seg${i ? "" : " on"}" data-k="${k}">${k === "Problem" ? "Something's wrong" : k}</button>`).join("")}</div>
        <textarea class="inp" id="fbMsg" rows="5" maxlength="4000" style="width:100%;resize:vertical" placeholder="It would help if…"></textarea>
        <div class="err" id="fbErr" style="margin:8px 0 0" hidden></div>
        <div style="display:flex;gap:10px;justify-content:flex-end;margin-top:14px"><button type="button" class="softbtn" data-close>Cancel</button><button type="submit" class="navybtn">Send</button></div>
      </form>`;
    document.body.appendChild(box);
    let kind = "Idea";
    box.querySelectorAll("[data-k]").forEach((b) => (b.onclick = () => { kind = b.dataset.k; box.querySelectorAll("[data-k]").forEach((x) => x.classList.toggle("on", x === b)); }));
    box.querySelectorAll("[data-close]").forEach((b) => (b.onclick = () => box.remove()));
    $("fbMsg").focus();
    $("fbForm").onsubmit = async (e) => {
      e.preventDefault();
      const message = $("fbMsg").value.trim();
      if (!message) { $("fbErr").textContent = "Write a line or two first."; $("fbErr").hidden = false; return; }
      try {
        await D.sendFeedback({ email: state.me.email, name: state.me.name || null, kind, message, page: location.hash || "#/" });
        box.remove(); toast("Thanks! Your feedback was sent.");
      } catch (x) { $("fbErr").textContent = x.message; $("fbErr").hidden = false; }
    };
  }

  // "Your feedback was fixed" note, shown once after sign-in.
  async function showFixed() {
    const list = await D.myFixed(state.me.email).catch(() => []);
    if (!list.length) return;
    const box = document.createElement("div"); box.className = "modal";
    box.innerHTML = `<div class="shade" style="background:rgba(31,31,71,.35)"></div>
      <div class="card modalcard">
        <span class="blackpill" style="background:var(--lemon,#ffd400);color:#1f1f47">Fixed</span>
        <h2 style="font-size:22px;margin-top:10px">Your feedback was taken care of</h2>
        ${list.map((f) => `<div style="margin-top:14px;padding-top:12px;border-top:1px solid rgba(0,0,0,.08)">
          <p style="margin:0;font-size:13px;color:var(--mute)">You wrote:</p>
          <p style="margin:4px 0 8px;font-style:italic">"${esc(f.message.length > 220 ? f.message.slice(0, 220) + "…" : f.message)}"</p>
          ${f.note ? `<p style="margin:0"><b>What we did:</b> ${esc(f.note)}</p>` : `<p style="margin:0">This is done now. Thanks for telling us!</p>`}</div>`).join("")}
        <div style="display:flex;justify-content:flex-end;margin-top:18px"><button type="button" class="navybtn" id="fixedOk">Got it</button></div>
      </div>`;
    document.body.appendChild(box);
    $("fixedOk").onclick = async () => { box.remove(); for (const f of list) await D.feedbackSeen(f.id).catch(() => {}); };
  }

  // ---------- Sign in ----------
  function signInScreen() {
    document.body.className = "";
    app.innerHTML = `<div class="signin">
      <section class="left">${DECO}
        <div class="logo" style="position:relative">${LOGO}QR Maker</div>
        <div class="inner">
          <span class="blackpill">For Cru staff</span>
          <h1>Put it on a poster.<br>See who shows up.</h1>
          <p class="lead">Make QR codes that count every scan. Change where they go any time, even after they're printed.</p>
          <div class="signbox">
            <div id="gbtn" style="display:flex;justify-content:center;min-height:44px"></div>
            <button type="button" class="gfake" id="go"><svg width="22" height="22" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.9 6.1C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C1 16.6 0 20.2 0 24s1 7.4 2.6 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.2-13.5-10l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>Sign in with Google</button>
            <p id="signmsg">Use your <b style="color:#000">cru.org</b> Google account.</p>
          </div>
        </div>
      </section>
      <section class="right"><img src="img/hero.jpg" alt="A student scanning a QR code with a phone">
        <div class="bragchip"><b>+1</b><span>scan, just now</span></div></section>
    </div>`;
    const go = $("go");
    go.onclick = () => D.signIn();
    const clientId = (window.QR_CONFIG || {}).GOOGLE_CLIENT_ID;
    if (!D.live || !clientId) { $("gbtn").hidden = true; return; }
    // Google's pop-up sign-in (works past Mark's Mac content filter). The old full-page
    // way needs a Google secret in Supabase, which isn't set, so its button is hidden.
    go.hidden = true;
    const msg = $("signmsg");
    const init = () => {
      const host = $("gbtn");
      if (!host || !window.google) return;
      google.accounts.id.initialize({
        client_id: clientId,
        callback: async (r) => {
          msg.textContent = "Signing you in…";
          try { await D.signInWithToken(r.credential); start(); }
          catch (e) { msg.textContent = "Sign-in didn't finish: " + e.message; }
        },
      });
      google.accounts.id.renderButton(host, { theme: "outline", size: "large", text: "continue_with", shape: "rectangular", width: 320 });
    };
    if (window.google) return init();
    const sc = document.createElement("script");
    sc.src = "https://accounts.google.com/gsi/client"; sc.async = true; sc.onload = init;
    sc.onerror = () => { msg.textContent = "Couldn't load Google's sign-in. Check your internet and reload."; };
    document.head.appendChild(sc);
  }
  function notAllowedScreen() {
    document.body.className = "";
    app.innerHTML = `<div class="signin"><section class="left">${DECO}
      <div class="logo" style="position:relative">${LOGO}QR Maker</div>
      <div class="inner"><h1 style="font-size:44px">You're signed in as<br>${esc(state.me.email)}</h1>
      <p class="lead">QR Maker is open to cru.org accounts. If you need in with a different email, ask Mark Michal to add you.</p>
      <button class="go" id="sw">Use a different account</button></div></section>
      <section class="right"><img src="img/hero.jpg" alt=""></section></div>`;
    $("sw").onclick = async () => { await D.signOut(); start(); };
  }

  // ---------- Put a code in a group (card button and code page button) ----------
  function groupPopup(anchor, c, after) {
    document.querySelectorAll(".gpop").forEach((x) => x.remove());
    const groups = groupsOf(state.codes.filter((x) => x.owner_email === c.owner_email));
    const wrap = document.createElement("div"); wrap.className = "gpop";
    const r = anchor.getBoundingClientRect();
    const left = Math.max(8, Math.min(r.left, window.innerWidth - 268));
    wrap.innerHTML = `<div class="shade" data-close></div>
      <div class="menu" style="position:fixed;left:${left}px;top:${r.bottom + 6}px;width:260px">
        <div class="head">Put "${esc(c.name.length > 24 ? c.name.slice(0, 22) + "…" : c.name)}" in</div>
        ${groups.map((g) => `<button type="button" class="mi" data-g="${esc(g)}"><span>${esc(g)}</span>${g === c.group_name ? `<span class="n">✓</span>` : ""}</button>`).join("")}
        <button type="button" class="mi add" data-new><span>+ New group</span></button>
        <div data-newwrap style="padding:4px" hidden><input type="text" maxlength="60" placeholder="New group name, then Enter"></div>
        ${c.group_name ? `<hr><button type="button" class="mi" data-g=""><span style="color:var(--mute)">Take out of "${esc(c.group_name)}"</span></button>` : ""}
      </div>`;
    document.body.appendChild(wrap);
    const close = () => wrap.remove();
    wrap.querySelector("[data-close]").onclick = close;
    const put = async (g) => {
      close();
      try { await D.updateCode(c.id, { group_name: g || null }); await refresh(); toast(g ? `Added to ${g}` : "Taken out of the group"); after(); }
      catch (x) { toast(x.message); }
    };
    wrap.querySelectorAll("[data-g]").forEach((b) => (b.onclick = () => put(b.dataset.g)));
    const inp = wrap.querySelector("[data-newwrap] input");
    wrap.querySelector("[data-new]").onclick = (e) => { e.currentTarget.hidden = true; inp.parentNode.hidden = false; inp.focus(); };
    inp.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); const n = addExtraGroup(inp.value); if (n) put(n); } if (e.key === "Escape") close(); };
  }

  // ---------- My codes ----------
  // Show 2 rows of cards (the "Make another" card is first), then "Show all".
  const perPage = () => { const w = window.innerWidth, cols = w > 1200 ? 5 : w > 1000 ? 4 : w > 720 ? 3 : 2; return cols * 2 - 1; };
  function myCodes() {
    const who = state.owner || state.me.email;
    return state.codes.filter((c) => c.owner_email === who);
  }
  function groupsOf(list) {
    const g = new Set(list.map((c) => c.group_name).filter(Boolean));
    if (!state.owner) state.extraGroups.forEach((x) => g.add(x));
    return [...g].sort((a, b) => a.localeCompare(b));
  }
  function addExtraGroup(name) {
    name = name.trim().slice(0, 60); if (!name) return null;
    if (!state.extraGroups.includes(name)) { state.extraGroups.push(name); localStorage.setItem("qr-extra-groups", JSON.stringify(state.extraGroups)); }
    return name;
  }
  const setFilter = (f) => { state.filter = f; state.showAll = false; localStorage.setItem("qr-filter", f); };

  function listScreen() {
    document.body.className = "";
    const mine = myCodes(), groups = groupsOf(mine);
    if (state.filter !== "all" && state.filter !== "none" && !groups.includes(state.filter)) state.filter = "all";
    const q = state.q.trim().toLowerCase();
    const shown = mine.filter((c) =>
      (state.filter === "all" || (state.filter === "none" ? !c.group_name : c.group_name === state.filter)) &&
      (!q || (c.name + " " + c.destination + " " + c.slug + " " + (c.group_name || "")).toLowerCase().includes(q)));
    const visible = state.showAll ? shown : shown.slice(0, perPage());
    const star = mine.filter((c) => +c.week_scans > 0).sort((a, b) => b.week_scans - a.week_scans)[0];
    const sample = mine[0] ? shortUrl(mine[0]) : D.shortBase;
    const label = state.filter === "all" ? "All codes" : state.filter === "none" ? "Not in a group" : state.filter;
    const viewingName = state.owner ? (state.owner) : "";

    app.innerHTML = `
      <section class="hero">${DECO}
        ${topbar()}
        <div class="intro wrap">
          <div class="words">
            <span class="blackpill">For Cru staff</span>
            <h1 class="big">Put it on a poster.<br>See who shows up.</h1>
            <p class="lead">Make a QR code in seconds. Every scan gets counted, and you can change where it goes even after it's printed.</p>
          </div>
          <div class="photos" aria-hidden="true">
            <div class="ph"><img src="img/hero.jpg" alt=""></div>
            <div class="scanme">${qrSvg(sample, styleOf(mine[0]))}SCAN ME</div>
            ${star ? `<div class="bragchip"><b>+${star.week_scans}</b><span>${star.week_scans == 1 ? "scan" : "scans"} this week<br><small>on "${esc(star.name)}"</small></span></div>` : ""}
          </div>
        </div>
      </section>

      <div class="makewrap">
        <form class="makeform" id="make" novalidate>
          <label class="field" style="flex:1 1 220px">Name (only you see this)<input type="text" id="nm" placeholder="Fall retreat poster" maxlength="120"></label>
          <label class="field" style="flex:2 1 280px">Website it opens<input type="text" inputmode="url" autocomplete="off" id="ds" placeholder="thrivestudies.com"></label>
          <label class="field" style="flex:1 1 170px">Group
            <select id="grp"><option value="">No group</option>${groups.map((g) => `<option${g === state.filter ? " selected" : ""}>${esc(g)}</option>`).join("")}<option value="__new">+ New group…</option></select>
            <input type="text" id="grpNew" placeholder="New group name" maxlength="60" hidden>
          </label>
          <button class="go" type="submit">Make QR code <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
        </form>
        <div class="formmore"><button type="button" class="linkbtn" id="custom">Choose the link ending</button>
          <span id="slugrow" hidden><span class="muted">${esc(niceUrl(D.shortBase))}/</span> <input type="text" id="sl" placeholder="fall-retreat" maxlength="40"></span></div>
        <div class="err" id="err" hidden></div>
      </div>

      <main class="listmain">
        ${state.owner ? `<div class="viewing"><span>You're looking at <b>${esc(viewingName)}</b>'s codes (admin view).</span><a href="#/admin">Back to admin</a></div>` : ""}
        <div class="codeshead">
          <div class="l"><h2>${state.owner ? "Their codes" : "Your codes"}</h2>
            <div class="gpick"><button type="button" class="gbox" id="gBtn" aria-label="Pick a group"><span>${esc(label)}</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#41435d" stroke-width="2.6" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>
              <div id="gMenu" hidden><div class="shade" data-close></div><div class="menu">
                <button type="button" class="mi" data-f="all"><span>All codes</span><span class="n">${mine.length}</span></button>
                ${state.owner ? "" : `<button type="button" class="mi add" id="gNewBtn"><span>+ New group</span></button><div id="gNewWrap" style="padding:4px" hidden><input type="text" id="gNew" placeholder="New group name, then Enter" maxlength="60"></div>`}
                <hr><div class="head">Groups</div>
                ${groups.map((g) => `<button type="button" class="mi" data-f="${esc(g)}"><span>${esc(g)}</span><span class="n">${mine.filter((c) => c.group_name === g).length}</span></button>`).join("") || `<div class="mi" style="cursor:default;color:var(--faint)">None yet</div>`}
                <button type="button" class="mi" data-f="none"><span style="color:var(--mute)">Not in a group</span><span class="n">${mine.filter((c) => !c.group_name).length}</span></button>
              </div></div></div>
          </div>
          <input type="search" class="search" id="q" placeholder="Search" value="${esc(state.q)}" aria-label="Search codes">
        </div>
        <div class="grid3">
          ${state.owner ? "" : `<button type="button" class="newcard" id="newCard"><span><span class="plus"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></span><b>Make another code</b><span class="s">Fliers, slides, table tents, name tags</span></span></button>`}
          ${visible.map(codeCard).join("")}
          ${shown.length ? "" : `<div class="empty">${mine.length ? "Nothing here yet." : "No QR codes yet. Make your first one above."}</div>`}
        </div>
        ${shown.length > perPage() && !state.showAll ? `<div style="text-align:center;margin-top:28px"><button type="button" class="go" id="more" style="box-shadow:none;border-width:2px;background:#fff;font-size:16px">Show all ${shown.length}</button></div>` : ""}
      </main>`;

    wireTop();
    // Make form
    const grp = $("grp"), grpNew = $("grpNew");
    grp.onchange = () => { if (grp.value === "__new") { grp.hidden = true; grpNew.hidden = false; grpNew.value = ""; grpNew.focus(); } };
    const keepNew = () => {
      const n = addExtraGroup(grpNew.value);
      grp.hidden = false; grpNew.hidden = true;
      if (n) { if (![...grp.options].some((o) => o.value === n)) grp.add(new Option(n, n), grp.options.length - 1); grp.value = n; } else grp.value = "";
    };
    grpNew.onblur = keepNew;
    grpNew.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); grpNew.blur(); } if (e.key === "Escape") { grpNew.value = ""; grpNew.blur(); } };
    // Click once to show the link-ending box, again to hide it (and clear it).
    $("custom").onclick = () => {
      const row = $("slugrow"); row.hidden = !row.hidden;
      $("custom").setAttribute("aria-expanded", String(!row.hidden));
      if (row.hidden) $("sl").value = ""; else $("sl").focus();
    };
    $("make").onsubmit = makeCode;
    if ($("newCard")) $("newCard").onclick = () => { window.scrollTo({ top: $("make").offsetTop - 120, behavior: "smooth" }); $("nm").focus({ preventScroll: true }); };
    // Group menu
    const gMenu = $("gMenu");
    $("gBtn").onclick = () => (gMenu.hidden = !gMenu.hidden);
    gMenu.querySelector("[data-close]").onclick = () => (gMenu.hidden = true);
    gMenu.querySelectorAll("[data-f]").forEach((b) => (b.onclick = () => { setFilter(b.dataset.f); listScreen(); }));
    if ($("gNewBtn")) {
      $("gNewBtn").onclick = () => { $("gNewBtn").hidden = true; $("gNewWrap").hidden = false; $("gNew").focus(); };
      $("gNew").onkeydown = (e) => {
        if (e.key === "Enter") { e.preventDefault(); const n = addExtraGroup(e.target.value); if (n) setFilter(n); listScreen(); }
        if (e.key === "Escape") listScreen();
      };
    }
    // Search and more
    const qi = $("q");
    qi.oninput = () => { state.q = qi.value; const pos = qi.selectionStart; listScreen(); const n = $("q"); n.focus(); n.setSelectionRange(pos, pos); };
    if ($("more")) $("more").onclick = () => { state.showAll = true; listScreen(); };
    app.querySelectorAll("[data-group]").forEach((b) => (b.onclick = (e) => {
      e.preventDefault(); e.stopPropagation();
      groupPopup(b, state.codes.find((x) => x.id === b.dataset.group), listScreen);
    }));
  }

  function codeCard(c) {
    const fresh = Date.now() - Date.parse(c.created_at) < 864e5 && !+c.total_scans;
    const wk = +c.week_scans;
    const chip = c.archived ? "Turned off" : fresh ? "Just made" : wk > 0 ? "+" + wk + " this week" : +c.total_scans ? "Last scan " + ago(c.last_scan).toLowerCase() : "Waiting for first scan";
    return `<a class="qcard${c.archived ? " off" : ""}" href="#/code/${encodeURIComponent(c.id)}">
      <div class="qtop"><span class="tile">${qrSvg(shortUrl(c), styleOf(c))}</span>
        ${canEdit(c) ? `<button type="button" class="gpill${c.group_name ? "" : " add"}" data-group="${esc(c.id)}" title="Put in a group">${c.group_name ? esc(c.group_name) + " ▾" : "+ Group"}</button>` : c.group_name ? `<span class="gpill">${esc(c.group_name)}</span>` : ""}${c.archived ? `<span class="offpill">Off</span>` : ""}</div>
      <div class="qbody">
        <div class="qname">${shot(c.destination, "sm")}<div><h3>${esc(c.name)}</h3><div class="site">${esc(niceUrl(c.destination))}</div></div></div>
        <div class="qnums"><span class="n">${c.total_scans}<small>scans</small></span><span class="chip${(fresh || wk > 0) && !c.archived ? " loud" : ""}">${esc(chip)}</span></div>
      </div></a>`;
  }

  async function makeCode(e) {
    e.preventDefault();
    const err = $("err"); err.hidden = true;
    const fail = (m) => { err.textContent = m; err.hidden = false; };
    const name = $("nm").value.trim();
    if (!name) return fail("Give it a name first (only you see it).");
    const destination = cleanUrl($("ds").value);
    if (!destination) return fail("That website address doesn't look right. Try something like cru.org/highschool.");
    const group_name = $("grp").value && $("grp").value !== "__new" ? $("grp").value : null;
    const slug = $("sl").value.trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "");
    if (slug && slug.length < 3) return fail("The link ending needs at least 3 letters or numbers.");
    const btn = e.submitter; if (btn) btn.disabled = true;
    try {
      let made = null;
      for (let i = 0; i < 4 && !made; i++) {
        try { made = await D.createCode({ name, destination, slug: slug || D.newSlug(), owner_email: state.me.email, group_name }); }
        catch (x) {
          if (/duplicate|unique/i.test(x.message)) {
            if (slug) throw new Error(`"${slug}" is already taken. Try another ending.`);
            continue; // random ending clashed, try a new one
          }
          throw x;
        }
      }
      await refresh();
      location.hash = "#/code/" + made.id;
      toast("QR code made");
    } catch (x) { fail(x.message); if (btn) btn.disabled = false; }
  }

  // ---------- One code ----------
  const view = { range: 30, sel: null, city: null, scans: [], heatHover: null };
  async function detailScreen(id) {
    const c = state.codes.find((x) => x.id === id);
    if (!c) { location.hash = ""; return; }
    document.body.className = "soft";
    const editable = canEdit(c);
    const style = styleOf(c);
    Object.assign(view, { range: 30, sel: null, city: null, scans: [], heatHover: null });
    const groups = groupsOf(state.codes.filter((x) => x.owner_email === c.owner_email));
    const mine = c.owner_email === state.me.email;

    app.innerHTML = `
      <section class="hero short">${DECO}
        ${topbar()}
        <div class="pagehead wrap">
          <a class="back" href="#">${ARROW_L}${mine ? "Your codes" : "All codes"}</a>
          <div class="titlerow"><h1>${esc(c.name)}</h1>${editable ? `<button type="button" class="whitepill grpbtn" id="grpBtn">${c.group_name ? esc(c.group_name) + " ▾" : "+ Add to a group"}</button>` : c.group_name ? `<span class="whitepill">${esc(c.group_name)}</span>` : ""}${c.archived ? `<span class="whitepill" style="background:#000;color:#ffd000">Turned off</span>` : ""}</div>
          <p class="sub">Opens <a href="${esc(c.destination)}" target="_blank" rel="noopener">${esc(niceUrl(c.destination))}</a> · Made ${fmt(new Date(c.created_at), { month: "short", day: "numeric", year: "numeric" })}${mine ? "" : " by " + esc(c.owner_email)}</p>
        </div>
      </section>

      <main class="softmain"><div class="two">
        <div class="col">
          <div class="card qrcard">
            <div class="qrbig${style.bg === "transparent" ? " clear" : ""}" id="bigqr">${qrSvg(shortUrl(c), style)}</div>
            <div class="mono">${esc(niceUrl(shortUrl(c)))}</div>
            <button type="button" class="yellowbtn" id="png"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>Download PNG</button>
            <div class="three"><button type="button" class="softbtn" id="svg">SVG</button><button type="button" class="softbtn" id="copy">Copy link</button><a class="softbtn" href="${esc(shortUrl(c))}" target="_blank" rel="noopener">Test it</a></div>
            <p class="small" style="margin:0;text-align:center">PNG for printing and slides. SVG for designers (Canva, InDesign). Testing it counts as a scan.</p>
          </div>
          ${editable ? `<div class="card" id="stylecard"></div>` : ""}
          <div class="card">
            <h2 style="margin-bottom:14px">Where it goes</h2>
            ${!c.archived && c.link_ok === false ? `<p style="margin:0 0 12px;background:#fde8ec;color:#a62938;border-radius:12px;padding:10px 12px;font-size:13px;font-weight:600">This website didn't load when we checked ${ago(c.link_checked_at).toLowerCase()} (${esc(c.link_note || "no answer")}). Scans may land on an error page. Point it to a working website below; printed copies keep working.${c.link_alerted_at ? ` We emailed ${esc(c.owner_email)} about it once.` : ""}</p>` : ""}
            ${shot(c.destination, "lg")}
            ${editable ? `<form class="stack" id="edit">
              <label class="sfield">Name (only you see this)<input type="text" id="en" value="${esc(c.name)}" maxlength="120"></label>
              <label class="sfield">Website it opens<input type="text" inputmode="url" id="ed" value="${esc(c.destination)}"></label>
              <label class="sfield">Group<select id="eg"><option value="">No group</option>${groups.map((g) => `<option${g === c.group_name ? " selected" : ""}>${esc(g)}</option>`).join("")}<option value="__new">+ New group…</option></select>
                <input type="text" id="egNew" placeholder="New group name" maxlength="60" hidden></label>
              <div style="display:flex;align-items:center;gap:12px"><button type="submit" class="navybtn">Save changes</button><span class="ok" id="saved" hidden>Saved</span></div>
              <div class="err" id="err" style="margin:0" hidden></div>
              <p class="small" style="margin:0">Changing the website doesn't change the QR code, so printed copies keep working.</p>
            </form>
            <div style="border-top:1px solid #f0efe9;margin-top:16px;padding-top:12px">
              <button type="button" class="textbtn ${c.archived ? "" : "red"}" id="arch">${c.archived ? "Turn this code back on" : "Turn off this code"}</button>
              <p class="small" style="margin:6px 0 0">${c.archived ? "Right now, scans show a “not active” message." : "Scans would then show a “not active” message. You can turn it back on anytime."}</p>
            </div>` : `<p class="small">Only ${esc(c.owner_email)} can change this code.</p>`}
          </div>
        </div>
        <div class="col" id="scanscol"><div class="card"><p class="nodata">Loading scans…</p></div></div>
      </div></main>`;

    wireTop();
    const currentSvg = () => qrSvg(shortUrl(c), styleOf(c));
    $("png").onclick = async () => { try { download(fileName(c) + ".png", await pngBlob(currentSvg(), 1200)); } catch (x) { toast(x.message); } };
    $("svg").onclick = () => download(fileName(c) + ".svg", new Blob([currentSvg()], { type: "image/svg+xml" }));
    $("copy").onclick = async () => { try { await navigator.clipboard.writeText(shortUrl(c)); toast("Link copied"); } catch { toast(shortUrl(c)); } };

    if (editable) {
      $("grpBtn").onclick = () => groupPopup($("grpBtn"), c, () => detailScreen(id));
      styleCard(c);
      const eg = $("eg"), egNew = $("egNew");
      eg.onchange = () => { if (eg.value === "__new") { eg.hidden = true; egNew.hidden = false; egNew.focus(); } };
      egNew.onblur = () => {
        const n = addExtraGroup(egNew.value); eg.hidden = false; egNew.hidden = true;
        if (n) { if (![...eg.options].some((o) => o.value === n)) eg.add(new Option(n, n), eg.options.length - 1); eg.value = n; } else eg.value = c.group_name || "";
      };
      egNew.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); egNew.blur(); } };
      $("edit").onsubmit = async (e) => {
        e.preventDefault();
        const err = $("err"); err.hidden = true;
        const destination = cleanUrl($("ed").value);
        const name = $("en").value.trim();
        if (!name) { err.textContent = "The name can't be empty."; err.hidden = false; return; }
        if (!destination) { err.textContent = "That website address doesn't look right."; err.hidden = false; return; }
        try {
          await D.updateCode(c.id, { name, destination, group_name: eg.value && eg.value !== "__new" ? eg.value : null });
          await refresh(); await detailScreen(id); toast("Saved");
        } catch (x) { err.textContent = x.message; err.hidden = false; }
      };
      $("arch").onclick = async () => { await D.updateCode(c.id, { archived: !c.archived }); await refresh(); detailScreen(id); };
    }

    try { view.scans = await D.scans(c.id, 90); }
    catch (x) { $("scanscol").innerHTML = `<div class="card"><p class="nodata">Couldn't load scans: ${esc(x.message)}</p></div>`; return; }
    if (!$("scanscol")) return; // moved to another page while loading
    view.scans.forEach((s) => { s.t = new Date(s.scanned_at); });
    drawScans();
  }

  // Style panel ("Make it yours"). Saves on each pick.
  function styleCard(c) {
    const box = $("stylecard"), s = styleOf(c);
    const save = async (patch) => {
      c.style = { ...s, ...patch };
      $("bigqr").innerHTML = qrSvg(shortUrl(c), c.style);
      $("bigqr").classList.toggle("clear", c.style.bg === "transparent");
      styleCard(c);
      try { await D.updateCode(c.id, { style: c.style }); const k = state.codes.find((x) => x.id === c.id); if (k) k.style = c.style; }
      catch (x) { toast("Couldn't save the look: " + x.message); }
    };
    const sample = shortUrl(c);
    // Official Cru colors (cru-branding). Dark ones for dots, light ones for backgrounds.
    const colors = [["#000000", "Black"], ["#1f1f47", "Navy"], ["#007990", "Turquoise"], ["#476053", "Moss"], ["#535a33", "Olive Drab"], ["#585652", "Graphite"], ["#991313", "Ruby"], ["#c22c49", "Cerise"], ["#d34400", "Vermilion"]];
    const bgs = [["#ffffff", "White"], ["#ffe378", "Lemon"], ["#ffd000", "Yellow"], ["#dedede", "Gray"], ["#99dfff", "Sky"], ["#98e8b5", "Mint"], ["#ffb4c8", "Rose"], ["transparent", "See-through (for putting on top of a design)"]];
    // Phones read QR codes best with dark dots on a light background.
    const lum = (hex) => { const n = parseInt(hex.slice(1), 16), f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
      return 0.2126 * f(n >> 16) + 0.7152 * f((n >> 8) & 255) + 0.0722 * f(n & 255); };
    const bgHex = s.bg === "transparent" ? "#ffffff" : s.bg;
    const contrast = (Math.max(lum(s.color), lum(bgHex)) + 0.05) / (Math.min(lum(s.color), lum(bgHex)) + 0.05);
    const tooLight = lum(s.color) > lum(bgHex) || contrast < 4;
    const customColor = !colors.some(([v]) => v === s.color), customBg = !bgs.some(([v]) => v === s.bg);
    const picker = (kind, value, on, label) => `<label class="sw pick${on ? " on" : ""}" title="${label}" style="${on ? "background:" + value : ""}"><input type="color" data-pick="${kind}" value="${/^#[0-9a-f]{6}$/i.test(value) ? value : "#1f1f47"}" aria-label="${label}"><span aria-hidden="true">${on ? "" : "+"}</span></label>`;
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:baseline"><h2>Make it yours</h2><button type="button" class="textbtn" data-reset>Reset</button></div>
      <div class="slabel">Dots</div>
      <div class="opts" style="grid-template-columns:repeat(4,minmax(0,1fr))">${[["square", "Squares"], ["rounded", "Rounded"], ["dots", "Dots"], ["tiles", "Tiles"]].map(([v, l]) =>
        `<button type="button" class="opt${s.shape === v ? " on" : ""}" data-shape="${v}">${qrSvg(sample, { ...s, shape: v, logo: "none" })}${l}</button>`).join("")}</div>
      <div class="slabel">Dot color</div>
      <div class="swatches">${colors.map(([v, l]) => `<button type="button" class="sw${s.color === v ? " on" : ""}" style="background:${v}" data-color="${v}" title="${l}" aria-label="${l}"></button>`).join("")}${picker("color", s.color, customColor, "Pick any dot color")}
        <span class="small" style="margin-left:4px">${colors.find(([v]) => v === s.color)?.[1] || "Your color"}</span></div>
      <div class="slabel">Background</div>
      <div class="swatches">${bgs.map(([v, l]) => `<button type="button" class="sw bg${v === "transparent" ? " clear" : ""}${s.bg === v ? " on" : ""}" style="${v === "transparent" ? "" : "background:" + v}" data-bg="${v}" title="${l}" aria-label="${l}"></button>`).join("")}${picker("bg", s.bg, customBg, "Pick any background color")}
        <span class="small" style="margin-left:4px">${s.bg === "transparent" ? "See-through" : bgs.find(([v]) => v === s.bg)?.[1] || "Your color"}</span></div>
      ${tooLight ? `<p style="margin:10px 0 0;background:#fdeee4;color:#9a4a12;border-radius:10px;padding:8px 10px;font-size:13px;font-weight:600">Phones may not read this. Dots need to be much darker than the background.</p>` : ""}
      <div class="slabel">In the middle</div>
      <div class="opts" style="grid-template-columns:repeat(2,minmax(0,1fr))">${[["none", "Nothing"], ["cru", "Cru logo, color"], ["cru-black", "Cru logo, black"], ["cru-white", "Cru logo, white"], ["yours", s.img ? "Your logo" : "Upload yours"]].map(([v, l]) =>
        `<button type="button" class="opt row${s.logo === v ? " on" : ""}" data-logo="${v}"${v === "yours" ? ' style="grid-column:1/-1"' : ""}>${l}</button>`).join("")}</div>
      ${s.logo === "cru-white" && s.bg !== "transparent" && lum(bgHex) > 0.5 ? `<p style="margin:10px 0 0;background:#fdeee4;color:#9a4a12;border-radius:10px;padding:8px 10px;font-size:13px;font-weight:600">The white logo won&rsquo;t show on a light background. Pick a darker background with the rainbow swatch, and use black dots.</p>` : ""}
      <input type="file" accept="image/*" id="logoFile" hidden>
      <p style="margin:14px 0 0;font-size:13px;color:#41435d">Downloads use this look${s.bg === "transparent" ? ". See-through works for PNG and SVG; put it on a light background so phones can read it" : ""}. Test-scan it with your phone before you print.</p>`;
    box.querySelector("[data-reset]").onclick = () => save({ ...STYLE0, img: s.img });
    box.querySelectorAll("[data-shape]").forEach((b) => (b.onclick = () => save({ shape: b.dataset.shape })));
    box.querySelectorAll("[data-color]").forEach((b) => (b.onclick = () => save({ color: b.dataset.color })));
    box.querySelectorAll("[data-bg]").forEach((b) => (b.onclick = () => save({ bg: b.dataset.bg })));
    // Any color: the preview follows as you drag, and it saves when you let go.
    box.querySelectorAll("[data-pick]").forEach((inp) => {
      const key = inp.dataset.pick;
      inp.oninput = () => { $("bigqr").innerHTML = qrSvg(shortUrl(c), { ...s, [key]: inp.value }); inp.parentNode.style.background = inp.value; };
      inp.onchange = () => save({ [key]: inp.value });
    });
    const file = $("logoFile");
    box.querySelectorAll("[data-logo]").forEach((b) => (b.onclick = () => {
      if (b.dataset.logo === "yours" && (!s.img || s.logo === "yours")) return file.click();
      save({ logo: b.dataset.logo });
    }));
    // Uploaded logos are shrunk to a small square picture and kept with the code.
    file.onchange = () => {
      const f = file.files[0]; if (!f) return;
      const img = new Image(), url = URL.createObjectURL(f);
      img.onload = () => {
        const px = 200, cv = document.createElement("canvas"); cv.width = cv.height = px;
        const r = Math.min(px / img.width, px / img.height), w = img.width * r, h = img.height * r;
        cv.getContext("2d").drawImage(img, (px - w) / 2, (px - h) / 2, w, h); URL.revokeObjectURL(url);
        save({ logo: "yours", img: cv.toDataURL("image/png") });
      };
      img.onerror = () => toast("That file isn't a picture we can use.");
      img.src = url;
    };
  }

  // Scans: chart, cities, times, phones. All worked out here from the list of scans.
  const BLOCKS = ["Morning", "Afternoon", "Evening", "Late"], BLOCK_WORDS = ["mornings", "afternoons", "evenings", "late nights"];
  const blockOf = (t) => { const h = t.getHours(); return h >= 5 && h < 12 ? 0 : h >= 12 && h < 17 ? 1 : h >= 17 && h < 21 ? 2 : 3; };
  const RAMP = ["#f2f5fa", "#cce3fd", "#84b9f3", "#338ced", "#1b64be", "#0e3d7e"];
  const DEV_COLORS = { iPhone: "#257de0", Android: "#f47230", Computer: "#00b894", Other: "#9a9cab" };
  const timeOf = (t) => t.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

  function drawScans() {
    const col = $("scanscol"); if (!col) return;
    const n = view.range, today = new Date(); today.setHours(0, 0, 0, 0);
    const days = []; for (let i = n - 1; i >= 0; i--) { const d = new Date(today); d.setDate(d.getDate() - i); days.push(d); }
    const idx = {}; days.forEach((d, i) => (idx[dayKey(d)] = i));
    const inRange = view.scans.filter((s) => idx[dayKey(s.t)] != null);
    const scans = inRange.filter((s) => !view.city || (s.city || "Unknown") === view.city);
    const counts = new Array(n).fill(0); scans.forEach((s) => counts[idx[dayKey(s.t)]]++);
    const top = Math.max(4, Math.ceil(Math.max(...counts) / 2) * 2);
    const people = new Set(), back = new Set(); let unknown = 0;
    scans.forEach((s) => { if (s.visitor) { people.add(s.visitor); if (s.came_back) back.add(s.visitor); } else unknown++; });
    const week = counts.slice(-7).reduce((a, b) => a + b, 0);
    let bi = 0; counts.forEach((v, i) => { if (v > counts[bi]) bi = i; });
    const labels = []; for (let k = 0; k < 5; k++) { const i = Math.round((k * (n - 1)) / 4); labels.push(i === n - 1 ? "Today" : fmt(days[i], { month: "short", day: "numeric" })); }
    const gap = n > 40 ? 2 : n > 10 ? 4 : 10;
    // Cities
    const cc = {}; inRange.forEach((s) => { const k = s.city || "Unknown"; cc[k] = (cc[k] || 0) + 1; });
    const cities = Object.entries(cc).sort((a, b) => (a[0] === "Unknown") - (b[0] === "Unknown") || b[1] - a[1]).slice(0, 6);
    const cmax = cities.length ? Math.max(...cities.map((x) => x[1])) : 1;
    // When
    const grid = [0, 1, 2, 3, 4, 5, 6].map(() => [0, 0, 0, 0]);
    scans.forEach((s) => { grid[(s.t.getDay() + 6) % 7][blockOf(s.t)]++; });
    const gmax = Math.max(1, ...grid.flat());
    let best = [0, 0]; grid.forEach((r, a) => r.forEach((v, b) => { if (v > grid[best[0]][best[1]]) best = [a, b]; }));
    const longDay = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
    const hh = view.heatHover;
    const heatCaption = !scans.length ? "Nothing yet." : hh ? `${longDay[hh[0]]} ${BLOCK_WORDS[hh[1]]}: ${plural(grid[hh[0]][hh[1]], "scan")}` : `Most scans come on ${longDay[best[0]]} ${BLOCK_WORDS[best[1]]}.`;
    // Phones
    const dev = {}; scans.forEach((s) => (dev[s.device] = (dev[s.device] || 0) + 1));
    const devs = ["iPhone", "Android", "Computer", "Other"].filter((k) => dev[k]);
    const dTotal = Math.max(1, scans.length);
    // The day the person tapped
    const dayList = view.sel != null ? scans.filter((s) => idx[dayKey(s.t)] === view.sel).sort((a, b) => a.t - b.t) : [];

    col.innerHTML = `
      <div class="card" style="padding:24px 26px">
        <div class="scanshead">
          <div style="display:flex;align-items:center"><h2>Scans</h2>${view.city ? `<button type="button" class="onlycity" id="clearCity">Only ${esc(view.city)} <span aria-hidden="true">×</span></button>` : ""}</div>
          <div class="segs">${[[7, "7 days"], [30, "30 days"], [90, "90 days"]].map(([v, l]) => `<button type="button" class="seg${v === n ? " on" : ""}" data-range="${v}">${l}</button>`).join("")}</div>
        </div>
        <div class="kpis">
          <div class="kpi"><b>${scans.length}</b><span>scans</span></div>
          <div class="kpi"><b>${people.size + unknown}</b><span>people</span></div>
          <div class="kpi"><b>${back.size}</b><span>came back</span></div>
          <div class="kpi"><b>${week}</b><span>this week</span></div>
        </div>
        <div class="chart">
          <div class="grid"><div style="top:0"></div><div style="top:100px"></div><span style="top:-8px">${top}</span><span style="top:92px">${top / 2}</span></div>
          <div class="bars" id="bars" style="gap:${gap}px">
            ${counts.map((v, i) => `<button type="button" class="bar${v ? "" : " zero"}${i === view.sel ? " sel" : ""}" data-i="${i}" aria-label="${fmt(days[i], { weekday: "long", month: "long", day: "numeric" })}, ${plural(v, "scan")}"><i style="height:${v ? Math.max(3, (v / top) * 100) : 1.5}%"></i></button>`).join("")}
            <div class="tip" id="tip" hidden><small></small><b></b></div>
          </div>
          <div class="xlabels">${labels.map((l) => `<span>${l}</span>`).join("")}</div>
        </div>
        <div class="daybox">${view.sel != null ? `
          <div class="hd"><span>${fmt(days[view.sel], { weekday: "long", month: "long", day: "numeric" })} · ${plural(dayList.length, "scan")}</span><button type="button" class="textbtn" id="closeDay">Close</button></div>
          ${dayList.length ? dayList.map((s) => `<div class="dayrow"><span style="font-weight:600">${timeOf(s.t)}</span><span>${esc(s.city || "Unknown place")}</span><span class="dv" style="color:var(--mute)">${esc(s.device)}</span><span class="${s.came_back ? "tagback" : "tagnew"}">${s.came_back ? "Came back" : "New"}</span></div>`).join("") : `<p class="nodata" style="margin:0">No scans this day.</p>`}`
          : `<div class="taphint"><span class="ic"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M9 11V5a2 2 0 1 1 4 0v6M13 11V9a2 2 0 1 1 4 0v4a7 7 0 0 1-7 7h-.5A6.5 6.5 0 0 1 3 13.5V12a2 2 0 1 1 4 0"/></svg></span>
            <span>${scans.length ? `Tap any bar to see that day's scans. Busiest day: <b>${fmt(days[bi], { weekday: "short", month: "short", day: "numeric" })} (${counts[bi]})</b>.` : "No scans in this stretch yet. Once people scan, tap a bar to see each one."}</span></div>`}
        </div>
      </div>

      <div class="pair">
        <div class="card">
          <h2>Where people scanned</h2>
          <p class="hint">Tap a city to see only its scans.</p>
          ${cities.length ? cities.map(([name, v]) => `<button type="button" class="cityrow${view.city === name ? " on" : ""}" data-city="${esc(name)}"><span class="nm">${esc(name)}</span><span class="track"><i style="width:${Math.round((v / cmax) * 100)}%"></i></span><span class="ct">${v}</span></button>`).join("") : `<p class="nodata">No scans yet.</p>`}
          <p class="small" style="margin:12px 0 0">Cities are close, not exact. They come from the phone's internet connection, so school wifi can show a nearby city. Older scans have no city.</p>
        </div>
        <div class="card">
          <h2>When people scan</h2>
          <p class="hint" id="heatCap">${esc(heatCaption)}</p>
          <div class="heat"><span></span>${BLOCKS.map((b) => `<span class="h">${b}</span>`).join("")}
            ${grid.map((r, a) => `<span class="d">${longDay[a].slice(0, 3)}</span>${r.map((v, b) => { const step = v ? Math.min(5, 1 + Math.floor((v / gmax) * 4.999)) : 0;
              return `<button type="button" class="cell" data-h="${a},${b}" style="background:${RAMP[step]};color:${step >= 3 ? "#fff" : "#1f1f47"}" aria-label="${longDay[a]} ${BLOCK_WORDS[b]}, ${plural(v, "scan")}">${v || ""}</button>`; }).join("")}`).join("")}
          </div>
          <div class="legend">Fewer ${RAMP.map((c) => `<i style="background:${c}"></i>`).join("")} More</div>
        </div>
      </div>

      <div class="card" style="padding:22px 26px">
        <div style="display:flex;justify-content:space-between;align-items:baseline;gap:12px;flex-wrap:wrap">
          <h2>What they scanned with</h2>
          <div class="devkey">${devs.map((k) => `<span><i style="background:${DEV_COLORS[k]}"></i>${k} <b style="color:var(--ink)">${dev[k]}</b> <span style="color:var(--faint)">(${Math.round((dev[k] / dTotal) * 100)}%)</span></span>`).join("") || `<span class="muted">No scans yet.</span>`}</div>
        </div>
        <div class="devbar">${devs.map((k) => `<span style="width:${(dev[k] / dTotal) * 100}%;background:${DEV_COLORS[k]}"></span>`).join("")}</div>
      </div>`;

    col.querySelectorAll("[data-range]").forEach((b) => (b.onclick = () => { view.range = +b.dataset.range; view.sel = null; drawScans(); }));
    if ($("clearCity")) $("clearCity").onclick = () => { view.city = null; view.sel = null; drawScans(); };
    if ($("closeDay")) $("closeDay").onclick = () => { view.sel = null; drawScans(); };
    col.querySelectorAll("[data-city]").forEach((b) => (b.onclick = () => { view.city = view.city === b.dataset.city ? null : b.dataset.city; view.sel = null; drawScans(); }));
    col.querySelectorAll("[data-h]").forEach((b) => (b.onmouseenter = b.onclick = () => {
      const [a, k] = b.dataset.h.split(",").map(Number); view.heatHover = [a, k];
      $("heatCap").textContent = `${longDay[a]} ${BLOCK_WORDS[k]}: ${plural(grid[a][k], "scan")}`;
    }));
    // Bars: hover shows a tip; tap opens that day's list.
    const bars = $("bars"), tip = $("tip");
    const showTip = (i) => {
      bars.querySelectorAll(".bar").forEach((x) => x.classList.toggle("hov", +x.dataset.i === i));
      if (i == null) { tip.hidden = true; return; }
      tip.hidden = false;
      tip.style.left = Math.min(94, Math.max(6, ((i + 0.5) / n) * 100)) + "%";
      tip.style.bottom = `calc(${(counts[i] / top) * 100}% + 10px)`;
      tip.querySelector("small").textContent = fmt(days[i], { weekday: "short", month: "short", day: "numeric" });
      tip.querySelector("b").textContent = plural(counts[i], "scan");
    };
    bars.querySelectorAll(".bar").forEach((b) => {
      b.onmouseenter = b.onfocus = () => showTip(+b.dataset.i);
      b.onclick = () => { const i = +b.dataset.i; view.sel = view.sel === i ? null : i; drawScans(); };
    });
    bars.onmouseleave = () => showTip(view.sel);
    if (view.sel != null) showTip(view.sel);
  }

  // ---------- Admin ----------
  async function adminScreen() {
    if (!state.access.admin) { location.hash = ""; return; }
    document.body.className = "soft";
    app.innerHTML = `<section class="hero short">${DECO}${topbar('<span class="tag-admin">Admin</span>')}
      <div class="pagehead wrap"><a class="back" href="#">${ARROW_L}My codes</a>
        <div class="titlerow"><h1 style="font-size:44px">Everyone using QR Maker</h1></div>
        <p class="sub">Only admins see this page. Look anyone up, see their codes, and let in people who aren't Cru staff.</p></div></section>
      <main class="softmain" id="adminMain"><div class="card"><p class="nodata">Loading…</p></div></main>`;
    wireTop();
    let people, allowed, admins, feedback = [];
    try {
      [people, allowed, admins] = await Promise.all([D.listPeople(), D.listAllowed(), D.listAdmins()]);
      feedback = await D.listFeedback().catch(() => []);
    }
    catch (x) { $("adminMain").innerHTML = `<div class="card"><p class="nodata">Couldn't load: ${esc(x.message)}. The database may need the 2026-12-15 update (see README).</p></div>`; return; }
    if (!$("adminMain")) return;
    const A = { people, allowed, admins, feedback, fbTab: "new", q: "", open: null, msg: "" };
    drawAdmin(A);
  }
  function drawAdmin(A) {
    const main = $("adminMain"); if (!main) return;
    const byEmail = {};
    const addP = (email, extra) => { email = email.toLowerCase(); byEmail[email] = { email, name: "", first_seen: null, last_seen: null, ...byEmail[email], ...extra }; };
    A.people.forEach((p) => addP(p.email, p));
    A.allowed.forEach((a) => addP(a.email, { guest: true, added_by: a.added_by }));
    state.codes.forEach((c) => { if (!byEmail[c.owner_email.toLowerCase()]) addP(c.owner_email, {}); });
    const everyone = Object.values(byEmail).map((p) => {
      const codes = state.codes.filter((c) => c.owner_email.toLowerCase() === p.email);
      return { ...p, guest: !p.email.endsWith("@cru.org"), codes, scans: codes.reduce((a, c) => a + +c.total_scans, 0) };
    }).sort((a, b) => (b.last_seen || "").localeCompare(a.last_seen || ""));
    const q = A.q.trim().toLowerCase();
    const shown = everyone.filter((p) => !q || (p.name + " " + p.email).toLowerCase().includes(q));
    const tint = ["#fff3c3", "#e8f1fc", "#e6f4e8", "#fde8ec", "#efe9fb", "#fdeee4"];
    const nameOf = (p) => p.name || p.email.split("@")[0].replace(/[._]/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());
    const month = state.codes.reduce((a, c) => a + +(c.month_scans || 0), 0);
    // Things that need a look
    const alerts = [];
    state.codes.filter((c) => !c.archived && c.link_ok === false).forEach((c) => alerts.push({ kind: "Broken link", bg: "#fde8ec", fg: "#a62938",
      text: `"${c.name}" (${c.owner_email}) goes to ${niceUrl(c.destination)}, which didn't load (${c.link_note || "no answer"}). ${c.link_alerted_at ? `Owner emailed ${ago(c.link_alerted_at).toLowerCase()}; fixing it is up to them.` : "Owner not emailed yet (email isn't set up, or it's waiting to send)."}`, action: "Open code", act: () => (location.hash = "#/code/" + encodeURIComponent(c.id)) }));
    state.codes.filter((c) => c.archived && +c.missed_week > 0).forEach((c) => alerts.push({ kind: "Scans on an off code", bg: "#fdeee4", fg: "#9a4a12",
      text: `"${c.name}" (${c.owner_email}) is turned off but got ${plural(c.missed_week, "scan")} this week. People are still scanning it.`, action: "Turn back on", act: async () => { await D.updateCode(c.id, { archived: false }); await refresh(); drawAdmin(A); toast("Turned back on"); } }));
    everyone.filter((p) => !p.codes.length && p.first_seen && Date.now() - Date.parse(p.first_seen) > 3 * 864e5).forEach((p) => alerts.push({ kind: "No codes yet", bg: "#f2f3f6", fg: "#41435d",
      text: `${nameOf(p)} signed in ${ago(p.first_seen).toLowerCase()} but hasn't made a code. Might need a hand.`, action: "See person", act: () => { A.open = p.email; A.q = ""; drawAdmin(A); } }));

    main.innerHTML = `<div style="display:flex;flex-direction:column;gap:24px">
      <div class="stats4">
        <div class="card stat"><b>${everyone.length}</b><span>people using it</span></div>
        <div class="card stat"><b>${state.codes.length}</b><span>codes made</span></div>
        <div class="card stat"><b>${month}</b><span>scans in the last 30 days</span></div>
        <div class="card stat"><b>${A.allowed.length}</b><span>people let in who aren't staff</span></div>
      </div>
      <div class="card" style="padding:20px 22px">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:4px"><h2 style="font-size:20px">Needs a look</h2>
          <span style="display:flex;align-items:center;gap:10px"><span class="small">${(() => { const t = state.codes.map((c) => c.link_checked_at).filter(Boolean).sort().pop(); return t ? "Links checked " + ago(t).toLowerCase() : "Links checked every morning"; })()}</span><button type="button" class="softbtn" id="checkLinks">Check links now</button></span></div>
        ${alerts.map((a, i) => `<div class="alert"><span class="bdg" style="background:${a.bg};color:${a.fg}">${a.kind}</span><span class="t">${esc(a.text)}</span><button type="button" class="softbtn" data-alert="${i}">${a.action}</button></div>`).join("") || `<p class="nodata">All clear.</p>`}
      </div>
      <div class="card" style="padding:20px 22px">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:4px"><h2 style="font-size:20px">Feedback</h2>
          <div class="segs">${[["new", "New"], ["done", "Done"]].map(([v, l]) => `<button type="button" class="seg${A.fbTab === v ? " on" : ""}" data-fbtab="${v}">${l} (${A.feedback.filter((f) => f.status === v).length})</button>`).join("")}</div></div>
        ${A.feedback.filter((f) => f.status === A.fbTab).map((f) => `<div class="alert" style="align-items:flex-start">
          <span class="bdg" style="background:${f.kind === "Problem" ? "#fde8ec" : f.kind === "Idea" ? "#e8f1fc" : "#f2f3f6"};color:${f.kind === "Problem" ? "#a62938" : f.kind === "Idea" ? "#1757ac" : "#41435d"}">${f.kind === "Problem" ? "Something's wrong" : f.kind}</span>
          <span class="t"><span style="display:block;white-space:pre-wrap">${esc(f.message)}</span><span class="small">${esc(f.name || f.email)} · ${ago(f.created_at)} · #${f.id}${f.note ? ` · <b>Done:</b> ${esc(f.note)}` : ""}</span></span>
          <button type="button" class="softbtn" data-fb="${f.id}">${f.status === "new" ? "Mark done" : "Reopen"}</button></div>`).join("") || `<p class="nodata">${A.fbTab === "new" ? "Nothing new. Ask Claude to work on any of these." : "Nothing done yet."}</p>`}
      </div>
      <div class="side">
        <div class="card" style="padding:20px 8px 8px">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:0 14px 12px;flex-wrap:wrap"><h2 style="font-size:20px">People</h2><input class="inp" type="search" id="pq" placeholder="Search name or email" value="${esc(A.q)}" style="width:240px"></div>
          <div class="prow headrow"><span class="th">Person</span><span class="th">Type</span><span class="th">Codes</span><span class="th">Scans</span><span class="th">Last here</span></div>
          ${shown.map((p, i) => `<div>
            <button type="button" class="prow${A.open === p.email ? " open" : ""}" data-p="${esc(p.email)}">
              <span class="person"><span class="av" style="background:${tint[i % tint.length]}">${esc(initials(p.name, p.email))}</span><span style="min-width:0"><b>${esc(nameOf(p))}</b><small>${esc(p.email)}</small></span></span>
              <span><span class="bdg" style="background:${p.guest ? "#efe9fb" : "#fff3c3"};color:${p.guest ? "#5b3fa8" : "#5c4a00"}">${p.guest ? "Let in" : "Cru staff"}</span></span>
              <span style="font-weight:600">${p.codes.length}</span><span style="font-weight:600">${p.scans}</span><span class="muted">${p.last_seen ? ago(p.last_seen) : "Not yet"}</span>
            </button>
            ${A.open === p.email ? `<div class="pdetail"><div class="top"><span>${esc(nameOf(p))}'s codes</span><span style="display:flex;gap:8px">${p.codes.length ? `<a class="softbtn" href="#/owner/${encodeURIComponent(p.email)}">See their page</a>` : ""}${p.guest && A.allowed.some((a) => a.email === p.email) ? `<button type="button" class="softbtn" style="color:var(--berry)" data-rm="${esc(p.email)}">Remove access</button>` : ""}</span></div>
              ${p.codes.map((c) => `<div class="pcode"><a href="#/code/${encodeURIComponent(c.id)}" style="color:inherit;text-decoration:none"><b>${esc(c.name)}</b> <span style="color:var(--faint)">→ ${esc(niceUrl(c.destination))}</span></a><span class="muted">${plural(c.total_scans, "scan")}</span></div>`).join("") || `<p class="nodata" style="margin:6px 0 0">No codes yet. They may need help getting started.</p>`}</div>` : ""}
          </div>`).join("") || `<p class="nodata" style="padding:14px;margin:0">No one matches that search.</p>`}
        </div>
        <div style="display:flex;flex-direction:column;gap:24px">
          <div class="card">
            <h2>Let someone in</h2>
            <p style="margin:6px 0 14px;font-size:13px;line-height:1.5;color:var(--mute)">Anyone with a cru.org Google account gets in on their own. Add other people here, like a volunteer's Gmail.</p>
            <form id="addForm" style="display:flex;gap:8px"><input class="inp" type="email" id="newEmail" placeholder="name@gmail.com" style="flex:1 1 auto"><button type="submit" class="addbtn">Add</button></form>
            ${A.msg ? `<p style="margin:8px 0 0;font-size:13px;font-weight:600;color:${A.msg.startsWith("!") ? "var(--berry)" : "var(--green)"}">${esc(A.msg.replace(/^!/, ""))}</p>` : ""}
            <div style="margin-top:14px">${A.allowed.map((g) => `<div class="guest"><span>${esc(g.email)}<small>Added by ${esc(g.added_by || "someone")}</small></span><button type="button" class="textbtn red" data-rm="${esc(g.email)}">Remove</button></div>`).join("")}</div>
          </div>
          <div class="card">
            <h2>Admins</h2>
            <p style="margin:6px 0 12px;font-size:13px;color:var(--mute)">They can see this page and change any code.</p>
            ${A.admins.map((a) => `<div style="display:flex;align-items:center;gap:10px;font-size:14px;padding:4px 0"><span class="avatar" style="width:28px;height:28px;font-size:11px;cursor:default">${esc(initials("", a.email))}</span>${esc(a.email)}${a.email === state.me.email ? ` <span style="color:var(--faint)">(you)</span>` : ""}</div>`).join("")}
            <form id="adminForm" style="display:flex;gap:8px;margin-top:12px" hidden><input class="inp" type="email" id="newAdmin" placeholder="name@cru.org" style="flex:1 1 auto"><button type="submit" class="addbtn">Add</button></form>
            <button type="button" class="softbtn" id="showAdminForm" style="margin-top:14px">+ Add an admin</button>
          </div>
        </div>
      </div>
      <div class="card" style="padding:20px 8px 8px">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:0 14px 10px"><h2 style="font-size:20px">Every code</h2><span class="small">Newest first</span></div>
        <div class="crow" style="border-top:0;padding-top:4px;padding-bottom:6px"><span class="th">Code</span><span class="th">Owner</span><span class="th">Scans</span><span class="th">Status</span><span></span></div>
        ${state.codes.map((c) => `<div class="crow"><span class="nm" style="min-width:0"><b>${esc(c.name)}</b><small>${esc(niceUrl(shortUrl(c)))} → ${esc(niceUrl(c.destination))}</small></span>
          <span style="color:#41435d;overflow:hidden;text-overflow:ellipsis">${esc(c.owner_email)}</span><span style="font-weight:600">${c.total_scans}</span>
          <span><span class="bdg" style="background:${c.archived ? "#f2f3f6" : "#e6f4e8"};color:${c.archived ? "#56586a" : "#006c10"}">${c.archived ? "Off" : "On"}</span></span>
          <span style="text-align:right"><a class="softbtn" href="#/code/${encodeURIComponent(c.id)}">Open</a></span></div>`).join("") || `<p class="nodata" style="padding:14px">No codes yet.</p>`}
      </div>
    </div>`;

    $("checkLinks").onclick = async () => {
      const b = $("checkLinks"); b.disabled = true; b.textContent = "Checking…";
      try { const bad = await D.checkLinks(); await refresh(); drawAdmin(A); toast(bad ? plural(bad, "broken link") + " found" : "All links load"); }
      catch (x) { b.disabled = false; b.textContent = "Check links now"; toast("Couldn't check: " + x.message); }
    };
    main.querySelectorAll("[data-fbtab]").forEach((b) => (b.onclick = () => { A.fbTab = b.dataset.fbtab; drawAdmin(A); }));
    main.querySelectorAll("[data-fb]").forEach((b) => (b.onclick = async () => {
      const f = A.feedback.find((x) => String(x.id) === b.dataset.fb);
      let fields;
      if (f.status === "new") {
        const note = prompt("What was done? " + (f.name || f.email) + " will see this the next time they open QR Maker. (Optional)", f.note || "");
        if (note === null) return;
        fields = { status: "done", done_at: new Date().toISOString(), note: note.trim() || null, seen_at: null };
      } else fields = { status: "new", done_at: null, seen_at: null };
      try { await D.updateFeedback(f.id, fields); Object.assign(f, fields); drawAdmin(A); } catch (x) { toast(x.message); }
    }));
    main.querySelectorAll("[data-alert]").forEach((b) => (b.onclick = () => alerts[+b.dataset.alert].act()));
    const pq = $("pq");
    pq.oninput = () => { A.q = pq.value; const pos = pq.selectionStart; drawAdmin(A); const x = $("pq"); x.focus(); x.setSelectionRange(pos, pos); };
    main.querySelectorAll("[data-p]").forEach((b) => (b.onclick = () => { A.open = A.open === b.dataset.p ? null : b.dataset.p; drawAdmin(A); }));
    main.querySelectorAll("[data-rm]").forEach((b) => (b.onclick = async () => {
      if (!confirm(`Remove access for ${b.dataset.rm}? Their codes keep working.`)) return;
      await D.removeAllowed(b.dataset.rm); A.allowed = await D.listAllowed(); A.open = null; drawAdmin(A);
    }));
    $("addForm").onsubmit = async (e) => {
      e.preventDefault();
      const em = $("newEmail").value.trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) A.msg = "!That doesn't look like an email address.";
      else if (em.endsWith("@cru.org")) A.msg = "No need: cru.org accounts get in on their own.";
      else {
        try { await D.addAllowed(em, state.me.email); A.allowed = await D.listAllowed(); A.msg = "Added. They can sign in with that Google account now."; }
        catch (x) { A.msg = "!" + x.message; }
      }
      drawAdmin(A);
    };
    $("showAdminForm").onclick = () => { $("adminForm").hidden = false; $("showAdminForm").hidden = true; $("newAdmin").focus(); };
    $("adminForm").onsubmit = async (e) => {
      e.preventDefault();
      const em = $("newAdmin").value.trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return toast("That doesn't look like an email address.");
      if (!confirm(`Make ${em} an admin? They'll see everyone's codes and can change any of them.`)) return;
      try { await D.addAdmin(em); A.admins = await D.listAdmins(); drawAdmin(A); toast("Admin added"); } catch (x) { toast(x.message); }
    };
  }

  // ---------- Start ----------
  async function refresh() { state.codes = await D.listCodes(); }
  function route() {
    if (!state.me || !state.access || !state.access.allowed) return;
    const h = location.hash;
    if (h.startsWith("#/code/")) detailScreen(decodeURIComponent(h.slice(7)));
    else if (h === "#/admin") adminScreen();
    else if (h.startsWith("#/owner/") && state.access.admin) { state.owner = decodeURIComponent(h.slice(8)).toLowerCase(); state.filter = "all"; state.showAll = false; listScreen(); }
    else { if (state.owner) { state.owner = null; state.filter = localStorage.getItem("qr-filter") || "all"; } listScreen(); }
    window.scrollTo(0, 0);
  }
  async function start() {
    try {
      $("pretend").hidden = D.live;
      state.me = await D.user();
      state.access = null;
      if (!state.me) return signInScreen();
      state.access = await D.access();
      if (!state.access.allowed) return notAllowedScreen();
      D.touchMe();
      await refresh();
      route();
      showFixed();
    } catch (x) {
      app.innerHTML = `<div class="card" style="max-width:480px;margin:80px auto;text-align:center"><h2>Something went wrong</h2><p class="muted">${esc(x.message)}</p><button class="navybtn" onclick="location.reload()">Try again</button></div>`;
    }
  }
  window.addEventListener("hashchange", route);
  start();
})();
