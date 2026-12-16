/* Creative Endeavors platform: industries, their programs and brand partners, and the shared header and footer.
   Every page loads this file. To change an industry, program or partner, edit PLATFORM below.
   SAMPLE = true shows a grey line at the top of each page saying the programs and partners are examples;
   set it to false once the real ones are in. */
(function () {
  var SAMPLE = true;

  // Each program is one-to-one: built around one founder or company at a time.
  var PLATFORM = [
    { slug: "film-television", name: "Film & Television",
      line: "Filmmakers, studios and the people changing how stories get made and seen.",
      program: { status: "open", about: "For a filmmaker or studio with a project in motion. We shape the plan around you and bring in the people in film and TV who can move it." },
      partners: [ { kind: "Post-production house", gives: "Edit suites and color" }, { kind: "Independent studio", gives: "Development and pitching" }, { kind: "Streaming platform", gives: "Distribution and a showcase" } ] },
    { slug: "music", name: "Music",
      line: "Artists, producers and the people shaping what music sounds like next.",
      program: { status: "open", about: "For an artist, producer or music company ready for their next step. Built around what you're making, with the right label, studio and tool partners behind it." },
      partners: [ { kind: "Record label", gives: "A&R and release support" }, { kind: "Recording studio", gives: "Studio time" }, { kind: "Audio software company", gives: "Tools and engineers" } ] },
    { slug: "gaming", name: "Gaming",
      line: "Game makers, from first prototype to first players.",
      program: { status: "soon", about: "For a game studio or solo developer taking a game further. A plan built around your game, with studios and tool makers in your corner." },
      partners: [ { kind: "Game studio", gives: "Playtesting and design support" }, { kind: "Engine and tools company", gives: "Licenses and technical support" } ] },
    { slug: "ui-ux", name: "UI/UX & Product",
      line: "Designers and product builders shaping what people use every day.",
      program: { status: "open", about: "For a designer or product company growing what they've built. Shaped around your work, with product and design leaders alongside you." },
      partners: [ { kind: "Product company", gives: "Design leadership and real projects" }, { kind: "Design agency", gives: "Portfolio reviews and paid work" } ] },
    { slug: "fashion", name: "Fashion",
      line: "Designers and brands at the meeting point of culture and commerce.",
      program: { status: "soon", about: "For a designer or fashion brand building what's next. A plan around your label, with houses and retailers who can open doors." },
      partners: [ { kind: "Fashion house", gives: "Studio access and mentorship" }, { kind: "Retail brand", gives: "Space to show and sell" } ] },
    { slug: "immersive", name: "Immersive & XR",
      line: "Installations, XR and experiences you walk into.",
      program: { status: "soon", about: "For an artist or studio making spatial and live work. Built around your piece, with production and hardware partners to make it real." },
      partners: [ { kind: "Experiential agency", gives: "Production support" }, { kind: "Hardware company", gives: "Headsets, sensors and engineers" } ] }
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
      a.append(el("span", "big", i.name),
        el("span", "meta", i.partners.length + " partners · " + (i.program.status === "open" ? "program open" : "program opening soon")));
      li.appendChild(a); ul.appendChild(li);
    });
  }

  function programCard(i, withName) {
    var c = i.program, d = el("article", "cohort");
    d.appendChild(el("span", "status" + (c.status === "open" ? " open" : ""), c.status === "open" ? "Applications open" : "Opening soon"));
    d.appendChild(el("h3", "", i.name + (withName ? "" : " program")));
    d.appendChild(el("p", "", c.about));
    d.appendChild(el("p", "facts", "One-to-one \u00B7 Rolling applications"));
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
