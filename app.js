window.App = function App() {
  const h = React.createElement;
  const data = window.PORTFOLIO_DATA;
  const detectedLang = (navigator.language || "ko").toLowerCase().startsWith("ko") ? "ko" : "en";
  const [lang, setLang] = window.useStored("portfolio-lang", detectedLang);
  const [lightbox, setLightbox] = React.useState(null); // { list, index }
  const works = React.useMemo(function () { return window.collectWorks(data); }, [data]);

  React.useEffect(function () { window.applyTheme(data.theme); }, []);
  React.useEffect(function () { document.documentElement.lang = lang; }, [lang]);

  const openLightbox = React.useCallback(function (list, index) { setLightbox({ list: list, index: index }); }, []);

  // 휴대폰(720px 이하)은 mobile.js 화면. 프로필 다운로드(인쇄)는 휴대폰에서도 PC와 같은 문서로 나감
  const mobile = window.useIsMobile();
  const [printing, setPrinting] = React.useState(false);
  React.useEffect(function () {
    const on = function () { ReactDOM.flushSync(function () { setPrinting(true); }); };
    window.addEventListener("beforeprint", on);
    return function () { window.removeEventListener("beforeprint", on); };
  }, []);

  const desktop = (!mobile || printing) && h(React.Fragment, null,
    h(window.Nav, { lang: lang, setLang: setLang, data: data }),
    h("main", null,
      h(window.Hero, { data: data, lang: lang, openLightbox: openLightbox, noVideo: mobile }),
      h(window.Featured, { data: data, lang: lang, works: works, openLightbox: openLightbox }),
      h(window.WorkGrid, { data: data, lang: lang, works: works, openLightbox: openLightbox }),
      h(window.Capabilities, { data: data, lang: lang }),
      h(window.Contact, { data: data, lang: lang })
    ),
    h(window.Footer, { data: data, lang: lang })
  );

  return h(React.Fragment, null,
    mobile
      ? h(React.Fragment, null,
          h(window.MobileApp, { data: data, lang: lang, setLang: setLang, works: works, openLightbox: openLightbox, print: function () { window.print(); } }),
          printing && h("div", { className: "print-only" }, desktop))
      : desktop,
    lightbox && h(window.Lightbox, {
      list: lightbox.list,
      index: lightbox.index,
      lang: lang,
      onClose: function () { setLightbox(null); },
      onIndex: function (i) { setLightbox({ list: lightbox.list, index: i }); }
    })
  );
};

document.addEventListener("DOMContentLoaded", function () {
  const root = ReactDOM.createRoot(document.getElementById("root"));
  root.render(React.createElement(window.App));
});
