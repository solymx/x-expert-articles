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

  const GRADE_LABELS = {
    A: "A 級：身分經第三方查證",
    B: "B 級觀察：匿名或本人自述"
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

  const COMPANY_ALIASES = {
    "google": "google",
    "alphabet／google": "google",
    "alphabet/google": "google",
    "台積電": "tsmc",
    "台積電（提及 tsmc japan）": "tsmc",
    "台積電（提及熊本廠）": "tsmc",
    "世芯-ky": "alchip",
    "世芯-ky（alchip）": "alchip",
    "瑞昱": "realtek",
    "瑞昱 realtek": "realtek",
    "microsoft": "microsoft",
    "microsoft（azure）": "microsoft",
    "cxmt": "cxmt",
    "長鑫存儲 cxmt": "cxmt",
    "lattice": "lattice",
    "lattice semiconductor": "lattice",
    "lattice（作者提及為另一關注的 pqc 公司）": "lattice",
    "tokyo electron": "tokyo-electron",
    "東京威力科創 tokyo electron": "tokyo-electron",
    "qualcomm": "qualcomm",
    "高通 qualcomm": "qualcomm",
    "micron": "micron",
    "美光 micron": "micron",
    "samsung electronics": "samsung",
    "三星電子 samsung electronics": "samsung",
    "huawei": "huawei",
    "華為 huawei": "huawei",
    "力積電 powerchip": "powerchip",
    "日月光": "ase",
    "日月光投控": "ase"
  };

  const COMPANY_DISPLAY_NAMES = {
    google: "Google",
    tsmc: "台積電",
    alchip: "世芯-KY",
    realtek: "瑞昱",
    microsoft: "Microsoft",
    cxmt: "CXMT",
    lattice: "Lattice",
    "tokyo-electron": "Tokyo Electron",
    qualcomm: "Qualcomm",
    micron: "美光 Micron",
    samsung: "三星電子 Samsung Electronics",
    huawei: "華為 Huawei",
    powerchip: "力積電 Powerchip",
    ase: "日月光投控"
  };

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

  function normalizeCompanyName(name) {
    return String(name || "").trim().toLowerCase().replace(/\s+/g, " ");
  }

  function companyGroupKey(ticker) {
    if (!ticker) return "";
    if (typeof ticker === "string") {
      const raw = ticker.trim();
      if (!raw) return "";
      const alias = COMPANY_ALIASES[normalizeCompanyName(raw)];
      return alias ? "co:" + alias : "raw:" + raw.toLowerCase();
    }
    const name = String(ticker.name || "").trim();
    const code = String(ticker.code || "").trim();
    const alias = COMPANY_ALIASES[normalizeCompanyName(name)];
    if (alias) return "co:" + alias;
    if (name) return "co:" + normalizeCompanyName(name);
    if (code) return "code:" + code.toLowerCase();
    return "";
  }

  function quoteText(post) {
    const basis = (post && post.stanceBasis) || {};
    return String(basis.quote || post.stanceQuote || "").trim();
  }

  function quoteLooksChinese(quote) {
    return /[\u4e00-\u9fff]/.test(String(quote || ""));
  }

  function quoteZhStatus(post) {
    const basis = (post && post.stanceBasis) || {};
    if (basis.quoteZhStatus) return basis.quoteZhStatus;
    if (quoteLooksChinese(quoteText(post))) return "alreadyChinese";
    if (basis.quoteZh) return "translated";
    return "";
  }

  function quoteZh(post) {
    return String(((post && post.stanceBasis) || {}).quoteZh || "").trim();
  }

  function quoteSearchText(post) {
    return [quoteText(post), quoteZh(post)].filter(Boolean).join(" ");
  }

  function renderQuoteBlock(post, options) {
    const compact = options && options.compact;
    const quote = quoteText(post);
    if (!quote) {
      return compact ? "" : "<p>尚未提供判斷立場的依據。</p>";
    }
    const status = quoteZhStatus(post);
    const translation = quoteZh(post);
    let translationHtml = "";
    if (status === "alreadyChinese") {
      translationHtml = "";
    } else if (status === "unavailable" || !translation) {
      translationHtml = '<p class="quote-note">翻譯無法提供</p>';
    } else {
      translationHtml =
        '<p class="quote-label">中文翻譯</p>' +
        '<p class="quote-zh">' + escapeHtml(translation) + "</p>";
    }
    return (
      '<div class="quote-block' + (compact ? " quote-block-compact" : "") + '">' +
        '<p class="quote-label">原文短引</p>' +
        "<blockquote>" + escapeHtml(quote) + "</blockquote>" +
        translationHtml +
      "</div>"
    );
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
        longformNote: expert.longformNote || "",
        grade: gradeKey(expert.grade),
        gradeNote: String(expert.gradeNote || "").trim()
      });
    });
    return experts;
  }

  function uniqueTickers(posts) {
    const groups = new Map();
    posts.forEach(function (post) {
      postTickers(post).forEach(function (ticker) {
        const key = companyGroupKey(ticker);
        if (!key) return;
        if (!groups.has(key)) {
          groups.set(key, {
            key: key,
            names: new Map(),
            codes: new Set(),
            aliases: new Set()
          });
        }
        const group = groups.get(key);
        const name = String((ticker && ticker.name) || "").trim();
        const code = String((ticker && ticker.code) || "").trim();
        if (name) group.names.set(name, (group.names.get(name) || 0) + 1);
        if (code) group.codes.add(code);
        if (name) group.aliases.add(name.toLowerCase());
        if (code) group.aliases.add(code.toLowerCase());
        const label = tickerLabel(ticker);
        if (label) group.aliases.add(label.toLowerCase());
      });
    });

    return Array.from(groups.values())
      .map(function (group) {
        const aliasId = group.key.indexOf("co:") === 0 ? group.key.slice(3) : "";
        let displayName = COMPANY_DISPLAY_NAMES[aliasId] || "";
        if (!displayName) {
          displayName = Array.from(group.names.entries())
            .sort(function (a, b) {
              if (b[1] !== a[1]) return b[1] - a[1];
              return a[0].localeCompare(b[0], "zh-Hant");
            })
            .map(function (entry) { return entry[0]; })[0] || group.key;
        }
        const codes = Array.from(group.codes).sort(function (a, b) {
          return a.localeCompare(b, "en");
        });
        const label = codes.length ? displayName + "（" + codes.join("／") + "）" : displayName;
        return {
          key: group.key,
          label: label,
          aliases: Array.from(group.aliases)
        };
      })
      .sort(function (a, b) {
        return a.label.localeCompare(b.label, "zh-Hant");
      });
  }

  function tickerFilterMatches(post, filterValue) {
    const wanted = String(filterValue || "").trim();
    if (!wanted) return true;
    const wantedLower = wanted.toLowerCase();
    return postTickers(post).some(function (ticker) {
      if (companyGroupKey(ticker) === wanted) return true;
      if (tickerKey(ticker) === wanted) return true;
      if (tickerLabel(ticker) === wanted) return true;
      const code = String((ticker && ticker.code) || "").trim();
      const name = String((ticker && ticker.name) || "").trim();
      return code.toLowerCase() === wantedLower || name.toLowerCase() === wantedLower;
    });
  }

  function resolveTickerFilterValue(posts, rawValue) {
    const wanted = String(rawValue || "").trim();
    if (!wanted) return "";
    const groups = uniqueTickers(posts);
    const exact = groups.find(function (group) { return group.key === wanted; });
    if (exact) return exact.key;
    const wantedLower = wanted.toLowerCase();
    const matched = groups.find(function (group) {
      return group.aliases.some(function (alias) { return alias === wantedLower; });
    });
    return matched ? matched.key : wanted;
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

  function gradeKey(grade) {
    const value = String(grade || "").trim().toUpperCase();
    return value === "A" || value === "B" ? value : "";
  }

  function gradeLabel(grade) {
    return GRADE_LABELS[gradeKey(grade)] || "";
  }

  function expertLookup(catalog) {
    const byHandle = new Map();
    const byName = new Map();
    uniqueExperts(catalog).forEach(function (expert) {
      if (expert.handle) byHandle.set(expert.handle.toLowerCase(), expert);
      if (expert.name) byName.set(expert.name, expert);
    });
    return { byHandle: byHandle, byName: byName };
  }

  function findExpert(catalogOrLookup, postOrHandle, expertName) {
    const lookup = catalogOrLookup && catalogOrLookup.byHandle
      ? catalogOrLookup
      : expertLookup(catalogOrLookup || { experts: [] });
    let handle = "";
    let name = expertName || "";
    if (postOrHandle && typeof postOrHandle === "object") {
      handle = normalizeHandle(postOrHandle.xHandle || postOrHandle.handle);
      name = postOrHandle.expertName || postOrHandle.name || name;
    } else {
      handle = normalizeHandle(postOrHandle);
    }
    if (handle && lookup.byHandle.has(handle.toLowerCase())) {
      return lookup.byHandle.get(handle.toLowerCase());
    }
    if (name && lookup.byName.has(name)) {
      return lookup.byName.get(name);
    }
    return null;
  }

  function renderGradeBadge(expert, options) {
    const grade = gradeKey(expert && expert.grade);
    const label = gradeLabel(grade);
    if (!label) return "";
    const note = String((expert && expert.gradeNote) || "").trim();
    const title = note ? ' title="' + escapeHtml(note) + '"' : "";
    const showNote = options && options.showNote && note;
    return (
      '<span class="grade-wrap">' +
        '<span class="grade grade-' + grade.toLowerCase() + '"' + title + ">" +
          escapeHtml(label) +
        "</span>" +
        (showNote ? '<span class="grade-note">' + escapeHtml(note) + "</span>" : "") +
      "</span>"
    );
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
      const groupKey = companyGroupKey(ticker);
      const filterAttr = groupKey
        ? ' data-ticker-filter="' + escapeHtml(groupKey) + '" role="button" tabindex="0"'
        : "";
      return '<span class="chip chip-filter"' + filterAttr + ">" + escapeHtml(tickerLabel(ticker)) + "</span>";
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
    companyGroupKey: companyGroupKey,
    quoteText: quoteText,
    quoteZh: quoteZh,
    quoteZhStatus: quoteZhStatus,
    quoteSearchText: quoteSearchText,
    renderQuoteBlock: renderQuoteBlock,
    tickerFilterMatches: tickerFilterMatches,
    resolveTickerFilterValue: resolveTickerFilterValue,
    loadJson: loadJson,
    loadCatalog: loadCatalog,
    catalogIsUndelivered: catalogIsUndelivered,
    showBanner: showBanner,
    uniqueExperts: uniqueExperts,
    uniqueTickers: uniqueTickers,
    fillSelect: fillSelect,
    gradeKey: gradeKey,
    gradeLabel: gradeLabel,
    expertLookup: expertLookup,
    findExpert: findExpert,
    renderGradeBadge: renderGradeBadge,
    renderStance: renderStance,
    renderTickers: renderTickers,
    publicOnlyLabel: publicOnlyLabel,
    queryParam: queryParam,
    findPostById: findPostById
  };
})(window);
