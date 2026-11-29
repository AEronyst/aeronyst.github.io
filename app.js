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

  return h(React.Fragment, null,
    h(window.Nav, { lang: lang, setLang: setLang, data: data }),
    h("main", null,
      h(window.Hero, { data: data, lang: lang, openLightbox: openLightbox }),
      h(window.Featured, { data: data, lang: lang, works: works, openLightbox: openLightbox }),
      h(window.WorkGrid, { data: data, lang: lang, works: works, openLightbox: openLightbox }),
      h(window.Capabilities, { data: data, lang: lang }),
      h(window.Contact, { data: data, lang: lang })
    ),
    h(window.Footer, { data: data, lang: lang }),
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
