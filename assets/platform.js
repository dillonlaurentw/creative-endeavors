/* Creative Endeavors platform: industries, their cohorts and brand partners, and the shared header and footer.
   Every page loads this file. To change an industry, cohort or partner, edit PLATFORM below.
   SAMPLE = true shows a grey line at the top of each page saying the cohorts and partners are examples;
   set it to false once the real ones are in. */
(function () {
  var SAMPLE = true;

  var PLATFORM = [
    {
      slug: "film-television", name: "Film & Television",
      line: "Story, production and post, with the tools changing how all three get made.",
      cohorts: [
        { name: "Film & TV Cohort", season: "Spring 2027", status: "open", length: "10 weeks", format: "In person and online",
          about: "Writers, directors, editors and VFX artists building their next project, with partner studios giving notes and access." }
      ],
      partners: [
        { kind: "Post-production house", gives: "Edit suites, colorists and a final-cut review" },
        { kind: "Independent studio", gives: "Development notes and a pitch session" },
        { kind: "Streaming platform", gives: "A brief for the cohort and a showcase" }
      ]
    },
    {
      slug: "music", name: "Music",
      line: "Artists, producers and the people building what music sounds like next.",
      cohorts: [
        { name: "Music Cohort", season: "Spring 2027", status: "open", length: "8 weeks", format: "In person and online",
          about: "Producers, artists and audio engineers making new work and new tools, with labels and studios in the room." },
        { name: "Music Tech Lab", season: "Fall 2027", status: "soon", length: "12 weeks", format: "In person",
          about: "For people building instruments, plugins and platforms for musicians." }
      ],
      partners: [
        { kind: "Record label", gives: "A&R sessions and a release brief" },
        { kind: "Recording studio", gives: "Studio time for every member" },
        { kind: "Audio software company", gives: "Tools, engineers and mentorship" }
      ]
    },
    {
      slug: "gaming", name: "Gaming",
      line: "Game designers, artists and engineers, from first prototype to first players.",
      cohorts: [
        { name: "Games Cohort", season: "Summer 2027", status: "soon", length: "12 weeks", format: "In person and online",
          about: "Small teams taking a prototype to a playable build, with feedback from partner studios every two weeks." }
      ],
      partners: [
        { kind: "Game studio", gives: "Playtests and design reviews" },
        { kind: "Engine and tools company", gives: "Licenses and technical mentors" }
      ]
    },
    {
      slug: "ui-ux", name: "UI/UX & Product",
      line: "Designers shaping the interfaces people use every day.",
      cohorts: [
        { name: "Product Design Cohort", season: "Spring 2027", status: "open", length: "8 weeks", format: "Online",
          about: "Designers working on real briefs from partner companies, with critique from their design teams." }
      ],
      partners: [
        { kind: "Product company", gives: "A live brief and a design-team critique" },
        { kind: "Design agency", gives: "Portfolio reviews and a paid project" }
      ]
    },
    {
      slug: "fashion", name: "Fashion",
      line: "Design, culture and commerce, and the technology underneath them.",
      cohorts: [
        { name: "Fashion & Technology Cohort", season: "Fall 2027", status: "soon", length: "10 weeks", format: "In person",
          about: "Designers and founders working on product, digital fashion and new ways to sell." }
      ],
      partners: [
        { kind: "Fashion house", gives: "Studio visits and a design brief" },
        { kind: "Retail brand", gives: "A pop-up space for the cohort's work" }
      ]
    },
    {
      slug: "immersive", name: "Immersive & XR",
      line: "Spatial, interactive and live work: installations, XR, and experiences you walk into.",
      cohorts: [
        { name: "Immersive Cohort", season: "Summer 2027", status: "soon", length: "10 weeks", format: "In person",
          about: "Artists and technologists building installations and XR pieces, ending in a public show." }
      ],
      partners: [
        { kind: "Experiential agency", gives: "Production support and a commission" },
        { kind: "Hardware company", gives: "Headsets, sensors and engineers" }
      ]
    }
  ];

  var EMAIL = "hello@creativeendeavors.xyz";
  var SECTIONS = [["/industries/", "Industries"], ["/cohorts/", "Cohorts"], ["/fund/", "Fund"], ["/events/", "Events"], ["/sign-in/", "Sign in"]];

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
      var p = el("div", "preview"), w = el("div", "wrap", "Preview: the cohorts and partners shown are examples, not announced programs.");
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
  function openCount(i) { return i.cohorts.filter(function (c) { return c.status === "open"; }).length; }

  // The big list of industries, used on the homepage and /industries/.
  function renderIndex(ul) {
    PLATFORM.forEach(function (i) {
      var li = el("li"), a = el("a"); a.href = "/industries/industry/?i=" + i.slug;
      var n = openCount(i);
      a.append(el("span", "big", i.name),
        el("span", "meta", i.partners.length + " partners · " + (n ? n + " cohort open" : "cohort coming soon")));
      li.appendChild(a); ul.appendChild(li);
    });
  }

  function cohortCard(c, ind) {
    var d = el("article", "cohort");
    d.appendChild(el("span", "status" + (c.status === "open" ? " open" : ""), c.status === "open" ? "Applications open" : "Opening soon"));
    if (ind) { var t = el("p", "tag"); var a = el("a", "", ind.name); a.href = "/industries/industry/?i=" + ind.slug; t.appendChild(a); t.style.margin = "0 0 6px"; d.appendChild(t); }
    d.appendChild(el("h3", "", c.name + ", " + c.season));
    d.appendChild(el("p", "", c.about));
    d.appendChild(el("p", "facts", c.length + " · " + c.format));
    var go = el("a", "go", c.status === "open" ? "Apply" : "Get notified");
    go.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent((c.status === "open" ? "Apply: " : "Notify me: ") + c.name + ", " + c.season);
    d.appendChild(go);
    return d;
  }

  function partnerCard(p) {
    var d = el("article", "partner");
    d.appendChild(el("h3", "", p.kind));
    d.appendChild(el("p", "muted", p.gives));
    return d;
  }

  window.CEP = { data: PLATFORM, email: EMAIL, industry: industry, renderIndex: renderIndex, cohortCard: cohortCard, partnerCard: partnerCard, el: el };
  header(); footer();
})();
