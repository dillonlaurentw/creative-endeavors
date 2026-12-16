/* Creative Endeavors platform: industries, their programs and partners, and the shared header and footer.
   Every platform page loads /assets/ce.js and then this file, and draws itself once CEP.ready resolves.

   Industries and their partners come from the database (/manage/ → Industries and Partners).
   Until the database has industries (before supabase/setup.sql section 7 has been run), the pages
   show the DEFAULTS below instead: the industries, each with its program opening soon and no partners yet. */
(function () {
  var EMAIL = "hello@creativeendeavors.xyz";
  var SECTIONS = [["/industries/", "Industries"], ["/fund/", "Fund"], ["/events/", "Events"], ["/sign-in/", "Sign in"]];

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
    if (!window.CE) return Promise.resolve(null);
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
    }).catch(function () { return null; });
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
    var f = el("footer", "foot"), w = el("div", "wrap");
    w.appendChild(el("p", "epigraph", "“I can either spend my time designing the candle or I can spend my time designing the room that it sits in.” — Virgil Abloh"));
    var c = el("p", ""); c.append("© 2026 Creative Endeavors · ");
    var m = el("a", "", EMAIL); m.href = "mailto:" + EMAIL; c.appendChild(m);
    w.appendChild(c); f.appendChild(w); document.body.appendChild(f);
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
    // On the homepage and /industries/, the form opens right under the list.
    var slot = document.createElement("div"); slot.className = "inline-apply"; ul.after(slot);
    opener(a, slot, { kind: "program", industry: "other", hash: "other", heading: "Apply to a program", note: "Building for an industry we don\u2019t list yet? Tell us which one." });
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
      var slot = el("div", "inline-apply");
      d.append(go, slot);
      opener(go, slot, { kind: "program", industry: i.slug, hash: "apply",
        heading: c.status === "open" ? "Apply to the " + i.name + " program" : "Apply early to the " + i.name + " program",
        note: c.status === "open" ? "" : "The program isn’t open yet. Apply now and you’re first in line when it does." });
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
  var formCount = 0;

  // opts: kind, industry (a slug, "other", or empty to let them pick), heading, note, pickIndustry (show the picker)
  function applyForm(opts) {
    var spec = FORMS[opts.kind], n = ++formCount, uid = function (x) { return "ap" + n + "-" + x; };
    var wrap = el("div", "apply-box apply-" + opts.kind);
    if (opts.heading) wrap.appendChild(el("h3", "apply-title", opts.heading));
    if (opts.note) wrap.appendChild(el("p", "muted apply-note", opts.note));
    var form = el("form", "form"); form.noValidate = true;
    function field(label, control, optional) {
      var l = el(control.tagName === "FIELDSET" ? "div" : "label", "f"), s = el("span", "", label);
      if (optional) { s.append(" "); s.appendChild(el("em", "", "(optional)")); }
      l.append(s, control); return l;
    }
    function input(name, type, extra) {
      var i = el(type === "area" ? "textarea" : "input"); i.id = uid(name); i.name = name;
      if (type !== "area") i.type = type || "text";
      for (var key in (extra || {})) if (extra[key] != null) i.setAttribute(key, extra[key]);
      return i;
    }
    function choices(qq) {
      var fs = el("fieldset", "choices"); fs.setAttribute("aria-label", qq.label);
      qq.options.forEach(function (o) {
        var l = el("label", "choice"), i = el("input"); i.type = qq.type === "one" ? "radio" : "checkbox"; i.name = uid(qq.key); i.value = o;
        l.append(i, el("span", "", o)); fs.appendChild(l);
      });
      return fs;
    }

    var fixed = opts.industry && opts.industry !== "other" && !opts.pickIndustry;
    var sel = el("select"); sel.id = uid("industry"); sel.name = "industry";
    var other = input("other", "text", { maxlength: 200, placeholder: "e.g. Publishing, sports, architecture" });
    var otherWrap = field("Which industry?", other); otherWrap.hidden = opts.industry !== "other";
    if (!fixed) {
      sel.appendChild(new Option(opts.kind === "program" ? "Choose an industry" : "Any or several", ""));
      data.forEach(function (i) { if (opts.kind !== "program" || i.program.status !== "closed") sel.appendChild(new Option(i.name, i.slug)); });
      sel.appendChild(new Option("Something else", "other"));
      sel.value = opts.industry || "";
      form.appendChild(field(spec.industryLabel || "Industry", sel));
    }
    form.appendChild(otherWrap);

    var name = input("name", "text", { autocomplete: "name", maxlength: 200 });
    var email = input("email", "email", { autocomplete: "email", maxlength: 320 });
    var company = input("company", "text", { autocomplete: "organization", maxlength: 200 });
    var site = input("website", "url", { placeholder: "https://", maxlength: 500 });
    var p1 = el("div", "pair"); p1.append(field("Your name", name), field("Email", email));
    var p2 = el("div", "pair"); p2.append(field(spec.company, company, spec.companyOptional), field("Website", site, true));
    form.append(p1, p2);

    var qs = spec.questions(fixed ? opts.industry : sel.value), controls = {};
    qs.forEach(function (qq) {
      var c = qq.type === "one" || qq.type === "many" ? choices(qq)
        : input(qq.key, qq.type, { rows: qq.type === "area" ? (qq.rows || 5) : null, maxlength: qq.type === "area" ? 5000 : 500, placeholder: qq.placeholder || null });
      var f = field(qq.label, c, qq.optional); controls[qq.key] = { q: qq, c: c, label: f.querySelector("span") };
      form.appendChild(f);
    });
    if (!fixed) sel.onchange = function () {
      otherWrap.hidden = sel.value !== "other"; if (!otherWrap.hidden) other.focus();
      if (controls.who_for) { controls.who_for.q.label = whoFor(sel.value); controls.who_for.label.textContent = controls.who_for.q.label; }
    };

    var hp = input("hp", "text", { tabindex: "-1", autocomplete: "off" }); var hpl = el("label", "hp"); hpl.setAttribute("aria-hidden", "true"); hpl.append("Leave this empty ", hp);
    var msg = el("p", "msg"); msg.setAttribute("role", "status");
    var send = el("button", "btn solid", spec.send); send.type = "submit";
    var acts = el("div", "actions"); acts.style.marginTop = "4px"; acts.appendChild(send);
    form.append(hpl, msg, acts);
    var done = el("div", "apply-done"); done.hidden = true;
    done.append(el("p", "apply-title", "Thanks. We’ve got it."), el("p", "muted", "We read every one and reply by email."));
    wrap.append(form, done);

    function show(t, bad) { msg.textContent = t; msg.className = "msg" + (bad ? " bad" : ""); }
    function value(k) {
      var x = controls[k], c = x.c;
      if (c.tagName === "FIELDSET") {
        var on = [].filter.call(c.querySelectorAll("input"), function (i) { return i.checked; }).map(function (i) { return i.value; });
        return x.q.type === "one" ? (on[0] || "") : on.join(", ");
      }
      return c.value.trim();
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (hp.value) return;
      var ind = fixed ? opts.industry : sel.value;
      if (opts.kind === "program" && !ind) return show("Choose an industry.", true);
      var oth = ind === "other" ? other.value.trim() : "";
      if (ind === "other" && !oth) return show("Tell us which industry.", true);
      if (ind === "other") ind = "";
      var v = { name: name.value.trim(), email: email.value.trim(), company: company.value.trim(), website: site.value.trim() };
      if (!v.name) return show("Add your name.", true);
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email)) return show("Check your email address.", true);
      if (!spec.companyOptional && !v.company) return show("Add your " + spec.company.toLowerCase() + ".", true);
      if (v.website && !/^https?:\/\//i.test(v.website)) v.website = "https://" + v.website;
      var answers = {}, about = "";
      for (var i = 0; i < qs.length; i++) {
        var qq = controls[qs[i].key].q, val = value(qq.key);
        if (qq.required && !val) return show(qq.type === "one" || qq.type === "many" ? "Answer “" + qq.label + "”" : "Fill in “" + qq.label.replace(/\?.*$/, "?") + "”", true);
        if (qq.about) about = val; else if (val) answers[qq.label] = val;
      }
      send.disabled = true; show("Sending…");
      fetch(CE.url + "/rest/v1/rpc/ce_apply", {
        method: "POST", headers: { apikey: CE.key, "Content-Type": "application/json" },
        body: JSON.stringify({ p_kind: opts.kind, p_industry: ind || null, p_name: v.name, p_email: v.email, p_company: v.company || null,
          p_website: v.website || null, p_about: about, p_industry_other: oth || null, p_answers: answers })
      }).then(function (r) {
        if (r.ok) { form.hidden = true; done.hidden = false; return; }
        return r.json().catch(function () { return {}; }).then(function (b) {
          send.disabled = false;
          if (r.status === 404) return show("Applications aren’t open online yet. Email " + EMAIL + " instead.", true);
          show((b && b.message && /Too many/.test(b.message)) ? b.message : "That didn’t send. Check the fields and try again, or email " + EMAIL + ".", true);
        });
      }).catch(function () { send.disabled = false; show("That didn’t send. Check your connection and try again.", true); });
    });
    wrap.focusFirst = function () { (fixed ? name : sel).focus({ preventScroll: true }); };
    return wrap;
  }

  // Makes a button or link open a form in place, in slot, instead of going to another page.
  // Only one form is open at a time across the page; clicking again closes it.
  var openNow = null;
  function opener(trigger, slot, opts) {
    var box = null;
    trigger.setAttribute("aria-expanded", "false");
    trigger.addEventListener("click", function (e) {
      e.preventDefault();
      if (openNow && openNow.trigger === trigger) return close();
      if (openNow) openNow.close();
      if (!box) box = applyForm(opts);
      slot.replaceChildren(box); slot.hidden = false;
      trigger.setAttribute("aria-expanded", "true"); trigger.classList.add("is-open");
      openNow = { trigger: trigger, close: close };
      slot.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest" });
      box.focusFirst();
    });
    if (opts.hash && location.hash === "#" + opts.hash) setTimeout(function () { trigger.click(); }, 0);
    function close() {
      slot.replaceChildren(); slot.hidden = true;
      trigger.setAttribute("aria-expanded", "false"); trigger.classList.remove("is-open");
      if (openNow && openNow.trigger === trigger) openNow = null;
    }
  }

  header(); footer();
  var ready = load().then(function (rows) {
    data = rows || DEFAULTS;
    return data;
  });

  window.CEP = { ready: ready, email: EMAIL, industry: industry, renderIndex: renderIndex, programCard: programCard,
    partnerCard: partnerCard, applyUrl: applyUrl, applyForm: applyForm, opener: opener, el: el, all: function () { return data; } };
})();
