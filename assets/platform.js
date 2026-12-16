/* Creative Endeavors platform: industries, their programs and brand partners, and the shared header and footer.
   Every page loads this file. To change an industry, program or partner, edit PLATFORM below.
   SAMPLE = true shows a grey line at the top of each page saying the programs and partners are examples;
   set it to false once the real ones are in. */
(function () {
  var SAMPLE = true;

  // Programs are one-on-one, for founders building for an industry, alongside the companies in it
  // (the studios, labels, brands and platforms they're building for). Programs and the Fund are separate.
  // color is the industry's own color (hover on the big list, its page's top band); on is the text color on it.
  var PLATFORM = [
    { slug: "film-television", name: "Film & Television", color: "#ff5a36", on: "#111111",
      line: "Founders building for how film and TV get made and watched.",
      program: { status: "open", about: "One-on-one, built around what you’re building, alongside the studios, networks and platforms you’re building for." },
      partners: [ { kind: "Film studio", gives: "Production insight and pilots" }, { kind: "Streaming platform", gives: "Product and distribution insight" }, { kind: "Post-production house", gives: "Workflow access and testing" } ] },
    { slug: "music", name: "Music", color: "#7b5cff", on: "#ffffff",
      line: "Founders building for how music gets made, released and heard.",
      program: { status: "open", about: "One-on-one, built around what you’re building, alongside the labels, artists and platforms you’re building for." },
      partners: [ { kind: "Record label", gives: "A&R and artist access" }, { kind: "Streaming service", gives: "Product insight" }, { kind: "Live music company", gives: "Pilots at live shows" } ] },
    { slug: "gaming", name: "Gaming", color: "#2fd06b", on: "#111111",
      line: "Founders building for how games get made and played.",
      program: { status: "soon", about: "One-on-one, built around what you’re building, alongside the studios, publishers and players you’re building for." },
      partners: [ { kind: "Game publisher", gives: "Publishing insight and playtesting" }, { kind: "Game studio", gives: "Pilots with working teams" } ] },
    { slug: "ui-ux", name: "UI/UX & Product", color: "#2f6bff", on: "#ffffff",
      line: "Founders building the products and interfaces people use every day.",
      program: { status: "open", about: "One-on-one, built around what you’re building, alongside the brands and product teams you’re building for." },
      partners: [ { kind: "Consumer brand", gives: "Real products to build for" }, { kind: "Design agency", gives: "Design leadership" } ] },
    { slug: "fashion", name: "Fashion", color: "#ff5fa8", on: "#111111",
      line: "Founders building for how fashion gets designed, made and sold.",
      program: { status: "soon", about: "One-on-one, built around what you’re building, alongside the houses, brands and retailers you’re building for." },
      partners: [ { kind: "Fashion house", gives: "Studio access and pilots" }, { kind: "Retailer", gives: "Pilots in stores and online" } ] },
    { slug: "immersive", name: "Immersive & XR", color: "#18c7c7", on: "#111111",
      line: "Founders building for experiences people step into: XR, spatial and live.",
      program: { status: "soon", about: "One-on-one, built around what you’re building, alongside the venues, agencies and audiences you’re building for." },
      partners: [ { kind: "Experiential agency", gives: "Live pilots" }, { kind: "Museum or venue", gives: "Space to test with real audiences" } ] }
  ];

  var EMAIL = "hello@creativeendeavors.xyz";
  var SECTIONS = [["/industries/", "Industries"], ["/programs/", "Programs"], ["/fund/", "Fund"], ["/events/", "Events"], ["/sign-in/", "Sign in"]];

  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }

  function header() {
    var here = location.pathname;
    var top = el("header", "top"), wrap = el("div", "wrap");
    var name = el("p", "name"), home = el("a", "", "Creative Endeavors"); home.href = "/"; name.appendChild(home);
    var nav = el("nav", "links"); nav.id = "links"; nav.setAttribute("aria-label", "Sections");
    SECTIONS.forEach(function (s) { var a = el("a", "", s[1]); a.href = s[0]; if (here.indexOf(s[0]) === 0) a.setAttribute("aria-current", "page"); nav.appendChild(a); });
    var dot = el("button", "dot"); dot.type = "button"; dot.setAttribute("aria-controls", "links"); dot.setAttribute("aria-expanded", "false"); dot.setAttribute("aria-label", "Open menu"); dot.appendChild(el("span"));
    dot.addEventListener("click", function () {
      var open = !nav.classList.contains("open"); nav.classList.toggle("open", open);
      dot.setAttribute("aria-expanded", String(open)); dot.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    wrap.append(name, nav, dot); top.appendChild(wrap);
    document.body.prepend(top);
    if (SAMPLE) {
      var p = el("div", "preview"), w = el("div", "wrap", "Preview: the programs and partners shown are examples, not announced yet.");
      p.appendChild(w); document.body.prepend(p);
    }
  }

  function footer() {
    var f = el("footer", "foot"), w = el("div", "wrap");
    w.appendChild(el("p", "epigraph", "“I can either spend my time designing the candle or I can spend my time designing the room that it sits in.” — Virgil Abloh"));
    var c = el("p", ""); c.append("© 2026 Creative Endeavors · ");
    var m = el("a", "", EMAIL); m.href = "mailto:" + EMAIL; c.appendChild(m);
    w.appendChild(c); f.appendChild(w); document.body.appendChild(f);
  }

  function industry(slug) { return PLATFORM.filter(function (i) { return i.slug === slug; })[0]; }

  // The big list of industries, used on the homepage and /industries/.
  function renderIndex(ul) {
    PLATFORM.forEach(function (i) {
      var li = el("li"), a = el("a"); a.href = "/industries/industry/?i=" + i.slug;
      a.style.setProperty("--c", i.color); a.style.setProperty("--on", i.on);
      a.append(el("span", "big", i.name),
        el("span", "meta", i.partners.length + " partners · " + (i.program.status === "open" ? "program open" : "program opening soon")));
      li.appendChild(a); ul.appendChild(li);
    });
  }

  function programCard(i, withName) {
    var c = i.program, d = el("article", "cohort");
    d.style.setProperty("--c", i.color);
    d.appendChild(el("span", "status" + (c.status === "open" ? " open" : ""), c.status === "open" ? "Applications open" : "Opening soon"));
    d.appendChild(el("h3", "", i.name + (withName ? "" : " program")));
    d.appendChild(el("p", "", c.about));
    d.appendChild(el("p", "facts", "One-on-one \u00B7 Apply anytime"));
    var go = el("a", "go", c.status === "open" ? "Apply" : "Get notified");
    go.href = withName ? "/industries/industry/?i=" + i.slug : "mailto:" + EMAIL + "?subject=" + encodeURIComponent((c.status === "open" ? "Apply: " : "Notify me: ") + i.name + " program");
    if (withName) go.textContent = "See " + i.name;
    d.appendChild(go);
    return d;
  }

  function partnerCard(p) {
    var d = el("article", "partner");
    d.appendChild(el("h3", "", p.kind));
    d.appendChild(el("p", "muted", p.gives));
    return d;
  }

  window.CEP = { data: PLATFORM, email: EMAIL, industry: industry, renderIndex: renderIndex, programCard: programCard, partnerCard: partnerCard, el: el };
  header(); footer();
})();
