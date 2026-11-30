window.KRW_PER_USD = 1100;

window.formatUsd = function formatUsd(usd) {
  if (!isFinite(usd) || usd <= 0) return "";
  if (usd >= 1_000_000) {
    const m = usd / 1_000_000;
    return "$" + (m >= 10 ? Math.round(m) : m.toFixed(1).replace(/\.0$/, "")) + "M";
  }
  if (usd >= 1_000) {
    const k = usd / 1_000;
    return "$" + (k >= 10 ? Math.round(k) : k.toFixed(1).replace(/\.0$/, "")) + "K";
  }
  return "$" + Math.round(usd);
};

window.localizeAmount = function localizeAmount(text, lang) {
  if (lang !== "en" || !text || typeof text !== "string") return text;
  const rate = window.KRW_PER_USD || 1100;
  let s = text;
  s = s.replace(/(\d+(?:[.,]\d+)?)\s*억\s*원?/g, (_, n) => {
    const krw = parseFloat(n.replace(/,/g, "")) * 100_000_000;
    return window.formatUsd(krw / rate);
  });
  s = s.replace(/(\d+(?:,\d{3})*(?:\.\d+)?)\s*만\s*원?/g, (_, n) => {
    const krw = parseFloat(n.replace(/,/g, "")) * 10_000;
    return window.formatUsd(krw / rate);
  });
  s = s.replace(/₩\s*(\d+(?:[.,]\d+)?)\s*M/gi, (_, n) => {
    const krw = parseFloat(n.replace(/,/g, "")) * 1_000_000;
    return window.formatUsd(krw / rate);
  });
  s = s.replace(/₩\s*(\d+(?:[.,]\d+)?)\s*K/gi, (_, n) => {
    const krw = parseFloat(n.replace(/,/g, "")) * 1_000;
    return window.formatUsd(krw / rate);
  });
  s = s.replace(/₩\s*(\d{1,3}(?:,\d{3})+|\d+)/g, (_, n) => {
    const krw = parseFloat(n.replace(/,/g, ""));
    return window.formatUsd(krw / rate);
  });
  return s;
};

window.t = function t(field, lang) {
  if (field == null) return "";
  if (typeof field === "string") return window.localizeAmount(field, lang);
  const raw = field[lang] != null ? field[lang] : (field.ko != null ? field.ko : (field.en != null ? field.en : ""));
  return window.localizeAmount(raw, lang);
};

window.useStored = function useStored(key, initial) {
  const [v, setV] = React.useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw != null ? JSON.parse(raw) : initial;
    } catch (e) { return initial; }
  });
  React.useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {}
  }, [key, v]);
  return [v, setV];
};

window.applyTheme = function applyTheme(theme) {
  const r = document.documentElement.style;
  if (theme.accent) r.setProperty("--accent", theme.accent);
  if (theme.radius != null) r.setProperty("--radius", theme.radius + "px");
  if (theme.fontScale != null) r.setProperty("--font-scale", String(theme.fontScale));
  if (theme.sectionSpacing != null) r.setProperty("--section-spacing", String(theme.sectionSpacing));
};

window.showToast = function showToast(msg) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(window.__toastT);
  window.__toastT = setTimeout(function () { el.classList.remove("show"); }, 1800);
};

window.scrollToId = function scrollToId(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
};

window.parseYouTubeId = function parseYouTubeId(url) {
  if (!url) return null;
  const s = url.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(s)) return s;
  const m = s.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|v\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  return m ? m[1] : null;
};

window.ytThumb = function ytThumb(id, size) {
  return "https://i.ytimg.com/vi/" + id + "/" + (size || "hqdefault") + ".jpg";
};

window.ytEmbedUrl = function ytEmbedUrl(id, lang) {
  const en = lang === "en";
  return "https://www.youtube.com/embed/" + id +
    "?autoplay=1&rel=0&playsinline=1&hl=" + (en ? "en-US" : "ko-KR") +
    "&gl=" + (en ? "US" : "KR") + "&cc_lang_pref=" + lang;
};

// categories → 필터·카테고리 정보가 붙은 단일 작업 목록
window.collectWorks = function collectWorks(data) {
  const out = [];
  (data.categories || []).forEach(function (c) {
    (c.items || []).forEach(function (it) {
      if (it.type === "youtube" && !it.youtubeId) return;
      const cf = c.filters || [c.filter || "all"];   // 카테고리 단위 다중 분류(첫 값이 기본)
      const fs = cf.concat(it.alsoIn || []).filter(function (x, i, a) { return a.indexOf(x) === i; });
      out.push(Object.assign({}, it, { filter: cf[0], filters: fs, catTitle: it.catTitle || c.title }));
    });
  });
  return out;
};

// 해당 필터 탭에 보일 작업인지(기본 분류 + alsoIn)
window.inFilter = function inFilter(w, id) { return (w.filters || [w.filter]).indexOf(id) !== -1; };

// "기획·연출·촬영" → ["기획", "연출", "촬영"]
window.splitRoles = function splitRoles(text) {
  if (!text) return [];
  return text.split(/[·,\/]/).map(function (s) { return s.trim(); }).filter(Boolean);
};

// 「전체」 탭용 — 필터 순서대로 한 개씩 번갈아 꺼내 고르게 섞음 (각 분야 안의 순서는 유지)
window.interleaveWorks = function interleaveWorks(works, filterIds) {
  const buckets = filterIds.map(function (id) { return works.filter(function (w) { return w.filter === id; }); });
  const rest = works.filter(function (w) { return filterIds.indexOf(w.filter) === -1; });
  const out = [];
  for (let i = 0; buckets.some(function (b) { return i < b.length; }); i++) {
    buckets.forEach(function (b) { if (i < b.length) out.push(b[i]); });
  }
  return out.concat(rest);
};
