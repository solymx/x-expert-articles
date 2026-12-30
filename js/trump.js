(function () {
  const KIND_LABELS = {
    original: "原文",
    quote: "引用",
    retruth: "轉發"
  };

  const homeSection = document.getElementById("trump-home");
  const homeBody = document.getElementById("trump-home-body");
  const homeToggle = document.getElementById("trump-home-toggle");
  const homeList = document.getElementById("trump-home-list");
  const homeCount = document.getElementById("trump-home-count");
  const homeBanner = document.getElementById("trump-home-banner");
  const HOME_HIDDEN_KEY = "x-expert-articles.trumpHomeHidden";
  const form = document.getElementById("trump-filters");
  const list = document.getElementById("trump-list");
  const count = document.getElementById("trump-result-count");
  const banner = document.getElementById("status-banner");
  const stanceSummary = document.getElementById("trump-stance-summary");

  const stanceSelect = document.getElementById("trump-filter-stance");
  const kindSelect = document.getElementById("trump-filter-kind");
  const dateFromInput = document.getElementById("trump-filter-date-from");
  const dateToInput = document.getElementById("trump-filter-date-to");
  const keywordInput = document.getElementById("trump-filter-keyword");
  const sortSelect = document.getElementById("trump-filter-sort");

  let posts = [];

  function kindKey(kind) {
    const value = String(kind || "").trim().toLowerCase();
    if (value === "original" || value === "quote" || value === "retruth") return value;
    return "";
  }

  function kindLabel(kind) {
    return KIND_LABELS[kindKey(kind)] || "未標示類型";
  }

  function isMarketRelated(post) {
    return post && post.marketRelated === true;
  }

  function sortPosts(items, sort) {
    return items.slice().sort(function (a, b) {
      const cmp = String(a.publishedAt || "").localeCompare(String(b.publishedAt || ""));
      return sort === "oldest" ? cmp : -cmp;
    });
  }

  function renderTickers(post) {
    const tickers = Site.postTickers(post);
    if (!tickers.length) return "";
    return (
      '<div class="chips">' +
      tickers.map(function (ticker) {
        return '<span class="chip">' + Site.escapeHtml(Site.tickerLabel(ticker)) + "</span>";
      }).join("") +
      "</div>"
    );
  }

  function renderNote(post) {
    const note = String((post && post.note) || "").trim();
    if (!note) return "";
    return (
      '<div class="source-note">' +
        '<p class="source-note-label">短引來源說明</p>' +
        "<p>" + Site.escapeHtml(note) + "</p>" +
      "</div>"
    );
  }

  function renderCard(post) {
    const handle = Site.normalizeHandle(post.handle);
    const source = post.sourceUrl
      ? '<a href="' + Site.escapeHtml(post.sourceUrl) + '" rel="noopener noreferrer" target="_blank">Truth Social 原文</a>'
      : "";
    const marketChip = isMarketRelated(post)
      ? '<span class="chip chip-market">市場相關</span>'
      : "";
    return (
      '<article class="post-card trump-card">' +
        "<header>" +
          "<div>" +
            "<h3>" + Site.escapeHtml(post.author || "Donald J. Trump") + "</h3>" +
            '<p class="meta">' +
              "<span>@" + Site.escapeHtml(handle || "realDonaldTrump") + "</span>" +
              "<span>" + Site.escapeHtml(post.platform || "Truth Social") + "</span>" +
              '<span class="chip">' + Site.escapeHtml(kindLabel(post.kind)) + "</span>" +
              marketChip +
              Site.publishedTimeHtml(post) +
            "</p>" +
          "</div>" +
          Site.renderStance(post.stance) +
        "</header>" +
        renderTickers(post) +
        '<p class="summary">' + Site.escapeHtml(post.summary || "尚未提供重點摘要") + "</p>" +
        (post.stanceReason
          ? '<p class="stance-reason"><span>立場說明</span>' + Site.escapeHtml(post.stanceReason) + "</p>"
          : "") +
        Site.renderQuoteBlock(post, { compact: true }) +
        renderNote(post) +
        '<p class="muted">' + Site.escapeHtml(Site.publicOnlyLabel(post.publicOnly)) + "</p>" +
        '<div class="card-links">' + source + "</div>" +
      "</article>"
    );
  }

  function renderEmpty(target, title, body) {
    if (!target) return;
    target.innerHTML =
      '<div class="empty-state">' +
      "<h3>" + Site.escapeHtml(title) + "</h3>" +
      "<p>" + Site.escapeHtml(body) + "</p>" +
      "</div>";
  }

  function showHomeBanner(message) {
    if (!homeBanner) return;
    if (!message) {
      homeBanner.hidden = true;
      homeBanner.innerHTML = "";
      return;
    }
    homeBanner.hidden = false;
    homeBanner.innerHTML = message;
  }

  async function loadTrumpPosts() {
    return Site.loadJson("data/trump-posts.json");
  }

  function homeItemCount() {
    return posts.filter(isMarketRelated).length;
  }

  function readHomeHidden() {
    try {
      return window.localStorage.getItem(HOME_HIDDEN_KEY) === "1";
    } catch (error) {
      return false;
    }
  }

  function writeHomeHidden(hidden) {
    try {
      window.localStorage.setItem(HOME_HIDDEN_KEY, hidden ? "1" : "0");
    } catch (error) {
      // Keep the in-page toggle even if storage is unavailable.
    }
  }

  function applyHomeVisibility(hidden) {
    if (!homeSection || !homeToggle) return;
    homeSection.classList.toggle("is-collapsed", hidden);
    if (homeBody) homeBody.hidden = hidden;
    homeToggle.setAttribute("aria-expanded", hidden ? "false" : "true");
    homeToggle.textContent = hidden
      ? (posts.length ? "顯示川普文章（" + homeItemCount() + " 則）" : "顯示川普文章")
      : "隱藏川普文章";
  }

  function renderHome(allPosts) {
    if (!homeList) return;
    const marketPosts = sortPosts(allPosts.filter(isMarketRelated), "newest");
    const preview = marketPosts.slice(0, 5);
    if (homeCount) {
      homeCount.textContent = marketPosts.length
        ? "市場相關 " + marketPosts.length + " 則，顯示最新 " + preview.length + " 則"
        : "目前沒有市場相關貼文";
    }
    applyHomeVisibility(readHomeHidden());
    if (!preview.length) {
      renderEmpty(homeList, "尚無市場相關貼文", "目前收錄的川普 Truth Social 貼文中，沒有標為市場相關的項目。");
      return;
    }
    homeList.innerHTML = preview.map(renderCard).join("");
  }

  function currentFilters() {
    return {
      stance: stanceSelect ? stanceSelect.value : "",
      kind: kindSelect ? kindSelect.value : "",
      dateFrom: dateFromInput ? dateFromInput.value : "",
      dateTo: dateToInput ? dateToInput.value : "",
      keyword: keywordInput ? (keywordInput.value || "").trim().toLowerCase() : "",
      sort: sortSelect ? (sortSelect.value || "newest") : "newest"
    };
  }

  function applyQueryDefaults() {
    if (!form) return;
    const stance = Site.queryParam("stance");
    const kind = Site.queryParam("kind");
    const dateFrom = Site.queryParam("dateFrom");
    const dateTo = Site.queryParam("dateTo");
    const keyword = Site.queryParam("q");
    const sort = Site.queryParam("sort");
    if (stance && stanceSelect) stanceSelect.value = stance;
    if (kind && kindSelect) kindSelect.value = kind;
    if (dateFrom && dateFromInput) dateFromInput.value = dateFrom;
    if (dateTo && dateToInput) dateToInput.value = dateTo;
    if (keyword && keywordInput) keywordInput.value = keyword;
    if (sort && sortSelect) sortSelect.value = sort;
  }

  function syncQuery(filters) {
    if (!form) return;
    const params = new URLSearchParams();
    if (filters.stance) params.set("stance", filters.stance);
    if (filters.kind) params.set("kind", filters.kind);
    if (filters.dateFrom) params.set("dateFrom", filters.dateFrom);
    if (filters.dateTo) params.set("dateTo", filters.dateTo);
    if (filters.keyword) params.set("q", filters.keyword);
    if (filters.sort && filters.sort !== "newest") params.set("sort", filters.sort);
    const query = params.toString();
    const next = window.location.pathname + (query ? "?" + query : "");
    window.history.replaceState(null, "", next);
  }

  function matches(post, filters) {
    if (filters.stance && Site.stanceKey(post.stance) !== filters.stance) return false;
    if (filters.kind && kindKey(post.kind) !== filters.kind) return false;
    const day = Site.taipeiDateKey(post.publishedAt);
    if (filters.dateFrom && (!day || day < filters.dateFrom)) return false;
    if (filters.dateTo && (!day || day > filters.dateTo)) return false;
    if (filters.keyword) {
      const haystack = [
        post.author,
        post.handle,
        post.summary,
        post.stanceReason,
        post.note,
        kindLabel(post.kind),
        Site.quoteSearchText(post),
        Site.postTickers(post).map(Site.tickerLabel).join(" ")
      ].join(" ").toLowerCase();
      if (haystack.indexOf(filters.keyword) === -1) return false;
    }
    return true;
  }

  function renderStanceSummary(items) {
    if (!stanceSummary) return;
    const counts = { bullish: 0, bearish: 0, neutral: 0 };
    items.forEach(function (post) {
      const key = Site.stanceKey(post.stance) || "neutral";
      counts[key] = (counts[key] || 0) + 1;
    });
    stanceSummary.innerHTML =
      '<button type="button" class="stance-filter" data-stance="">全部 ' + items.length + "</button>" +
      '<button type="button" class="stance-filter stance stance-bullish" data-stance="bullish">偏多 ' + counts.bullish + "</button>" +
      '<button type="button" class="stance-filter stance stance-bearish" data-stance="bearish">偏空 ' + counts.bearish + "</button>" +
      '<button type="button" class="stance-filter stance stance-neutral" data-stance="neutral">中性／未表態 ' + counts.neutral + "</button>";
  }

  function renderList(items) {
    if (!list) return;
    if (!posts.length) {
      if (count) count.textContent = "0 則";
      renderEmpty(list, "尚無已收錄貼文", "已查證的川普 Truth Social 資料尚未提供。");
      return;
    }
    if (!items.length) {
      if (count) count.textContent = "0 則符合目前篩選";
      renderEmpty(list, "沒有符合的項目", "請調整立場、類型、日期或關鍵字後再試一次。");
      return;
    }
    if (count) count.textContent = items.length + " 則";
    list.innerHTML = items.map(renderCard).join("");
  }

  function refresh() {
    if (!form) return;
    const filters = currentFilters();
    const items = sortPosts(posts.filter(function (post) {
      return matches(post, filters);
    }), filters.sort);
    renderStanceSummary(items);
    renderList(items);
    syncQuery(filters);
  }

  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      refresh();
    });
    form.addEventListener("reset", function () {
      window.setTimeout(refresh, 0);
    });
    ["change", "input"].forEach(function (eventName) {
      form.addEventListener(eventName, refresh);
    });
  }

  if (stanceSummary) {
    stanceSummary.addEventListener("click", function (event) {
      const button = event.target.closest("[data-stance]");
      if (!button || !stanceSelect) return;
      stanceSelect.value = button.getAttribute("data-stance") || "";
      refresh();
    });
  }

  if (homeToggle) {
    applyHomeVisibility(readHomeHidden());
    homeToggle.addEventListener("click", function () {
      const hidden = homeToggle.getAttribute("aria-expanded") === "true";
      writeHomeHidden(hidden);
      applyHomeVisibility(hidden);
    });
  }

  if (!homeList && !form) return;

  loadTrumpPosts()
    .then(function (data) {
      posts = data;
      if (homeList) {
        showHomeBanner("");
        renderHome(posts);
      }
      if (form) {
        if (banner) {
          banner.hidden = true;
          banner.innerHTML = "";
        }
        applyQueryDefaults();
        refresh();
      }
    })
    .catch(function (error) {
      const message = "<strong>川普貼文資料讀取失敗</strong><p>" + Site.escapeHtml(error.message) + "</p>";
      if (homeList) {
        showHomeBanner(message);
        if (homeCount) homeCount.textContent = "";
        renderEmpty(homeList, "無法載入川普貼文", "請確認 data/trump-posts.json 可被讀取。");
      }
      if (form) {
        if (banner) {
          banner.hidden = false;
          banner.innerHTML = message;
        }
        renderEmpty(list, "無法載入資料", "請確認 data/trump-posts.json 可被讀取。");
      }
    });
})();
