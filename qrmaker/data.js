// All reads and writes go through window.QRData. Two versions:
// the real one (Supabase) and a pretend one (this browser's storage) for testing.
(function () {
  const cfg = window.QR_CONFIG || {};
  const LIVE = !!(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY);

  function deviceFromAgent(ua) {
    ua = ua || navigator.userAgent;
    if (/iPhone|iPad|iPod/i.test(ua)) return "iPhone";
    if (/Android/i.test(ua)) return "Android";
    if (/Macintosh|Windows|Linux|CrOS/i.test(ua)) return "Computer";
    return "Other";
  }

  function newSlug() {
    const abc = "abcdefghjkmnpqrstuvwxyz23456789"; // no look-alike letters
    let s = "";
    const r = crypto.getRandomValues(new Uint8Array(5));
    for (const n of r) s += abc[n % abc.length];
    return s;
  }

  // ---------------- Real (Supabase) ----------------
  function live() {
    const sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
    const must = ({ data, error }) => { if (error) throw new Error(error.message); return data; };
    return {
      live: true,
      async user() {
        const { data } = await sb.auth.getSession();
        const u = data.session && data.session.user;
        return u ? { email: (u.email || "").toLowerCase(), name: (u.user_metadata && u.user_metadata.full_name) || u.email } : null;
      },
      // Backup way: a full-page trip to Google. Mark's Mac content filter can block it.
      signIn() {
        return sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + location.pathname } });
      },
      // Main way: Google's pop-up hands back a token, and we sign in with it in the background.
      async signInWithToken(token) {
        const { error } = await sb.auth.signInWithIdToken({ provider: "google", token });
        if (error) throw new Error(error.message);
      },
      signOut() { return sb.auth.signOut(); },
      async access() {
        const allowed = must(await sb.rpc("is_allowed"));
        const admin = allowed ? must(await sb.rpc("is_admin")) : false;
        return { allowed, admin };
      },
      // Notes that you were here, for the admin page. Never blocks the app if it fails.
      async touchMe() { try { await sb.rpc("touch_me"); } catch { /* fine */ } },
      async listCodes() {
        return must(await sb.from("code_stats").select("*").order("created_at", { ascending: false }));
      },
      async createCode({ name, destination, slug, owner_email, group_name }) {
        return must(await sb.from("codes").insert({ name, destination, slug, owner_email, group_name: group_name || null }).select().single());
      },
      async updateCode(id, fields) {
        return must(await sb.from("codes").update(fields).eq("id", id).select().single());
      },
      // Every scan of one code in the last `days` days, oldest first.
      async scans(id, days) {
        const since = new Date(Date.now() - days * 864e5).toISOString();
        return must(await sb.from("scans").select("scanned_at, device, city, visitor, came_back")
          .eq("code_id", id).gte("scanned_at", since).order("scanned_at").limit(20000));
      },
      async listPeople() { return must(await sb.from("people").select("*").order("last_seen", { ascending: false })); },
      async listAllowed() { return must(await sb.from("allowed_emails").select("*").order("added_at", { ascending: false })); },
      async addAllowed(email, by) { return must(await sb.from("allowed_emails").upsert({ email: email.toLowerCase(), added_by: by })); },
      async removeAllowed(email) { return must(await sb.from("allowed_emails").delete().eq("email", email)); },
      async listAdmins() { return must(await sb.from("admins").select("*")); },
      async addAdmin(email) { return must(await sb.from("admins").upsert({ email: email.toLowerCase() })); },
      async sendFeedback(f) { return must(await sb.from("feedback").insert(f)); },
      async checkLinks() { return must(await sb.rpc("check_links")); },
      async listFeedback() { return must(await sb.from("feedback").select("*").order("created_at", { ascending: false }).limit(500)); },
      async updateFeedback(id, fields) { return must(await sb.from("feedback").update(fields).eq("id", id)); },
      // My feedback that was fixed and I haven't seen the note for yet.
      async myFixed(email) { return must(await sb.from("feedback").select("id, kind, message, note, done_at").eq("email", email).eq("status", "done").is("seen_at", null).order("done_at")); },
      async feedbackSeen(id) { return must(await sb.rpc("feedback_seen", { p_id: id })); },
    };
  }

  // ---------------- Pretend (this browser only) ----------------
  function pretend() {
    const KEY = "qr-maker-pretend-v2";
    const load = () => {
      let d = JSON.parse(localStorage.getItem(KEY) || "null");
      if (!d) { d = seed(); localStorage.setItem(KEY, JSON.stringify(d)); }
      return d;
    };
    const save = (d) => localStorage.setItem(KEY, JSON.stringify(d));
    function seed() {
      const now = Date.now(), day = 864e5;
      const codes = [
        { id: "c1", slug: "thrive", name: "Launchbox - Thrive", destination: "https://thrivestudies.com", group_name: "Launchbox", style: { shape: "dots", eye: "rounded", color: "#1f1f47", bg: "#ffffff", logo: "cru" }, owner_email: "test@cru.org", archived: false, created_at: new Date(now - 89 * day).toISOString() },
        { id: "c2", slug: "fall-retreat", name: "Fall Retreat sign up", destination: "https://www.cru.org/us/en/communities/high-school.html", group_name: null, style: {}, owner_email: "test@cru.org", archived: false, created_at: new Date(now - 40 * day).toISOString() },
        { id: "c3", slug: "k7m2p", name: "Pizza night", destination: "https://forms.gle/example", group_name: null, style: {}, owner_email: "teammate@cru.org", archived: false, created_at: new Date(now - 12 * day).toISOString() },
        { id: "c4", slug: "club-fair", name: "Club fair table", destination: "https://linktr.ee/example", group_name: null, style: {}, owner_email: "volunteer@gmail.com", archived: true, created_at: new Date(now - 30 * day).toISOString() },
      ];
      // Made-up scans that look like real ones: clumps after events, busy afternoons, mostly iPhones.
      let s = 7; const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
      const pick = (w) => { let t = rnd() * w.reduce((a, x) => a + x[1], 0); for (const x of w) { t -= x[1]; if (t <= 0) return x[0]; } return w[0][0]; };
      const cities = [["Orlando, FL", 40], ["Oviedo, FL", 18], ["Winter Park, FL", 14], ["Sanford, FL", 10], ["Kissimmee, FL", 8], ["Atlanta, GA", 5], [null, 5]];
      const scans = [], seen = {};
      const add = (code, ago, n, people) => {
        for (let i = 0; i < n; i++) {
          const b = pick([[7, 22], [13, 20], [18, 46], [22, 12]]);
          const t = new Date(now - ago * day); t.setHours(b + Math.floor(rnd() * 4), Math.floor(rnd() * 60), 0, 0);
          if (t > now) t.setTime(now - rnd() * 36e5);
          const v = "v" + code + (rnd() < 0.3 ? Math.floor(rnd() * 5) : Math.floor(rnd() * people)) + "pretend";
          const k = code + v;
          scans.push({ code_id: code, scanned_at: t.toISOString(), device: pick([["iPhone", 64], ["Android", 29], ["Computer", 7]]), city: pick(cities), visitor: v, came_back: !!seen[k] });
          seen[k] = 1;
        }
      };
      const spikes = { 13: 7, 12: 4, 4: 4, 30: 5, 29: 3 };
      for (let a = 89; a >= 0; a--) { const r = rnd(); add("c1", a, (r < 0.5 ? 0 : r < 0.78 ? 1 : r < 0.93 ? 2 : 3) + (spikes[a] || 0), 60); }
      for (let a = 39; a >= 0; a--) add("c2", a, Math.round(Math.pow(rnd(), 3) * 6), 120);
      for (let a = 11; a >= 0; a--) add("c3", a, Math.round(rnd() * 4), 40);
      for (let a = 29; a >= 8; a--) add("c4", a, Math.round(rnd() * 2), 20);
      scans.sort((a, b) => a.scanned_at.localeCompare(b.scanned_at));
      const missed = [1, 2, 3, 5].map((a) => ({ code_id: "c4", scanned_at: new Date(now - a * day).toISOString() }));
      return {
        codes, scans, missed, signedIn: true,
        allowed: [{ email: "volunteer@gmail.com", added_by: "test@cru.org", added_at: new Date(now - 31 * day).toISOString() }],
        admins: [{ email: "test@cru.org" }],
        feedback: [
          { id: 2, email: "teammate@cru.org", name: "Jordan Lee", kind: "Idea", message: "Could I make a code that changes to a new website on a certain date? Our camp sign-up closes Friday.", page: "#/", status: "new", note: null, created_at: new Date(now - 2 * day).toISOString(), done_at: null },
          { id: 3, email: "test@cru.org", name: "Test User", kind: "Problem", message: "The download button on my code page didn't do anything on my phone.", page: "#/code/c1", status: "done", note: "Fixed! Downloads now work on phones too. Thanks for telling us.", created_at: new Date(now - 4 * day).toISOString(), done_at: new Date(now - day).toISOString(), seen_at: null },
          { id: 1, email: "volunteer@gmail.com", name: "Jamie Volunteer", kind: "Problem", message: "The PNG looked blurry when I put it on a big poster.", page: "#/code/c4", status: "done", note: "Downloads are now 1200 pixels. SVG is best for big posters.", created_at: new Date(now - 9 * day).toISOString(), done_at: new Date(now - 8 * day).toISOString() },
        ],
        people: [
          { email: "test@cru.org", name: "Test User", first_seen: new Date(now - 90 * day).toISOString(), last_seen: new Date().toISOString() },
          { email: "teammate@cru.org", name: "Jordan Lee", first_seen: new Date(now - 13 * day).toISOString(), last_seen: new Date(now - day).toISOString() },
          { email: "volunteer@gmail.com", name: "Jamie Volunteer", first_seen: new Date(now - 30 * day).toISOString(), last_seen: new Date(now - 5 * day).toISOString() },
          { email: "chris.nguyen@cru.org", name: "Chris Nguyen", first_seen: new Date(now - 32 * day).toISOString(), last_seen: new Date(now - 32 * day).toISOString() },
        ],
      };
    }
    const stats = (d, c) => {
      const mine = d.scans.filter((s) => s.code_id === c.id), now = Date.now();
      const since = (n) => mine.filter((s) => Date.parse(s.scanned_at) > now - n * 864e5).length;
      return { ...c, total_scans: mine.length, week_scans: since(7), month_scans: since(30), last_scan: mine.map((s) => s.scanned_at).sort().pop() || null,
        missed_week: d.missed.filter((m) => m.code_id === c.id && Date.parse(m.scanned_at) > now - 7 * 864e5).length };
    };
    return {
      live: false,
      async user() { return load().signedIn ? { email: "test@cru.org", name: "Test User" } : null; },
      async signIn() { const d = load(); d.signedIn = true; save(d); location.reload(); },
      async signOut() { const d = load(); d.signedIn = false; save(d); },
      async access() { return { allowed: true, admin: true }; },
      async touchMe() {},
      async listCodes() { const d = load(); return d.codes.map((c) => stats(d, c)).sort((a, b) => b.created_at.localeCompare(a.created_at)); },
      async createCode(f) {
        const d = load();
        if (d.codes.some((c) => c.slug === f.slug)) throw new Error('duplicate key value violates unique constraint "codes_slug_key"');
        const c = { id: "c" + Date.now(), archived: false, created_at: new Date().toISOString(), style: {}, ...f, group_name: f.group_name || null };
        d.codes.push(c); save(d); return c;
      },
      async updateCode(id, fields) { const d = load(); const c = d.codes.find((x) => x.id === id); Object.assign(c, fields); save(d); return c; },
      async scans(id, days) {
        const since = Date.now() - days * 864e5;
        return load().scans.filter((s) => s.code_id === id && Date.parse(s.scanned_at) >= since);
      },
      async listPeople() { return load().people; },
      async listAllowed() { return load().allowed; },
      async addAllowed(email, by) { const d = load(); d.allowed = d.allowed.filter((a) => a.email !== email.toLowerCase()); d.allowed.unshift({ email: email.toLowerCase(), added_by: by, added_at: new Date().toISOString() }); save(d); },
      async removeAllowed(email) { const d = load(); d.allowed = d.allowed.filter((a) => a.email !== email); save(d); },
      async listAdmins() { return load().admins; },
      async addAdmin(email) { const d = load(); if (!d.admins.some((a) => a.email === email)) d.admins.push({ email: email.toLowerCase() }); save(d); },
      async checkLinks() {
        const d = load(), now = new Date().toISOString();
        d.codes.forEach((c) => { if (c.archived) return; const bad = /example/.test(c.destination); Object.assign(c, { link_ok: !bad, link_note: bad ? "status 404" : "status 200", link_checked_at: now, link_alerted_at: bad ? (c.link_alerted_at || now) : null }); });
        save(d); return d.codes.filter((c) => !c.archived && c.link_ok === false).length;
      },
      async sendFeedback(f) { const d = load(); d.feedback = d.feedback || []; d.feedback.unshift({ id: Date.now(), status: "new", note: null, done_at: null, created_at: new Date().toISOString(), ...f }); save(d); },
      async listFeedback() { return load().feedback || []; },
      async updateFeedback(id, fields) { const d = load(); Object.assign(d.feedback.find((x) => x.id === id), fields); save(d); },
      async myFixed(email) { return (load().feedback || []).filter((f) => f.email === email && f.status === "done" && !f.seen_at); },
      async feedbackSeen(id) { const d = load(); const f = d.feedback.find((x) => x.id === id); if (f) f.seen_at = new Date().toISOString(); save(d); },
      // Used by the scan page in pretend mode.
      recordVisit(slug, device, city, visitor) {
        const d = load(); const c = d.codes.find((x) => x.slug === slug);
        if (!c) return null;
        if (c.archived) { d.missed.push({ code_id: c.id, scanned_at: new Date().toISOString() }); save(d); return null; }
        const back = !!visitor && d.scans.some((s) => s.code_id === c.id && s.visitor === visitor);
        d.scans.push({ code_id: c.id, scanned_at: new Date().toISOString(), device, city: city || null, visitor: visitor || null, came_back: back }); save(d); return c.destination;
      },
    };
  }

  window.QRData = LIVE ? live() : pretend();
  window.QRData.newSlug = newSlug;
  window.QRData.deviceFromAgent = deviceFromAgent;
  window.QRData.shortBase = LIVE ? cfg.SHORT_BASE : location.origin;
})();
