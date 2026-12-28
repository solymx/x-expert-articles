(function (global) {
  const STANCE_LABELS = {
    bullish: "偏多",
    bearish: "偏空",
    neutral: "中性／未表態",
    "偏多": "偏多",
    "偏空": "偏空",
    "中性": "中性／未表態",
    "未表態": "中性／未表態",
    "中性／未表態": "中性／未表態",
    "中性或未表態": "中性／未表態"
  };

  const STANCE_KEYS = {
    bullish: "bullish",
    bearish: "bearish",
    neutral: "neutral",
    "偏多": "bullish",
    "偏空": "bearish",
    "中性": "neutral",
    "未表態": "neutral",
    "中性／未表態": "neutral",
    "中性或未表態": "neutral"
  };

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function normalizeHandle(handle) {
    return String(handle || "").replace(/^@/, "").trim();
  }

  function stanceKey(stance) {
    return STANCE_KEYS[stance] || "";
  }

  function stanceLabel(stance) {
    return STANCE_LABELS[stance] || "中性／未表態";
  }

  function stanceClass(stance) {
    const key = stanceKey(stance) || "neutral";
    return "stance stance-" + key;
  }

  function parseTaipeiDate(iso) {
    if (!iso) return null;
    const date = new Date(iso);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  function taipeiDateKey(iso) {
    const date = parseTaipeiDate(iso);
    if (!date) return "";
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Taipei",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).format(date);
  }

  function formatTaipei(iso) {
    const date = parseTaipeiDate(iso);
    if (!date) return "時間未提供";
    const formatted = new Intl.DateTimeFormat("zh-TW", {
      timeZone: "Asia/Taipei",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    }).format(date);
    return formatted + "（台北時間）";
  }

  function formatTaipeiDate(iso) {
    const date = parseTaipeiDate(iso);
    if (!date) return "日期未提供";
    const formatted = new Intl.DateTimeFormat("zh-TW", {
      timeZone: "Asia/Taipei",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).format(date);
    return formatted + "（台北時間）";
  }

  function publishedTimeText(post) {
    if (post && post.timeNote) {
      return formatTaipeiDate(post.publishedAt) + " " + post.timeNote;
    }
    return formatTaipei(post && post.publishedAt);
  }

  function publishedTimeHtml(post) {
    if (post && post.timeNote) {
      return (
        "<span>" + escapeHtml(formatTaipeiDate(post.publishedAt)) + "</span>" +
        '<span class="time-note">' + escapeHtml(post.timeNote) + "</span>"
      );
    }
    return "<span>" + escapeHtml(formatTaipei(post && post.publishedAt)) + "</span>";
  }

  function tickerKey(ticker) {
    if (!ticker) return "";
    if (typeof ticker === "string") return ticker.trim();
    return String(ticker.code || ticker.name || "").trim();
  }

  function tickerLabel(ticker) {
    if (!ticker) return "";
    if (typeof ticker === "string") return ticker;
    const code = String(ticker.code || "").trim();
    const name = String(ticker.name || "").trim();
    if (code && name) return code + " " + name;
    return code || name;
  }

  function postTickers(post) {
    return Array.isArray(post.tickers) ? post.tickers : [];
  }

  async function loadJson(path) {
    const response = await fetch(path, { cache: "no-store" });
    if (!response.ok) {
      throw new Error("無法讀取 " + path);
    }
    const data = await response.json();
    if (!Array.isArray(data)) {
      throw new Error(path + " 必須是陣列");
    }
    return data;
  }

  async function loadCatalog() {
    const [experts, posts] = await Promise.all([
      loadJson("data/experts.json"),
      loadJson("data/posts.json")
    ]);
    return { experts: experts, posts: posts };
  }

  function catalogIsUndelivered(catalog) {
    return catalog.experts.length === 0 && catalog.posts.length === 0;
  }

  function showBanner(element, catalog, extraMessage) {
    if (!element) return;
    if (catalogIsUndelivered(catalog)) {
      element.hidden = false;
      element.innerHTML = "<strong>專家名單尚未交付</strong><p>目前沒有任何專家帳號、文章、貼文或立場資料。名單交付前，本站維持空白，不會放入示範內容。</p>";
      return;
    }
    if (catalog.experts.length && !catalog.posts.length) {
      element.hidden = false;
      element.innerHTML = "<strong>尚無已收錄文章</strong><p>專家名單已交付。文章與貼文資料尚未提供，本站不會自行撰寫或推測摘要、引述或立場。</p>";
      return;
    }
    if (extraMessage) {
      element.hidden = false;
      element.innerHTML = extraMessage;
      return;
    }
    element.hidden = true;
    element.innerHTML = "";
  }

  function uniqueExperts(catalog) {
    const seen = new Set();
    const experts = [];
    catalog.experts.forEach(function (expert) {
      const handle = normalizeHandle(expert.handle || expert.xHandle);
      const key = (handle || expert.name || "").toLowerCase();
      if (!key || seen.has(key)) return;
      seen.add(key);
      experts.push({
        name: expert.name || handle,
        handle: handle,
        profileUrl: expert.profileUrl || (handle ? "https://x.com/" + handle : ""),
        longformUrl: expert.longformUrl || "",
        longformNote: expert.longformNote || ""
      });
    });
    return experts;
  }

  function uniqueTickers(posts) {
    const map = new Map();
    posts.forEach(function (post) {
      postTickers(post).forEach(function (ticker) {
        const key = tickerKey(ticker);
        if (!key || map.has(key)) return;
        map.set(key, tickerLabel(ticker));
      });
    });
    return Array.from(map.entries())
      .map(function (entry) {
        return { key: entry[0], label: entry[1] };
      })
      .sort(function (a, b) {
        return a.label.localeCompare(b.label, "zh-Hant");
      });
  }

  function fillSelect(select, items, placeholder) {
    const current = select.value;
    select.innerHTML = "";
    const first = document.createElement("option");
    first.value = "";
    first.textContent = placeholder;
    select.appendChild(first);
    items.forEach(function (item) {
      const option = document.createElement("option");
      option.value = item.value;
      option.textContent = item.label;
      select.appendChild(option);
    });
    if (current && Array.from(select.options).some(function (option) { return option.value === current; })) {
      select.value = current;
    }
  }

  function renderStance(stance) {
    return '<span class="' + stanceClass(stance) + '">' + escapeHtml(stanceLabel(stance)) + "</span>";
  }

  function renderTickers(post) {
    const tickers = postTickers(post);
    if (!tickers.length) {
      return '<span class="muted">未標示台股標的</span>';
    }
    return tickers.map(function (ticker) {
      return '<span class="chip">' + escapeHtml(tickerLabel(ticker)) + "</span>";
    }).join("");
  }

  function publicOnlyLabel(value) {
    if (value === true) return "僅整理付費牆外的公開部分";
    if (value === false) return "整理範圍包含非公開或需付費內容";
    if (typeof value === "string" && value.trim()) return value;
    return "未註記是否僅整理公開部分";
  }

  function queryParam(name) {
    const search = window.location.search || "";
    const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
    const value = params.get(name);
    if (value) return value;
    const raw = search.startsWith("?") ? search.slice(1) : search;
    const parts = raw.split("&");
    for (let i = 0; i < parts.length; i += 1) {
      const part = parts[i];
      const eq = part.indexOf("=");
      const key = eq === -1 ? part : part.slice(0, eq);
      if (decodeURIComponent(key.replace(/\+/g, " ")) !== name) continue;
      const encoded = eq === -1 ? "" : part.slice(eq + 1);
      try {
        return decodeURIComponent(encoded.replace(/\+/g, " "));
      } catch (error) {
        return encoded;
      }
    }
    return "";
  }

  function findPostById(posts, id) {
    const wanted = String(id || "");
    if (!wanted) return null;
    const candidates = [wanted];
    try {
      const decoded = decodeURIComponent(wanted);
      if (decoded !== wanted) candidates.push(decoded);
    } catch (error) {
      // keep the raw id
    }
    return posts.find(function (item) {
      const itemId = String(item.id || "");
      return candidates.indexOf(itemId) !== -1;
    }) || null;
  }

  global.Site = {
    escapeHtml: escapeHtml,
    normalizeHandle: normalizeHandle,
    stanceKey: stanceKey,
    stanceLabel: stanceLabel,
    formatTaipei: formatTaipei,
    formatTaipeiDate: formatTaipeiDate,
    publishedTimeText: publishedTimeText,
    publishedTimeHtml: publishedTimeHtml,
    taipeiDateKey: taipeiDateKey,
    tickerKey: tickerKey,
    tickerLabel: tickerLabel,
    postTickers: postTickers,
    loadCatalog: loadCatalog,
    catalogIsUndelivered: catalogIsUndelivered,
    showBanner: showBanner,
    uniqueExperts: uniqueExperts,
    uniqueTickers: uniqueTickers,
    fillSelect: fillSelect,
    renderStance: renderStance,
    renderTickers: renderTickers,
    publicOnlyLabel: publicOnlyLabel,
    queryParam: queryParam,
    findPostById: findPostById
  };
})(window);
