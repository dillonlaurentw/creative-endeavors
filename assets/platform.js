/* Creative Endeavors platform: industries, their programs and partners, and the shared header and footer.
   Every platform page loads /assets/ce.js and then this file at the top of <body> (so the header is there
   before anything is drawn), and draws its parts with CEP.live(), which runs at once and again if the
   database has something newer.

   Industries and their partners come from the database (/manage/ → Industries and Partners).
   Until the database has industries (before supabase/setup.sql section 7 has been run), the pages
   show the DEFAULTS below instead: the industries, each with its program opening soon and no partners yet. */
(function () {
  var EMAIL = "hello@creativeendeavors.xyz";
  var SECTIONS = [["/industries/", "Industries"], ["/fund/", "Fund"], ["/events/", "Events"], ["/partners/", "Partners"], ["/sign-in/", "Sign in"]];

  function ex(slug, name, line, status, field, partners) {
    return { slug: slug, name: name, line: line,
      program: { status: status, about: "Work directly with leading firms and professionals in " + field + "." },
      partners: partners.map(function (p) { return { name: null, kind: p[0], offers: p[1] }; }) };
  }
  var DEFAULTS = [
    ex("film-television", "Film & Television", "Founders building for how film and TV get made and watched.", "soon", "film and television", []),
    ex("music", "Music", "Founders building for how music gets made, released and heard.", "soon", "music", []),
    ex("fashion", "Fashion", "Founders building for how fashion gets designed, made and sold.", "soon", "fashion", []),
    ex("gaming", "Gaming", "Founders building for how games get made and played.", "soon", "gaming", []),
    ex("advertising-marketing", "Advertising & Marketing", "Founders building for how brands make, place and measure their work.", "soon", "advertising and marketing", []),
    ex("branding-design", "Branding & Design", "Founders building for how brands and products are designed: identity, UI/UX and product.", "soon", "branding, UI/UX and product design", [])
  ];

  var data = [];

  // Published industries and their published partners, from the database; null if there are none yet.
  function load() {
    if (!window.CE) return Promise.resolve(undefined);
    return Promise.all([
      CE.get("ce_industries?select=id,slug,name,line,program_status,program_about&published=is.true&order=sort,name"),
      CE.get("ce_partners?select=name,kind,offers,industry_id&published=is.true&industry_id=not.is.null&order=sort,name")
    ]).then(function (r) {
      if (!r[0].length) return null;
      return r[0].map(function (i) {
        return { slug: i.slug, name: i.name, line: i.line || "",
          program: { status: i.program_status, about: i.program_about || "" },
          partners: r[1].filter(function (p) { return p.industry_id === i.id; }) };
      });
    }).catch(function () { return undefined; });
  }

  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }

  function header() {
    var here = location.pathname;
    var top = el("header", "top");
    var name = el("p", "name"), home = el("a", "", "Creative Endeavors"); home.href = "/"; name.appendChild(home);
    var nav = el("div", "nav"), row = el("div", "nav-row");
    var mail = el("a", "nav-email", EMAIL); mail.href = "mailto:" + EMAIL;
    var dot = el("button", "dot"); dot.type = "button"; dot.setAttribute("aria-controls", "menu"); dot.setAttribute("aria-expanded", "false"); dot.setAttribute("aria-label", "Open menu"); dot.appendChild(el("span"));
    var menu = el("nav", "menu"); menu.id = "menu"; menu.setAttribute("aria-label", "Sections"); menu.hidden = true;
    SECTIONS.forEach(function (s) { var a = el("a", "", s[1]); a.href = s[0]; if (here.indexOf(s[0]) === 0) a.setAttribute("aria-current", "page"); menu.appendChild(a); });
    var m2 = el("a", "menu-email", EMAIL); m2.href = "mailto:" + EMAIL; menu.appendChild(m2);
    function set(open) { menu.hidden = !open; dot.setAttribute("aria-expanded", String(open)); dot.setAttribute("aria-label", open ? "Close menu" : "Open menu"); }
    dot.addEventListener("click", function () { set(menu.hidden); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) { set(false); dot.focus(); } });
    document.addEventListener("click", function (e) { if (!menu.hidden && !nav.contains(e.target)) set(false); });
    row.append(mail, dot); nav.append(row, menu); top.append(name, nav);
    document.body.prepend(top);
  }

  function footer() {
    if (document.body.classList.contains("void")) return;
    var f = el("footer", "foot"), w = el("div", "wrap");
    w.appendChild(el("p", "epigraph", "“I can either spend my time designing the candle or I can spend my time designing the room that it sits in.” — Virgil Abloh"));
    var c = el("p", "", "© 2026 Creative Endeavors");
    w.appendChild(c); f.appendChild(w);
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { document.body.appendChild(f); });
    else document.body.appendChild(f);
  }

  function industry(slug) { return data.filter(function (i) { return i.slug === slug; })[0]; }
  function programText(s) { return s === "open" ? "Program open" : s === "soon" ? "Program opening soon" : ""; }

  // The big list of industries, used on the homepage and /industries/.
  function renderIndex(ul) {
    ul.replaceChildren();
    data.forEach(function (i) {
      var li = el("li"), a = el("a"); a.href = "/industries/industry/?i=" + encodeURIComponent(i.slug);
      var n = i.partners.length;
      var meta = [n ? n + (n === 1 ? " partner" : " partners") : "", programText(i.program.status)].filter(Boolean).join(" · ");
      a.append(el("span", "big", i.name), el("span", "meta", meta));
      li.appendChild(a); ul.appendChild(li);
    });
    // For founders whose industry isn't listed yet.
    var li = el("li", "other"), a = el("a"); a.href = applyUrl("program", "other");
    a.append(el("span", "big", "Something else"), el("span", "meta", "Not listed? Apply anyway"));
    li.appendChild(a); ul.appendChild(li);
    opener(a, { kind: "program", industry: "other", hash: "other", title: "Program application" });
  }

  // Where each application lives. Every page opens its own form from these addresses.
  function applyUrl(kind, slug) {
    var ind = slug && slug !== "other" ? "/industries/industry/?i=" + encodeURIComponent(slug) : "";
    if (kind === "program") return ind ? ind + "#apply" : slug === "other" ? "/industries/#other" : "/#program";
    if (kind === "partner") return ind ? ind + "#partner" : "/#partner";
    if (kind === "investor") return "/fund/#invest";
    return "/fund/#apply";
  }

  // A program card. withName: each card links to its industry instead.
  function programCard(i, withName) {
    var c = i.program, d = el("article", "cohort");
    d.appendChild(el("span", "status" + (c.status === "open" ? " open" : ""), c.status === "open" ? "Applications open" : "Opening soon"));
    d.appendChild(el("h3", "", i.name + (withName ? "" : " program")));
    if (c.about) d.appendChild(el("p", "", c.about));
    var go;
    if (withName) { go = el("a", "go", "See " + i.name); go.href = "/industries/industry/?i=" + encodeURIComponent(i.slug); }
    else {
      go = el("a", "go", c.status === "open" ? "Apply" : "Apply early"); go.href = applyUrl("program", i.slug);
      d.appendChild(go);
      opener(go, { kind: "program", industry: i.slug, hash: "apply", title: i.name + " program" + (c.status === "open" ? "" : " \u00b7 applying early") });
      return d;
    }
    d.appendChild(go);
    return d;
  }

  function partnerCard(p) {
    var d = el("article", "partner");
    d.appendChild(el("h3", "", p.name || p.kind));
    if (p.name && p.kind) d.appendChild(el("p", "tag", p.kind));
    if (p.offers) d.appendChild(el("p", "muted", p.offers));
    return d;
  }

  /* ---------- Tracklists ----------
     Inside pages read like the back of a record: a cover square, a title, then numbered tracks.
     A track opens in place to show a few lines and, often, a link or an application. */

  // A cover square. top: [left, right] small labels; title: the big name at the foot.
  function cover(o) {
    var c = el("div", "cover" + (o.light ? " light" : ""));
    var top = el("div", "cover-top"); top.append(el("span", "", o.top[0]), el("span", "", o.top[1]));
    c.append(top, el("span", "cover-title", o.title));
    return c;
  }

  /* tracks: [{ name, time, body, cta, href }]. body: text, or a node, or a list of them.
     cta: { text, apply: openApply options } or { text, href }. href on a track makes the
     whole row a link instead of opening. open: which track starts open (-1 for none). */
  var tlCount = 0;
  function tracklist(ol, tracks, open) {
    ol.replaceChildren(); ol.classList.add("tl");
    var rows = [];
    tracks.forEach(function (t, k) {
      var li = el("li"), id = "trk-" + (++tlCount);
      var row = el(t.href ? "a" : "button", "trk");
      if (t.href) row.href = t.href; else { row.type = "button"; if (!t.onclick) row.setAttribute("aria-controls", id); }
      row.append(el("span", "trk-n", String(k + 1).padStart(2, "0")), el("span", "trk-t", t.name), el("span", "trk-time", t.time || ""));
      li.appendChild(row);
      if (t.onclick) row.addEventListener("click", t.onclick);
      if (!t.href && !t.onclick) {
        var body = el("div", "trk-body"); body.id = id;
        [].concat(t.body || []).forEach(function (b) { body.appendChild(typeof b === "string" ? el("p", "", b) : b); });
        if (t.cta) {
          var a = el("a", "trk-cta", t.cta.text); a.href = t.cta.href || (t.cta.apply ? applyUrl(t.cta.apply.kind, t.cta.apply.industry) : "#");
          if (t.cta.apply) opener(a, t.cta.apply);
          body.appendChild(a);
        }
        li.appendChild(body);
        row.addEventListener("click", function () { set(rows[k].hidden ? k : -1); });
        rows.push(body);
      } else rows.push(null);
      ol.appendChild(li);
    });
    function set(n) {
      rows.forEach(function (b, k) {
        if (!b) return;
        b.hidden = k !== n;
        b.previousSibling.setAttribute("aria-expanded", String(k === n));
      });
    }
    set(open == null ? 0 : open);
    return { open: set };
  }

  /* ---------- Applications ----------
     Every part has its own application, on its own page: each industry's program, the Fund,
     partners, and people who want to invest in the Fund. Each asks its own questions.
     They all send to ce_apply() (supabase/setup.sql section 7) and arrive in /manage/ → Applications,
     with the extra answers kept alongside. */

  // The program question that changes with the industry.
  var WHO_FOR = {
    "film-television": "Who in film and TV is it for? Studios, crews, distributors, audiences?",
    "music": "Who in music is it for? Artists, labels, publishers, venues, fans?",
    "fashion": "Who in fashion is it for? Designers, brands, makers, shoppers?",
    "gaming": "Who in gaming is it for? Developers, publishers, players, creators?",
    "advertising-marketing": "Who in advertising and marketing is it for? Agencies, brands, media, creators?",
    "branding-design": "Who in branding and design is it for? Studios, in-house teams, designers, product teams?"
  };
  function whoFor(slug) { return WHO_FOR[slug] || "Who is it for?"; }

  // q(key, label, type, extra): type is text, area, one (pick one) or many (pick any).
  function q(key, label, type, extra) { var o = { key: key, label: label, type: type }; for (var k in (extra || {})) o[k] = extra[k]; return o; }
  var FORMS = {
    program: { send: "Send application", company: "Company", companyOptional: true,
      questions: function (slug) { return [
        q("building", "What are you building?", "area", { required: true, about: true }),
        q("who_for", whoFor(slug), "text", { required: true, dynamic: true }),
        q("stage", "Where is it now?", "one", { options: ["An idea", "Building it", "Launched", "Growing"], required: true }),
        q("work_with", "Who in the industry would you most want to work with?", "text", { optional: true })
      ]; } },
    fund: { send: "Send application", company: "Company", companyOptional: false,
      questions: function () { return [
        q("building", "What are you building, and why now?", "area", { required: true, about: true }),
        q("team", "Who’s building it?", "area", { required: true, rows: 3, placeholder: "Names, roles, and your connection to the industry." }),
        q("stage", "Where is it now?", "one", { options: ["Pre-product", "Product, early users", "Growing", "Raised before"], required: true }),
        q("need", "What would help most right now?", "text", { optional: true })
      ]; } },
    partner: { send: "Send", company: "Firm", companyOptional: false,
      questions: function () { return [
        q("role", "Your role", "text", { required: true }),
        q("offer", "What could you offer founders?", "many", { options: ["Mentorship", "Pilots and projects", "Access to talent or IP", "Distribution", "Introductions", "Investment"], required: true }),
        q("building", "How would you like to work with founders?", "area", { required: true, about: true, rows: 4 })
      ]; } },
    investor: { send: "Send", company: "Firm or company", companyOptional: true, industryLabel: "Your industry",
      questions: function () { return [
        q("role", "What you do in the industry", "text", { required: true, placeholder: "e.g. Label founder, studio executive, creative director" }),
        q("involve", "How would you want to be involved?", "many", { options: ["Investing", "Advising founders", "Introductions"], required: true }),
        q("building", "Anything else we should know?", "area", { required: true, about: true, rows: 4 })
      ]; } }
  };
  var INDUSTRY_Q = {
    program: "Which industry are you building for?",
    fund: "Which industry is it for?",
    partner: "Which industry are you in?",
    investor: "Which industry are you from?"
  };
  var TITLES = { program: "Program application", fund: "Fund application", partner: "Partner application", investor: "Investing in the Fund" };

  /* The application: full screen, one question at a time, like a conversation.
     opts: kind, industry (a slug, "other", or empty to ask), title (shown at the top). */
  function openApply(opts) {
    var spec = FORMS[opts.kind], fixed = opts.industry && opts.industry !== "other";
    var A = { industry: fixed ? opts.industry : (opts.industry === "other" ? "other" : "") };
    var industryName = fixed && industry(opts.industry) ? industry(opts.industry).name : "";

    // Every question, in order. when(): only asked if it applies.
    var steps = [];
    if (!fixed) steps.push({ key: "industry", label: INDUSTRY_Q[opts.kind], type: "one", required: true, when: function () { return opts.industry !== "other"; },
      options: data.filter(function (i) { return opts.kind !== "program" || i.program.status !== "closed"; }).map(function (i) { return [i.slug, i.name]; })
        .concat(opts.kind === "fund" || opts.kind === "investor" ? [["", "More than one"]] : []).concat([["other", "Something else"]]) });
    steps.push({ key: "other", label: "Which industry?", type: "text", required: true, placeholder: "e.g. Publishing, sports, architecture", when: function () { return A.industry === "other"; } });
    steps.push({ key: "name", label: "First, what’s your name?", type: "text", required: true, autocomplete: "name" });
    steps.push({ key: "email", label: "And your email?", help: "We reply here.", type: "email", required: true, autocomplete: "email" });
    steps.push({ key: "company", label: spec.company === "Firm" ? "Which firm are you with?" : spec.company === "Firm or company" ? "Which firm or company are you with?" : "What’s the company called?", type: "text", required: !spec.companyOptional, autocomplete: "organization" });
    steps.push({ key: "website", label: "Website?", type: "url", placeholder: "https://", required: false });
    spec.questions(A.industry).forEach(function (qq) {
      steps.push({ key: qq.key, label: qq.label, type: qq.type, options: qq.options && qq.options.map(function (o) { return [o, o]; }), required: !!qq.required,
        placeholder: qq.placeholder, about: qq.about, dynamic: qq.dynamic });
    });

    // The screen.
    var last = document.activeElement;
    var dlg = el("dialog", "flow"); dlg.setAttribute("aria-label", opts.title || TITLES[opts.kind]);
    var top = el("div", "flow-top"), bar = el("div", "flow-bar"), fill = el("span");
    bar.appendChild(fill);
    var close = el("button", "flow-close", "Close"); close.type = "button";
    top.append(el("p", "flow-title", opts.title || TITLES[opts.kind]), close);
    var stage = el("div", "flow-stage");
    var nav = el("div", "flow-nav"), up = el("button", "", "↑"), down = el("button", "", "↓");
    up.type = down.type = "button"; up.setAttribute("aria-label", "Previous question"); down.setAttribute("aria-label", "Next question");
    nav.append(up, down);
    dlg.append(bar, top, stage, nav);
    document.body.appendChild(dlg);
    document.documentElement.classList.add("flow-open");
    dlg.showModal();

    var at = -1, sending = false;
    function live() { return steps.filter(function (st) { return !st.when || st.when(); }); }
    function ask(st) { return st.dynamic && st.key === "who_for" ? whoFor(A.industry) : st.label; }

    function render(i, dir) {
      var list = live(); at = i; var st = list[i];
      fill.style.width = Math.round(i / list.length * 100) + "%";
      up.disabled = i === 0;
      var box = el("form", "flow-step" + (dir < 0 ? " back" : "")); box.noValidate = true;
      var num = el("p", "flow-num", (i + 1) + " →");
      var h = el("h2", "flow-q", ask(st)); h.id = "flow-q";
      box.append(num, h);
      if (st.help) box.appendChild(el("p", "flow-help", st.help));
      else if (!st.required) box.appendChild(el("p", "flow-help", "Optional."));
      var control, msg = el("p", "flow-msg"); msg.setAttribute("role", "status");
      if (st.type === "one" || st.type === "many") {
        control = el("div", "flow-choices"); control.setAttribute("role", st.type === "one" ? "radiogroup" : "group"); control.setAttribute("aria-labelledby", "flow-q");
        var picked = st.type === "many" ? (A[st.key] ? A[st.key].split(", ") : []) : [A[st.key]];
        st.options.forEach(function (o, n) {
          var b = el("button", "flow-choice"); b.type = "button";
          b.append(el("span", "key", String.fromCharCode(65 + n)), el("span", "", o[1]));
          b.dataset.v = o[0];
          var on = st.type === "one" ? A[st.key] === o[0] && (o[0] !== "" || A[st.key + "_set"]) : picked.indexOf(o[0]) >= 0;
          b.setAttribute(st.type === "one" ? "aria-checked" : "aria-pressed", String(!!on));
          if (st.type === "one") b.setAttribute("role", "radio");
          b.onclick = function () {
            if (st.type === "one") { A[st.key] = o[0]; A[st.key + "_set"] = true; [].forEach.call(control.children, function (c) { c.setAttribute("aria-checked", String(c === b)); }); setTimeout(next, 260); }
            else { b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true")); A[st.key] = [].filter.call(control.children, function (c) { return c.getAttribute("aria-pressed") === "true"; }).map(function (c) { return c.dataset.v; }).join(", "); }
          };
          control.appendChild(b);
        });
        if (st.type === "many") box.appendChild(el("p", "flow-help", "Choose as many as you like."));
      } else {
        control = el(st.type === "area" ? "textarea" : "input", "flow-input");
        if (st.type !== "area") control.type = st.type === "url" ? "url" : st.type === "email" ? "email" : "text";
        else control.rows = 3;
        control.value = A[st.key] || ""; control.setAttribute("aria-labelledby", "flow-q");
        control.maxLength = st.type === "area" ? 5000 : st.key === "email" ? 320 : st.key === "website" ? 500 : 200;
        control.placeholder = st.placeholder || (st.type === "area" ? "Type your answer here…" : "Type your answer here…");
        if (st.autocomplete) control.autocomplete = st.autocomplete;
        control.oninput = function () { A[st.key] = control.value; msg.textContent = ""; if (st.type === "area") grow(); };
        function grow() { control.style.height = "auto"; control.style.height = Math.min(control.scrollHeight, window.innerHeight * 0.4) + "px"; }
        if (st.type === "area") {
          control.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); next(); } });
          setTimeout(grow, 0);
        }
      }
      box.appendChild(control);
      var isLast = i === list.length - 1;
      var go = el("button", "btn solid flow-ok", isLast ? "Submit" : "OK"); go.type = "submit";
      var hint = el("span", "flow-hint", st.type === "area" ? "Enter ↵ to continue · Shift + Enter for a new line" : "press Enter ↵");
      var row = el("div", "flow-row"); row.append(go, hint);
      if (!(st.type === "one" && !isLast)) box.appendChild(row);
      box.appendChild(msg);
      box.onsubmit = function (e) { e.preventDefault(); next(); };
      box.show = function (t) { msg.textContent = t; };
      stage.replaceChildren(box);
      if (control.tagName === "DIV") control.tabIndex = -1; // letters pick an answer; Tab moves through them
      control.focus({ preventScroll: true });
    }

    function check(st) {
      var v = (A[st.key] || "").trim();
      if (st.type === "one" && st.required && !A[st.key + "_set"] && !v) return "Choose one to continue.";
      if (st.type === "many" && st.required && !v) return "Choose at least one.";
      if (st.required && st.type !== "one" && st.type !== "many" && !v) return "Please fill this in.";
      if (st.key === "email" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) return "That email doesn’t look right.";
      if (st.key === "website" && v && !/^https?:\/\//i.test(v)) A.website = "https://" + v;
      return "";
    }

    function next() {
      if (sending) return;
      var list = live(), st = list[at], problem = check(st);
      if (problem) return stage.firstChild.show(problem);
      if (at < live().length - 1) return render(at + 1, 1);
      submit();
    }
    function prev() { if (at > 0) render(at - 1, -1); }

    function submit() {
      sending = true; stage.firstChild.show("Sending…");
      var answers = {}, about = "", ind = A.industry === "other" ? "" : A.industry;
      spec.questions(A.industry).forEach(function (qq) {
        var v = (A[qq.key] || "").trim(); if (!v) return;
        if (qq.about) about = v; else answers[qq.label] = v;
      });
      fetch(CE.url + "/rest/v1/rpc/ce_apply", {
        method: "POST", headers: { apikey: CE.key, "Content-Type": "application/json" },
        body: JSON.stringify({ p_kind: opts.kind, p_industry: ind || null, p_name: A.name.trim(), p_email: A.email.trim(),
          p_company: (A.company || "").trim() || null, p_website: (A.website || "").trim() || null, p_about: about,
          p_industry_other: A.industry === "other" ? (A.other || "").trim() : null, p_answers: answers })
      }).then(function (r) {
        if (r.ok) return thanks();
        return r.json().catch(function () { return {}; }).then(function (b) {
          sending = false;
          if (r.status === 404) return stage.firstChild.show("Applications aren’t open online yet. Email " + EMAIL + " instead.");
          stage.firstChild.show((b && b.message && /Too many/.test(b.message)) ? b.message : "That didn’t send. Try again, or email " + EMAIL + ".");
        });
      }).catch(function () { sending = false; stage.firstChild.show("That didn’t send. Check your connection and try again."); });
    }

    function thanks() {
      fill.style.width = "100%"; nav.hidden = true;
      var box = el("div", "flow-step flow-done");
      box.append(el("h2", "flow-q", "Thanks" + (A.name ? ", " + A.name.trim().split(/\s+/)[0] : "") + ". We’ve got it."),
        el("p", "flow-help", "We read every one and reply by email."));
      var b = el("button", "btn solid flow-ok", "Done"); b.type = "button"; b.onclick = shut;
      var row = el("div", "flow-row"); row.appendChild(b); box.appendChild(row);
      stage.replaceChildren(box); b.focus();
    }

    function shut() {
      dlg.close(); dlg.remove(); document.documentElement.classList.remove("flow-open");
      if (last && last.focus) last.focus({ preventScroll: true });
    }
    close.onclick = shut; up.onclick = prev; down.onclick = next;
    dlg.addEventListener("cancel", function (e) { e.preventDefault(); shut(); });
    dlg.addEventListener("keydown", function (e) {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      var st = live()[at]; if (!st || !(st.type === "one" || st.type === "many")) return;
      var n = e.key.length === 1 ? e.key.toUpperCase().charCodeAt(0) - 65 : -1;
      var btn = stage.querySelectorAll(".flow-choice")[n];
      if (btn) { e.preventDefault(); btn.click(); }
      else if (e.key === "Enter" && e.target.classList.contains("flow-choice") === false) { e.preventDefault(); next(); }
    });
    render(0, 1);
  }

  var hashOpened = false;
  // A button or link that opens an application. opts.hash: also opens when the address ends in #hash.
  function opener(trigger, opts) {
    trigger.addEventListener("click", function (e) { e.preventDefault(); openApply(opts); });
    if (opts.hash && !hashOpened && location.hash === "#" + opts.hash) { hashOpened = true; setTimeout(function () { openApply(opts); }, 0); }
  }

  /* Pages draw at once from what the last visit saw (or the DEFAULTS on a first visit),
     so nothing jumps while the database answers. When it does, and anything changed,
     every page part registered with live() draws again. */
  var CACHE = "ce.platform.v1", listeners = [], settled = false;
  function cached() { try { var c = JSON.parse(localStorage.getItem(CACHE)); return Array.isArray(c) && c.length ? c : null; } catch (e) { return null; } }
  data = cached() || DEFAULTS;
  function live(fn) { listeners.push(fn); fn(data, settled); }
  load().then(function (rows) {
    settled = true;
    if (rows === undefined) { listeners.forEach(function (fn) { fn(data, true); }); return; } // offline: keep what's shown
    var fresh = rows || DEFAULTS;
    try { if (rows) localStorage.setItem(CACHE, JSON.stringify(rows)); else localStorage.removeItem(CACHE); } catch (e) {}
    var changed = JSON.stringify(fresh) !== JSON.stringify(data);
    data = fresh;
    listeners.forEach(function (fn) { if (changed || fn.waitsForData) fn(data, true); });
  });

  header(); footer();
  var ready = Promise.resolve(data);

  window.CEP = { cover: cover, tracklist: tracklist, ready: ready, live: live, settled: function () { return settled; }, email: EMAIL, industry: industry, renderIndex: renderIndex, programCard: programCard,
    partnerCard: partnerCard, applyUrl: applyUrl, openApply: openApply, opener: opener, el: el, all: function () { return data; } };
})();
