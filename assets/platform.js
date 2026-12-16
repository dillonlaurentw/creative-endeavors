/* Creative Endeavors platform: industries, their programs and partners, and the shared header and footer.
   Every platform page loads /assets/ce.js and then this file, and draws itself once CEP.ready resolves.

   Industries and their partners come from the database (/manage/ → Industries and Partners).
   Until the database has industries (before supabase/setup.sql section 7 has been run), the pages
   show the EXAMPLES below instead, with a grey line at the top saying they're examples. */
(function () {
  var EMAIL = "hello@creativeendeavors.xyz";
  var SECTIONS = [["/industries/", "Industries"], ["/programs/", "Programs"], ["/fund/", "Fund"], ["/events/", "Events"], ["/sign-in/", "Sign in"]];

  function ex(slug, name, line, status, field, partners) {
    return { slug: slug, name: name, line: line,
      program: { status: status, about: "Work directly with leading firms and professionals in " + field + "." },
      partners: partners.map(function (p) { return { name: null, kind: p[0], offers: p[1] }; }) };
  }
  var EXAMPLES = [
    ex("film-television", "Film & Television", "Founders building for how film and TV get made and watched.", "open", "film and television",
      [["Film studio", "Production insight and pilots"], ["Streaming platform", "Product and distribution insight"], ["Post-production house", "Workflow access and testing"]]),
    ex("music", "Music", "Founders building for how music gets made, released and heard.", "open", "music",
      [["Record label", "A&R and artist access"], ["Streaming service", "Product insight"], ["Live music company", "Pilots at live shows"]]),
    ex("gaming", "Gaming", "Founders building for how games get made and played.", "soon", "gaming",
      [["Game publisher", "Publishing insight and playtesting"], ["Game studio", "Pilots with working teams"]]),
    ex("ui-ux", "UI/UX & Product", "Founders building the products and interfaces people use every day.", "open", "product and design",
      [["Tech company", "Product and design leadership"], ["Product studio", "Pilots with working teams"]]),
    ex("advertising-marketing", "Advertising & Marketing", "Founders building for how brands make, place and measure their work.", "soon", "advertising and marketing",
      [["Creative agency", "Campaign briefs and client access"], ["Consumer brand", "Real campaigns to pilot with"], ["Media company", "Distribution and audience insight"]]),
    ex("fashion", "Fashion", "Founders building for how fashion gets designed, made and sold.", "soon", "fashion",
      [["Fashion house", "Studio access and pilots"], ["Retailer", "Pilots in stores and online"]]),
    ex("immersive", "Immersive & XR", "Founders building for experiences people step into: XR, spatial and live.", "soon", "immersive and XR",
      [["Experiential agency", "Live pilots"], ["Museum or venue", "Space to test with real audiences"]])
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
  function sampleNote() {
    var p = el("div", "preview"), w = el("div", "wrap", "Preview: the programs and partners shown are examples, not announced yet.");
    p.appendChild(w); document.body.prepend(p);
  }

  function footer() {
    var f = el("footer", "foot"), w = el("div", "wrap");
    w.appendChild(el("p", "epigraph", "“I can either spend my time designing the candle or I can spend my time designing the room that it sits in.” — Virgil Abloh"));
    var c = el("p", ""); c.append("© 2026 Creative Endeavors · ");
    var m = el("a", "", EMAIL); m.href = "mailto:" + EMAIL; c.appendChild(m);
    w.appendChild(c); f.appendChild(w); document.body.appendChild(f);
  }

  function industry(slug) { return data.filter(function (i) { return i.slug === slug; })[0]; }
  function programText(s) { return s === "open" ? "program open" : s === "soon" ? "program opening soon" : ""; }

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
  }

  function applyUrl(kind, slug) { return "/apply/?for=" + kind + (slug ? "&i=" + encodeURIComponent(slug) : ""); }

  // A program card. withName: on /programs/, where each card links to its industry.
  function programCard(i, withName) {
    var c = i.program, d = el("article", "cohort");
    d.appendChild(el("span", "status" + (c.status === "open" ? " open" : ""), c.status === "open" ? "Applications open" : "Opening soon"));
    d.appendChild(el("h3", "", i.name + (withName ? "" : " program")));
    if (c.about) d.appendChild(el("p", "", c.about));
    var go;
    if (withName) { go = el("a", "go", "See " + i.name); go.href = "/industries/industry/?i=" + encodeURIComponent(i.slug); }
    else if (c.status === "open") { go = el("a", "go", "Apply"); go.href = applyUrl("program", i.slug); }
    else { go = el("a", "go", "Get notified"); go.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent("Notify me: " + i.name + " program"); }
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

  header(); footer();
  var ready = load().then(function (rows) {
    data = rows || EXAMPLES;
    if (!rows) sampleNote();
    return data;
  });

  window.CEP = { ready: ready, email: EMAIL, industry: industry, renderIndex: renderIndex, programCard: programCard,
    partnerCard: partnerCard, applyUrl: applyUrl, el: el, all: function () { return data; } };
})();
