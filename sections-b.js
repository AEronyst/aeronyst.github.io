(function () {
  const h = React.createElement;
  const t = window.t;
  const PAGE = 12;

  window.WorkGrid = function WorkGrid({ data, lang, works, openLightbox }) {
    const [filter, setFilter] = React.useState("all");
    const [limit, setLimit] = React.useState(PAGE);

    const filters = (data.workFilters || []).filter(function (f) {
      return f.id === "all" || works.some(function (w) { return window.inFilter(w, f.id); });
    });
    const active = filters.some(function (f) { return f.id === filter; }) ? filter : "all";
    const list = React.useMemo(function () {
      if (active === "all") {
        return window.interleaveWorks(works, filters.map(function (f) { return f.id; }).filter(function (id) { return id !== "all"; }));
      }
      return works.filter(function (w) { return window.inFilter(w, active); });
    }, [works, active]);
    const shown = list.slice(0, limit);

    const pick = function (id) { setFilter(id); setLimit(PAGE); };

    return h("section", { className: "section section--alt", id: "work" },
      h("div", { className: "container" },
        h(window.SectionHead, { num: "02", label: lang === "ko" ? "전체 작업" : "All Works", title: data.workSection.title, sub: data.workSection.sub, lang: lang }),
        h("div", { className: "filter-tabs", role: "tablist", "aria-label": lang === "ko" ? "작업 분류" : "Work filter" },
          filters.map(function (f) {
            const count = f.id === "all" ? works.length : works.filter(function (w) { return window.inFilter(w, f.id); }).length;
            return h("button", {
              key: f.id, role: "tab", "aria-selected": active === f.id,
              className: "filter-tab" + (active === f.id ? " is-active" : ""),
              onClick: function () { pick(f.id); }
            }, t(f.label, lang), h("span", { className: "filter-count" }, count));
          })
        ),
        h("div", { className: "work-grid", key: active },
          shown.map(function (it, i) {
            const result = t(it.result, lang);
            return h("article", { key: it.id, className: "work-card" },
              h("button", { className: "work-media", onClick: function () { openLightbox(list, i); }, "aria-label": t(it.title, lang) },
                h(window.WorkThumb, { item: it, lang: lang }),
                it.type === "image"
                  ? h("span", { className: "media-chip" }, /\.gif$/i.test(it.url || "") ? "3D · GIF" : (lang === "ko" ? "이미지" : "Image"))
                  : h(window.PlayIcon, null),
                result && h("span", { className: "result-badge" }, result)
              ),
              h("div", { className: "work-body" },
                h("p", { className: "work-cat" }, t(it.catTitle, lang)),
                h("h3", { className: "work-title" }, t(it.title, lang) || it.filename || "Untitled"),
                h(window.RoleTags, { item: it, lang: lang })
              )
            );
          })
        ),
        list.length > limit && h("div", { className: "more-row" },
          h("button", { className: "btn btn--outline", onClick: function () { setLimit(limit + PAGE); } },
            lang === "ko" ? "더 보기" : "Load more",
            h("span", { className: "more-count" }, shown.length, " / ", list.length))
        )
      )
    );
  };

  // 단일 라이트박스 — 클릭한 작업의 iframe/원본만 이때 생성
  window.Lightbox = function Lightbox({ list, index, lang, onClose, onIndex }) {
    const item = list[index];
    const total = list.length;
    const closeRef = React.useRef(null);
    const prev = function () { onIndex((index - 1 + total) % total); };
    const next = function () { onIndex((index + 1) % total); };

    React.useEffect(function () {
      const onKey = function (e) {
        if (e.key === "Escape") onClose();
        else if (e.key === "ArrowLeft" && total > 1) prev();
        else if (e.key === "ArrowRight" && total > 1) next();
      };
      document.addEventListener("keydown", onKey);
      return function () { document.removeEventListener("keydown", onKey); };
    });

    React.useEffect(function () {
      const lastFocus = document.activeElement;
      document.body.classList.add("is-locked");
      if (closeRef.current) closeRef.current.focus();
      return function () {
        document.body.classList.remove("is-locked");
        if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
      };
    }, []);

    if (!item) return null;
    const title = t(item.title, lang) || item.filename || "";
    const result = t(item.result, lang);

    let media;
    if (item.type === "youtube") {
      media = h("iframe", {
        key: item.youtubeId + "-" + lang,
        src: window.ytEmbedUrl(item.youtubeId, lang),
        title: title || "YouTube video player",
        allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen",
        allowFullScreen: true,
        referrerPolicy: "strict-origin-when-cross-origin"
      });
    } else if (item.type === "video") {
      media = h("video", { key: item.url, src: item.url, controls: true, autoPlay: true, playsInline: true });
    } else {
      media = h("img", { key: item.url, src: item.url, alt: title, className: "lb-img" });
    }

    return h("div", { className: "lb-overlay", onClick: onClose, role: "dialog", "aria-modal": true, "aria-label": title },
      h("div", { className: "lb-dialog", onClick: function (e) { e.stopPropagation(); } },
        h("div", { className: "lb-topbar" },
          h("span", { className: "lb-counter" }, total > 1 ? (index + 1) + " / " + total : ""),
          h("button", { ref: closeRef, className: "lb-close", onClick: onClose, "aria-label": lang === "ko" ? "닫기" : "Close" }, "✕")
        ),
        h("div", { className: "lb-media" + (item.type === "image" ? " lb-media--image" : "") }, media),
        h("div", { className: "lb-info" },
          h("div", { className: "lb-text" },
            h("p", { className: "work-cat" }, t(item.catTitle, lang)),
            h("h3", { className: "lb-title" }, title),
            (result || t(item.role, lang)) && h("div", { className: "lb-meta" },
              result && h("span", { className: "result-badge result-badge--inline" }, result),
              h(window.RoleTags, { item: item, lang: lang })
            )
          ),
          item.type === "youtube" && h("a", {
            className: "lb-yt", href: "https://www.youtube.com/watch?v=" + item.youtubeId,
            target: "_blank", rel: "noopener noreferrer"
          }, "YouTube ↗")
        ),
        total > 1 && h(React.Fragment, null,
          h("button", { className: "lb-nav lb-nav--prev", onClick: prev, "aria-label": lang === "ko" ? "이전" : "Previous" }, "‹"),
          h("button", { className: "lb-nav lb-nav--next", onClick: next, "aria-label": lang === "ko" ? "다음" : "Next" }, "›")
        )
      )
    );
  };

  window.Capabilities = function Capabilities({ data, lang }) {
    return h("section", { className: "section", id: "capabilities" },
      h("div", { className: "container" },
        h(window.SectionHead, { num: "03", label: lang === "ko" ? "역량 · 경력" : "Capabilities · Career", title: data.capabilitiesSection.title, lang: lang }),
        h("div", { className: "about-row" },
          h("p", { className: "about-body" }, t(data.about.body, lang)),
          h("div", { className: "about-links" },
            h("a", { href: "about.html", className: "text-link" }, lang === "ko" ? "소개 자세히 보기" : "More about me", " →"),
            h("a", { href: "capabilities.html", className: "text-link" }, lang === "ko" ? "역량 자세히 보기" : "Capabilities in detail", " →")
          )
        ),
        h("h3", { className: "sub-title" }, t(data.capabilitiesSection.sub, lang)),
        h("div", { className: "cap-grid" },
          data.capabilities.map(function (c, i) {
            return h("div", { key: c.id, className: "cap-card" },
              h("span", { className: "cap-num" }, String(i + 1).padStart(2, "0")),
              h("h4", { className: "cap-title" }, t(c.title, lang)),
              h("p", { className: "cap-body" }, t(c.body, lang))
            );
          })
        ),
        h(window.Career, { data: data, lang: lang })
      )
    );
  };

  function CareerRow({ it, lang }) {
    return h("li", { className: "career-row" + (it.highlight ? " career-row--key" : "") },
      h("span", { className: "career-year" }, t(it.year, lang)),
      h("div", { className: "career-content" },
        h("p", { className: "career-title" }, t(it.title, lang)),
        h("p", { className: "career-body" }, t(it.body, lang))
      ),
      it.badge ? h("span", { className: "career-badge" }, t(it.badge, lang)) : h("span", null)
    );
  }

  window.Career = function Career({ data, lang }) {
    const [open, setOpen] = React.useState(false);
    const items = data.career.items || [];
    const key = items.filter(function (it) { return it.highlight; });
    const rest = items.filter(function (it) { return !it.highlight; });
    const top = key.length ? key : items.slice(0, 8);
    const more = key.length ? rest : items.slice(8);

    return h("div", { className: "career", id: "career" },
      h("div", { className: "career-head" },
        h("h3", { className: "sub-title" }, lang === "ko" ? "주요 경력" : "Key Career"),
        h("span", { className: "career-range" }, t(data.career.sub, lang))
      ),
      h("ol", { className: "career-list" },
        top.map(function (it, i) { return h(CareerRow, { key: "k" + i, it: it, lang: lang }); })
      ),
      more.length > 0 && h(React.Fragment, null,
        h("div", { className: "career-more" + (open ? " is-open" : ""), "aria-hidden": !open },
          h("div", { className: "career-more-inner" },
            h("p", { className: "career-more-label" }, lang === "ko" ? "그 외 경력" : "More"),
            h("ol", { className: "career-list" },
              more.map(function (it, i) { return h(CareerRow, { key: "m" + i, it: it, lang: lang }); })
            )
          )
        ),
        h("div", { className: "more-row" },
          h("button", {
            className: "btn btn--outline", "aria-expanded": open,
            onClick: function () {
              if (open) document.getElementById("career").scrollIntoView({ behavior: "smooth", block: "start" });
              setOpen(!open);
            }
          },
            open
              ? (lang === "ko" ? "접기" : "Show less")
              : (lang === "ko" ? "전체 경력 더보기 (" + items.length + "건)" : "Show full career (" + items.length + ")"),
            h("span", { className: "chev" + (open ? " chev--up" : "") }, "⌄"))
        )
      )
    );
  };

  window.Contact = function Contact({ data, lang }) {
    const email = data.meta.email;
    const copy = function () {
      const done = function () { window.showToast(lang === "ko" ? "이메일 주소를 복사했어요" : "Email copied"); };
      if (navigator.clipboard) navigator.clipboard.writeText(email).then(done, function () {});
    };
    return h("section", { className: "contact", id: "contact" },
      h("div", { className: "container" },
        h("p", { className: "eyebrow" }, "04 · ", lang === "ko" ? "문의" : "Contact"),
        h("h2", { className: "contact-title" }, t(data.contact.title, lang)),
        h("p", { className: "contact-sub" }, t(data.contact.sub, lang)),
        h("div", { className: "cta-row" },
          h("a", { className: "btn btn--primary", href: "mailto:" + email }, t(data.contact.cta, lang), " →"),
          h("button", { className: "btn btn--outline", onClick: copy }, email)
        )
      )
    );
  };

  window.Footer = function Footer({ data, lang }) {
    return h("footer", { className: "footer" },
      h("div", { className: "container footer-inner" },
        h("span", null, "© ", new Date().getFullYear(), " ", t(data.meta.name, lang), " · ", t(data.meta.location, lang)),
        h("a", { href: "mailto:" + data.meta.email }, data.meta.email)
      )
    );
  };
})();
