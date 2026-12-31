/* 휴대폰 전용 화면(폭 720px 이하). PC 화면은 sections-a.js / sections-b.js 그대로.
   대표작 순서·사진·짧은 이름은 data.js의 featuredMobile에서 고칩니다. */
(function () {
  const h = React.createElement;
  const t = window.t;
  const PAGE = 8;
  // screen을 붙여야 PC에서 인쇄할 때 용지 폭 때문에 휴대폰 화면으로 바뀌지 않음
  const MQ = "screen and (max-width: 720px)";

  window.useIsMobile = function useIsMobile() {
    const [m, setM] = React.useState(function () { return window.matchMedia(MQ).matches; });
    React.useEffect(function () {
      const mq = window.matchMedia(MQ);
      const on = function () { if (!window.matchMedia("print").matches) setM(mq.matches); };
      on();
      mq.addEventListener("change", on);
      return function () { mq.removeEventListener("change", on); };
    }, []);
    return m;
  };

  function Head({ sec, lang }) {
    return h("div", { className: "m-head" },
      h("h2", null, t(sec.title, lang)),
      sec.sub && h("p", { className: "m-lead" }, t(sec.sub, lang)));
  }

  function reelItem(reel, lang) {
    if (!reel) return null;
    if (reel.video) return { id: "showreel", type: "video", url: t(reel.video, lang), poster: reel.poster, title: reel.label };
    return reel.youtubeId ? { id: "showreel", type: "youtube", youtubeId: reel.youtubeId, title: reel.label } : null;
  }

  function Hero({ data, lang, setLang, openLightbox }) {
    const hero = data.hero, reel = reelItem(hero.showreel, lang);
    return h("header", null,
      h("div", { className: "m-top" },
        h("span", null, t(data.meta.name, lang)),
        h("div", { className: "m-lang" }, ["ko", "en"].map(function (l) {
          return h("button", { key: l, className: lang === l ? "on" : "", "aria-pressed": lang === l, onClick: function () { setLang(l); } }, l.toUpperCase());
        }))
      ),
      h("div", { className: "m-hero" },
        h(window.HeroBackground, { bg: hero.backgroundMobile }),
        h("div", { className: "m-hero-copy" },
          h("p", null, t(data.meta.role, lang)),
          h("h1", null, t(hero.headline, lang)))
      ),
      h("div", { className: "m-intro" },
        h("p", null, t(hero.sub, lang)),
        h("div", { className: "m-btns" },
          reel && h("button", { className: "m-btn fill", onClick: function () { openLightbox([reel], 0); } }, lang === "ko" ? "전체 쇼릴 보기" : "Watch Showreel"),
          h("button", { className: "m-btn", onClick: function () { window.scrollToId("featured"); } }, t(hero.primaryCta, lang)))
      )
    );
  }

  // 위 화면은 고정, 스크롤하면 바로 아래 줄의 작품으로 장면이 바뀜
  function Featured({ data, lang, works, openLightbox, onStuck }) {
    const [on, setOn] = React.useState(0);
    const wrap = React.useRef(null), mon = React.useRef(null);
    const list = React.useMemo(function () {
      return (data.featuredMobile || []).map(function (f) {
        const w = works.find(function (x) { return x.id === f.id; });
        return w && { f: f, w: w };
      }).filter(Boolean);
    }, [data, works]);
    const items = list.map(function (x) { return x.w; });

    React.useEffect(function () {
      const sync = function () {
        if (!mon.current) return;
        const b = mon.current.getBoundingClientRect(), w = wrap.current.getBoundingClientRect();
        const stuck = b.top <= 1 && w.bottom > b.height;
        onStuck(stuck);
        if (!stuck) { if (b.top > 1) setOn(0); return; }
        const y = b.bottom + 60;
        const i = Array.from(wrap.current.querySelectorAll(".m-li")).findIndex(function (el) {
          const r = el.getBoundingClientRect(); return r.top <= y && r.bottom > y;
        });
        if (i >= 0) setOn(i);
      };
      sync();
      window.addEventListener("scroll", sync, { passive: true });
      return function () { window.removeEventListener("scroll", sync); };
    }, [list]);

    if (!list.length) return null;
    const cur = list[on];
    return h("section", { className: "m-feat", id: "featured" },
      h(Head, { sec: data.featuredSection, lang: lang }),
      h("div", { ref: wrap },
        h("div", { className: "m-mon", ref: mon },
          h("div", { className: "m-mon-img", onClick: function () { openLightbox(items, on); } }, list.map(function (x, i) {
            return h("img", { key: x.f.id, src: x.f.image, alt: "", loading: "lazy", decoding: "async", className: i === on ? "on" : "" });
          })),
          h("div", { className: "m-cap" },
            h("div", null, h("b", null, t(cur.f.name, lang)), h("span", null, t(cur.w.result, lang))),
            h("button", { onClick: function () { openLightbox(items, on); }, "aria-label": (lang === "ko" ? "재생: " : "Play: ") + t(cur.f.name, lang) }, lang === "ko" ? "재생" : "Play"))
        ),
        h("ol", { className: "m-rows" }, list.map(function (x, i) {
          return h("li", { key: x.f.id },
            h("button", { className: "m-li" + (i === on ? " on" : ""), onClick: function () { openLightbox(items, i); } },
              h("i", null, i + 1),
              h("span", null, h("b", null, t(x.f.name, lang)), h("span", null, t(x.w.result, lang)), h("span", null, t(x.w.role, lang)))));
        }))
      )
    );
  }

  function Works({ data, lang, works, openLightbox }) {
    const [filter, setFilter] = React.useState("all");
    const [limit, setLimit] = React.useState(PAGE);
    const inF = function (id) { return id === "all" ? works : works.filter(function (w) { return window.inFilter(w, id); }); };
    const filters = data.workFilters.filter(function (f) { return inF(f.id).length; });
    const list = React.useMemo(function () {
      return filter === "all"
        ? window.interleaveWorks(works, filters.map(function (f) { return f.id; }).filter(function (id) { return id !== "all"; }))
        : inF(filter);
    }, [works, filter]);
    const thumb = function (w) { return w.type === "youtube" ? window.ytThumb(w.youtubeId, "mqdefault") : (w.poster || w.url); };
    return h("section", { id: "work" },
      h(Head, { sec: data.workSection, lang: lang }),
      h("div", { className: "m-chips", role: "tablist", "aria-label": lang === "ko" ? "작업 분류" : "Work filter" },
        filters.map(function (f) {
          return h("button", {
            key: f.id, role: "tab", "aria-selected": filter === f.id, className: filter === f.id ? "on" : "",
            onClick: function () { setFilter(f.id); setLimit(PAGE); }
          }, h("span", null, t(f.label, lang)), h("small", null, inF(f.id).length));
        })),
      h("div", { className: "m-list" }, list.slice(0, limit).map(function (w, i) {
        return h("button", { key: w.id, className: "m-wk", onClick: function () { openLightbox(list, i); } },
          h("img", { src: thumb(w), alt: "", loading: "lazy", decoding: "async" }),
          h("span", null, h("b", null, t(w.title, lang) || w.filename || "Untitled"), h("span", null, t(w.catTitle, lang))));
      })),
      list.length > limit && h("button", { className: "m-more", onClick: function () { setLimit(limit + PAGE); } },
        (lang === "ko" ? "더 보기 " : "Load more ") + limit + " / " + list.length)
    );
  }

  function About({ data, lang }) {
    const [open, setOpen] = React.useState(false);
    const all = data.career.items, ko = lang === "ko";
    return h(React.Fragment, null,
      h("dl", { className: "m-stats" }, data.stats.map(function (s, i) {
        return h("div", { key: i }, h("dt", null, t(s.value, lang)), h("dd", null, t(s.label, lang)));
      })),
      h("section", { id: "capabilities" },
        h(Head, { sec: data.capabilitiesSection, lang: lang }),
        h("ul", { className: "m-lines" }, data.capabilities.map(function (c) {
          return h("li", { key: c.id }, h("b", null, t(c.title, lang)), h("p", null, t(c.body, lang)));
        })),
        h("div", { className: "m-links" },
          h("a", { href: "about.html" }, ko ? "소개 자세히 보기" : "More about me"),
          h("a", { href: "capabilities.html" }, ko ? "역량 자세히 보기" : "Capabilities in detail"))),
      h("section", { id: "career" },
        h(Head, { sec: data.career, lang: lang }),
        h("ol", { className: "m-lines m-car" }, all.filter(function (x) { return open || x.highlight; }).map(function (x) {
          return h("li", { key: x.id || x.title.ko }, h("b", null, t(x.title, lang)), h("time", null, t(x.year, lang)));
        })),
        h("button", {
          className: "m-more", "aria-expanded": open,
          onClick: function () { if (open) document.getElementById("career").scrollIntoView(); setOpen(!open); }
        }, open ? (ko ? "접기" : "Show less") : (ko ? "전체 경력 더보기 (" : "Show full career (") + all.length + (ko ? "건)" : ")")))
    );
  }

  function Contact({ data, lang, print }) {
    const email = data.meta.email, ko = lang === "ko";
    const copy = function () {
      if (navigator.clipboard) navigator.clipboard.writeText(email).then(function () { window.showToast(ko ? "이메일 주소를 복사했어요" : "Email copied"); }, function () {});
    };
    return h("section", { className: "m-contact", id: "contact" },
      h("h2", null, t(data.contact.title, lang)),
      h("p", { className: "m-lead" }, t(data.contact.sub, lang)),
      h("div", { className: "m-btns" },
        h("a", { className: "m-btn fill", href: "mailto:" + email }, t(data.contact.cta, lang)),
        h("a", { className: "m-btn", href: "card/" }, ko ? "명함 보기" : "Business card"),
        h("button", { className: "m-btn", onClick: copy }, ko ? "이메일 복사" : "Copy email"),
        h("button", { className: "m-btn", onClick: print }, t(data.hero.secondaryCta, lang)))
    );
  }

  function Bar({ lang, stuck }) {
    const [atEnd, setEnd] = React.useState(false);
    React.useEffect(function () {
      const io = new IntersectionObserver(function (e) { setEnd(e[e.length - 1].isIntersecting); });
      io.observe(document.getElementById("contact"));
      return function () { io.disconnect(); };
    }, []);
    return h("nav", { className: "m-bar" + (stuck || atEnd ? " off" : ""), "aria-label": lang === "ko" ? "바로 가기" : "Shortcuts" },
      h("button", { className: "m-btn", onClick: function () { window.scrollToId("featured"); } }, lang === "ko" ? "작품" : "Works"),
      h("button", { className: "m-btn fill", onClick: function () { window.scrollToId("contact"); } }, lang === "ko" ? "문의" : "Contact"));
  }

  window.MobileApp = function MobileApp(props) {
    const { data, lang } = props;
    const [stuck, setStuck] = React.useState(false);
    return h("div", { className: "m" },
      h(Hero, props),
      h("main", null,
        h(Featured, Object.assign({ onStuck: setStuck }, props)),
        h(Works, props),
        h(About, props),
        h(Contact, props)),
      h("footer", null, "© ", new Date().getFullYear(), " ", t(data.meta.name, lang), " · ", t(data.meta.location, lang)),
      h(Bar, { lang: lang, stuck: stuck }));
  };
})();
