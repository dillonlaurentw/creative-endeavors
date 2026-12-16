/* Creative Endeavors platform: industries, their programs and brand partners, and the shared header and footer.
   Every page loads this file. To change an industry, program or partner, edit PLATFORM below.
   SAMPLE = true shows a grey line at the top of each page saying the programs and partners are examples;
   set it to false once the real ones are in. */
(function () {
  var SAMPLE = true;

  // Programs are one-on-one, for someone building a product: an app, a tool, a platform, a game, hardware.
  // Programs and the Fund are separate: nobody needs one to apply for the other.
  // color is the industry's own color (hover on the big list, its page's top band); on is the text color on it.
  var PLATFORM = [
    { slug: "film-television", name: "Film & Television", color: "#ff5a36", on: "#111111",
      line: "The tech behind how film and TV get made and watched.",
      program: { status: "open", about: "Building a production tool, a VFX pipeline, a new way to watch? We’ll help you build it, one-on-one, with tech companies from film and TV in your corner." },
      partners: [ { kind: "Streaming platform", gives: "Product mentors" }, { kind: "VFX software company", gives: "Software and engineers" }, { kind: "Camera and hardware company", gives: "Gear and technical help" } ] },
    { slug: "music", name: "Music", color: "#7b5cff", on: "#ffffff",
      line: "Apps, plugins and platforms for how music gets made and heard.",
      program: { status: "open", about: "Building a plugin, an app, a platform for artists or fans? We’ll help you build it, one-on-one, with music tech companies in your corner." },
      partners: [ { kind: "Streaming service", gives: "Product mentors" }, { kind: "Audio software company", gives: "Tools and engineers" }, { kind: "Music tech startup", gives: "Founder mentorship" } ] },
    { slug: "gaming", name: "Gaming", color: "#2fd06b", on: "#111111",
      line: "Games, and the engines and tools behind them.",
      program: { status: "soon", about: "Building a game, or the tech games are built with? We’ll help you build it, one-on-one, with game companies in your corner." },
      partners: [ { kind: "Game engine company", gives: "Licenses and technical help" }, { kind: "Game studio", gives: "Playtesting and feedback" } ] },
    { slug: "ui-ux", name: "UI/UX & Product", color: "#2f6bff", on: "#ffffff",
      line: "Apps and interfaces people actually want to use.",
      program: { status: "open", about: "Building an app or a product people use every day? We’ll help you build it, one-on-one, with product and design teams in your corner." },
      partners: [ { kind: "Design software company", gives: "Tools and design mentors" }, { kind: "Product company", gives: "Product mentorship" } ] },
    { slug: "fashion", name: "Fashion", color: "#ff5fa8", on: "#111111",
      line: "Fashion tech: digital fashion, wearables and new ways to shop.",
      program: { status: "soon", about: "Building wearables, digital fashion or a new way to shop? We’ll help you build it, one-on-one, with fashion tech companies in your corner." },
      partners: [ { kind: "Fashion tech company", gives: "Mentors and pilots" }, { kind: "E-commerce platform", gives: "Tools and launch help" } ] },
    { slug: "immersive", name: "Immersive & XR", color: "#18c7c7", on: "#111111",
      line: "XR, spatial and interactive tech.",
      program: { status: "soon", about: "Building for XR, spatial or interactive? We’ll help you build it, one-on-one, with hardware and software companies in your corner." },
      partners: [ { kind: "XR hardware company", gives: "Headsets, dev kits and engineers" }, { kind: "Creative software company", gives: "Tools and technical help" } ] }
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
