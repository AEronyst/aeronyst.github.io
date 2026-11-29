(function () {
  const h = React.createElement;
  const t = window.t;

  const NAV_LINKS = [
    { id: "featured", ko: "대표작", en: "Featured" },
    { id: "work", ko: "전체 작업", en: "All Works" },
    { id: "capabilities", ko: "역량·경력", en: "Career" },
    { id: "contact", ko: "문의", en: "Contact" }
  ];

  window.PlayIcon = function PlayIcon({ size }) {
    return h("span", { className: "play-btn" + (size === "lg" ? " play-btn--lg" : ""), "aria-hidden": true },
      h("svg", { viewBox: "0 0 24 24", width: "100%", height: "100%" },
        h("path", { d: "M8 5.5v13a.6.6 0 0 0 .9.5l10.2-6.5a.6.6 0 0 0 0-1L8.9 5a.6.6 0 0 0-.9.5z", fill: "currentColor" })
      )
    );
  };

  // 작업 썸네일 — 가벼운 이미지만 로드. hi=true면 maxresdefault 시도 후 hqdefault로 폴백
  window.WorkThumb = function WorkThumb({ item, lang, hi, eager }) {
    const alt = t(item.title, lang) || item.filename || "";
    let src;
    if (item.type === "youtube") src = window.ytThumb(item.youtubeId, hi ? "maxresdefault" : "hqdefault");
    else if (item.type === "image") src = item.poster || item.url;
    if (!src) return h("div", { className: "thumb-fallback" });

    const fallback = function (e) {
      const img = e.currentTarget;
      if (item.type === "youtube" && img.src.indexOf("maxresdefault") !== -1) {
        img.src = window.ytThumb(item.youtubeId, "hqdefault");
      }
    };
    return h("img", {
      src: src, alt: alt,
      loading: eager ? "eager" : "lazy",
      decoding: "async",
      onError: fallback,
      // maxresdefault가 없으면 YouTube가 120×90 회색 이미지를 주는 경우가 있어 폴백
      onLoad: function (e) { if (hi && e.currentTarget.naturalWidth <= 120) fallback(e); }
    });
  };

  window.Nav = function Nav({ lang, setLang, data }) {
    const [active, setActive] = React.useState(null);
    const [scrolled, setScrolled] = React.useState(false);

    React.useEffect(function () {
      const onScroll = function () { setScrolled(window.scrollY > 8); };
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });

      let io;
      if ("IntersectionObserver" in window) {
        io = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) { if (en.isIntersecting) setActive(en.target.id); });
        }, { rootMargin: "-45% 0px -50% 0px" });
        NAV_LINKS.forEach(function (l) { const el = document.getElementById(l.id); if (el) io.observe(el); });
      }
      return function () { window.removeEventListener("scroll", onScroll); if (io) io.disconnect(); };
    }, []);

    return h("nav", { className: "nav" + (scrolled ? " nav--scrolled" : "") },
      h("div", { className: "nav-inner" },
        h("button", { className: "nav-brand", onClick: function () { window.scrollTo({ top: 0, behavior: "smooth" }); } },
          t(data.meta.name, lang)),
        h("div", { className: "nav-links" },
          NAV_LINKS.map(function (l) {
            return h("button", {
              key: l.id,
              className: "nav-link" + (active === l.id ? " is-active" : ""),
              onClick: function () { window.scrollToId(l.id); }
            }, l[lang]);
          })
        ),
        h(window.LangToggle, { lang: lang, setLang: setLang })
      )
    );
  };

  window.Showreel = function Showreel({ reel, lang }) {
    const [playing, setPlaying] = React.useState(false);
    const id = reel && reel.youtubeId;
    if (!id) return null;
    const label = t(reel.label, lang);
    return h("div", { className: "showreel" },
      playing
        ? h("iframe", {
            src: window.ytEmbedUrl(id, lang),
            title: label || "Showreel",
            allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen",
            allowFullScreen: true,
            referrerPolicy: "strict-origin-when-cross-origin"
          })
        : h("button", { className: "showreel-poster", onClick: function () { setPlaying(true); }, "aria-label": (lang === "ko" ? "쇼릴 재생" : "Play showreel") },
            h(window.WorkThumb, { item: { type: "youtube", youtubeId: id, title: reel.label }, lang: lang, hi: true, eager: true }),
            h("span", { className: "showreel-shade" }),
            h(window.PlayIcon, { size: "lg" }),
            h("span", { className: "showreel-label" }, label)
          )
    );
  };

  window.Hero = function Hero({ data, lang }) {
    const hero = data.hero;
    return h("header", { className: "hero" },
      h("div", { className: "container" },
        h("div", { className: "hero-grid" },
          h("div", { className: "hero-copy" },
            h("p", { className: "eyebrow" }, t(data.meta.name, lang), " · ", t(data.meta.role, lang)),
            h("h1", { className: "hero-title" }, t(hero.headline, lang)),
            h("p", { className: "hero-lede" }, t(hero.sub, lang)),
            h("div", { className: "cta-row" },
              h("button", { className: "btn btn--primary", onClick: function () { window.scrollToId("featured"); } },
                t(hero.primaryCta, lang), " →"),
              h("button", { className: "btn btn--ghost", onClick: function () { window.print(); } },
                t(hero.secondaryCta, lang), " ↗")
            )
          ),
          h(window.Showreel, { reel: hero.showreel, lang: lang })
        ),
        h("dl", { className: "stats" },
          data.stats.map(function (s, i) {
            return h("div", { key: i, className: "stat" },
              h("dt", { className: "stat-value" }, t(s.value, lang)),
              h("dd", { className: "stat-label" }, t(s.label, lang))
            );
          })
        )
      )
    );
  };

  window.SectionHead = function SectionHead({ num, label, title, sub, lang }) {
    return h("div", { className: "section-head" },
      h("p", { className: "eyebrow" }, num, " — ", label),
      h("h2", { className: "section-title" }, t(title, lang)),
      sub && h("p", { className: "section-sub" }, t(sub, lang))
    );
  };

  window.RoleTags = function RoleTags({ item, lang }) {
    const roles = window.splitRoles(t(item.role, lang));
    if (!roles.length) return null;
    return h("ul", { className: "role-tags" },
      roles.map(function (r) { return h("li", { key: r }, r); })
    );
  };

  window.Featured = function Featured({ data, lang, works, openLightbox }) {
    const list = React.useMemo(function () {
      const byId = {};
      works.forEach(function (w) { byId[w.id] = w; });
      return (data.featured || []).map(function (id) { return byId[id]; }).filter(Boolean);
    }, [data, works]);
    if (!list.length) return null;

    return h("section", { className: "section", id: "featured" },
      h("div", { className: "container" },
        h(window.SectionHead, { num: "01", label: lang === "ko" ? "대표작" : "Featured", title: data.featuredSection.title, sub: data.featuredSection.sub, lang: lang }),
        h("div", { className: "featured-grid" },
          list.map(function (it, i) {
            const result = t(it.result, lang);
            return h("article", { key: it.id, className: "feat-card" },
              h("button", { className: "feat-media", onClick: function () { openLightbox(list, i); }, "aria-label": t(it.title, lang) },
                h(window.WorkThumb, { item: it, lang: lang, hi: i < 2 }),
                h(window.PlayIcon, null),
                result && h("span", { className: "result-badge" }, result)
              ),
              h("div", { className: "feat-body" },
                h("p", { className: "feat-cat" }, t(it.catTitle, lang)),
                h("h3", { className: "feat-title" },
                  h("button", { onClick: function () { openLightbox(list, i); } }, t(it.title, lang))),
                h(window.RoleTags, { item: it, lang: lang })
              )
            );
          })
        )
      )
    );
  };
})();
