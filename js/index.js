(function () {
  const form = document.getElementById("filters");
  const expertSelect = document.getElementById("filter-expert");
  const gradeSelect = document.getElementById("filter-grade");
  const tickerSelect = document.getElementById("filter-ticker");
  const tickerSearch = document.getElementById("filter-ticker-search");
  const keywordInput = document.getElementById("filter-keyword");
  const stanceSelect = document.getElementById("filter-stance");
  const dateFromInput = document.getElementById("filter-date-from");
  const dateToInput = document.getElementById("filter-date-to");
  const sortSelect = document.getElementById("filter-sort");
  const list = document.getElementById("post-list");
  const count = document.getElementById("result-count");
  const banner = document.getElementById("status-banner");
  const stanceSummary = document.getElementById("stance-summary");

  let catalog = { experts: [], posts: [] };
  let tickerOptions = [];
  let expertsByKey = { byHandle: new Map(), byName: new Map() };

  function currentFilters() {
    return {
      expert: expertSelect.value,
      grade: gradeSelect ? gradeSelect.value : "",
      dateFrom: dateFromInput.value,
      dateTo: dateToInput.value,
      stance: stanceSelect.value,
      ticker: tickerSelect.value,
      keyword: (keywordInput.value || "").trim().toLowerCase(),
      sort: sortSelect.value || "newest"
    };
  }

  function applyQueryDefaults() {
    const expert = Site.queryParam("expert");
    const grade = Site.queryParam("grade");
    const stance = Site.queryParam("stance");
    const ticker = Site.queryParam("ticker");
    const dateFrom = Site.queryParam("dateFrom");
    const dateTo = Site.queryParam("dateTo");
    const keyword = Site.queryParam("q");
    const sort = Site.queryParam("sort");
    if (expert) expertSelect.value = expert;
    if (grade && gradeSelect) gradeSelect.value = grade;
    if (stance) stanceSelect.value = stance;
    if (ticker) tickerSelect.value = Site.resolveTickerFilterValue(catalog.posts, ticker);
    if (dateFrom) dateFromInput.value = dateFrom;
    if (dateTo) dateToInput.value = dateTo;
    if (keyword) keywordInput.value = keyword;
    if (sort) sortSelect.value = sort;
  }

  function syncQuery(filters) {
    const params = new URLSearchParams();
    if (filters.expert) params.set("expert", filters.expert);
    if (filters.grade) params.set("grade", filters.grade);
    if (filters.stance) params.set("stance", filters.stance);
    if (filters.ticker) params.set("ticker", filters.ticker);
    if (filters.dateFrom) params.set("dateFrom", filters.dateFrom);
    if (filters.dateTo) params.set("dateTo", filters.dateTo);
    if (filters.keyword) params.set("q", filters.keyword);
    if (filters.sort && filters.sort !== "newest") params.set("sort", filters.sort);
    const query = params.toString();
    const next = window.location.pathname + (query ? "?" + query : "");
    window.history.replaceState(null, "", next);
  }

  function postExpert(post) {
    return Site.findExpert(expertsByKey, post);
  }

  function matches(post, filters, options) {
    const ignoreStance = options && options.ignoreStance;
    const handle = Site.normalizeHandle(post.xHandle);
    if (filters.expert && handle !== filters.expert && post.expertName !== filters.expert) {
      return false;
    }
    if (filters.grade) {
      const expert = postExpert(post);
      if (!expert || Site.gradeKey(expert.grade) !== filters.grade) {
        return false;
      }
    }
    if (!ignoreStance && filters.stance && Site.stanceKey(post.stance) !== filters.stance) {
      return false;
    }
    if (filters.ticker && !Site.tickerFilterMatches(post, filters.ticker)) {
      return false;
    }
    const day = Site.taipeiDateKey(post.publishedAt);
    if (filters.dateFrom && (!day || day < filters.dateFrom)) return false;
    if (filters.dateTo && (!day || day > filters.dateTo)) return false;
    if (filters.keyword) {
      const haystack = [
        post.expertName,
        post.xHandle,
        post.summary,
        Site.quoteSearchText(post),
        Site.postTickers(post).map(Site.tickerLabel).join(" ")
      ].join(" ").toLowerCase();
      if (haystack.indexOf(filters.keyword) === -1) return false;
    }
    return true;
  }

  function renderEmpty(messageTitle, messageBody) {
    list.innerHTML =
      '<div class="empty-state">' +
      "<h3>" + Site.escapeHtml(messageTitle) + "</h3>" +
      "<p>" + Site.escapeHtml(messageBody) + "</p>" +
      "</div>";
  }

  function renderStanceSummary(posts) {
    if (!stanceSummary) return;
    const counts = { bullish: 0, bearish: 0, neutral: 0 };
    posts.forEach(function (post) {
      const key = Site.stanceKey(post.stance) || "neutral";
      counts[key] = (counts[key] || 0) + 1;
    });
    stanceSummary.innerHTML =
      '<button type="button" class="stance-filter" data-stance="">全部 ' + posts.length + "</button>" +
      '<button type="button" class="stance-filter stance stance-bullish" data-stance="bullish">偏多 ' + counts.bullish + "</button>" +
      '<button type="button" class="stance-filter stance stance-bearish" data-stance="bearish">偏空 ' + counts.bearish + "</button>" +
      '<button type="button" class="stance-filter stance stance-neutral" data-stance="neutral">中性／未表態 ' + counts.neutral + "</button>";
  }

  function renderPosts(posts) {
    if (Site.catalogIsUndelivered(catalog)) {
      count.textContent = "0 篇";
      renderEmpty("專家名單尚未交付", "名單與文章資料交付前，這裡不會顯示任何專家或整理內容。");
      return;
    }

    if (!catalog.posts.length) {
      count.textContent = "0 篇";
      renderEmpty("尚無已收錄文章", "已查證的文章資料尚未提供。這裡不會顯示自行撰寫或推測的文章、摘要、引述或立場。");
      return;
    }

    if (!posts.length) {
      count.textContent = "0 篇符合目前篩選";
      renderEmpty("沒有符合的項目", "請調整專家、等級、日期、立場、標的或關鍵字後再試一次。");
      return;
    }

    count.textContent = posts.length + " 篇";
    list.innerHTML = posts.map(function (post) {
      const handle = Site.normalizeHandle(post.xHandle);
      const expert = postExpert(post);
      const detailUrl = "post.html?id=" + encodeURIComponent(post.id || "");
      const source = post.sourceUrl
        ? '<a href="' + Site.escapeHtml(post.sourceUrl) + '" rel="noopener noreferrer" target="_blank">原文連結</a>'
        : "";
      return (
        '<article class="post-card">' +
          "<header>" +
            "<div>" +
              "<h3>" + Site.escapeHtml(post.expertName || "未命名專家") + "</h3>" +
              '<p class="meta">' +
                "<span>@" + Site.escapeHtml(handle || "未提供帳號") + "</span>" +
                Site.renderGradeBadge(expert) +
                Site.publishedTimeHtml(post) +
              "</p>" +
            "</div>" +
            Site.renderStance(post.stance) +
          "</header>" +
          '<div class="chips">' + Site.renderTickers(post) + "</div>" +
          '<p class="summary">' + Site.escapeHtml(post.summary || "尚未提供重點摘要") + "</p>" +
          Site.renderQuoteBlock(post, { compact: true }) +
          '<p class="muted">' + Site.escapeHtml(Site.publicOnlyLabel(post.publicOnly)) + "</p>" +
          '<div class="card-links">' +
            '<a href="' + detailUrl + '">查看整理</a>' +
            source +
          "</div>" +
        "</article>"
      );
    }).join("");
  }

  function refreshTickerOptions() {
    const query = (tickerSearch.value || "").trim().toLowerCase();
    const items = tickerOptions.filter(function (ticker) {
      if (!query) return true;
      if (ticker.label.toLowerCase().indexOf(query) !== -1) return true;
      return ticker.aliases.some(function (alias) { return alias.indexOf(query) !== -1; });
    });
    const current = tickerSelect.value;
    const visible = items.slice();
    if (current && !visible.some(function (ticker) { return ticker.key === current; })) {
      const selected = tickerOptions.find(function (ticker) { return ticker.key === current; });
      if (selected) visible.unshift(selected);
    }
    Site.fillSelect(
      tickerSelect,
      visible.map(function (ticker) {
        return { value: ticker.key, label: ticker.label };
      }),
      catalog.posts.length ? "全部標的" : "尚無標的"
    );
  }

  function refresh() {
    const filters = currentFilters();
    const scoped = catalog.posts.filter(function (post) {
      return matches(post, filters, { ignoreStance: true });
    });
    const posts = scoped
      .filter(function (post) { return matches(post, filters); })
      .slice()
      .sort(function (a, b) {
        const cmp = String(a.publishedAt || "").localeCompare(String(b.publishedAt || ""));
        return filters.sort === "oldest" ? cmp : -cmp;
      });
    renderStanceSummary(scoped);
    renderPosts(posts);
    syncQuery(filters);
  }

  function populateFilters() {
    Site.fillSelect(
      expertSelect,
      Site.uniqueExperts(catalog).map(function (expert) {
        return {
          value: expert.handle || expert.name,
          label: expert.handle ? expert.name + " @" + expert.handle : expert.name
        };
      }),
      catalog.experts.length || catalog.posts.length ? "全部專家" : "尚無專家"
    );
    tickerOptions = Site.uniqueTickers(catalog.posts);
    refreshTickerOptions();
  }

  function shiftDate(days) {
    const dates = catalog.posts
      .map(function (post) { return Site.taipeiDateKey(post.publishedAt); })
      .filter(Boolean)
      .sort();
    if (!dates.length) return;
    const end = dates[dates.length - 1];
    const endDate = new Date(end + "T00:00:00+08:00");
    const startDate = new Date(endDate.getTime() - (days - 1) * 24 * 60 * 60 * 1000);
    const start = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Taipei",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).format(startDate);
    dateFromInput.value = start;
    dateToInput.value = end;
    refresh();
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    refresh();
  });

  form.addEventListener("reset", function () {
    window.setTimeout(function () {
      tickerSearch.value = "";
      refreshTickerOptions();
      refresh();
    }, 0);
  });

  ["change", "input"].forEach(function (eventName) {
    form.addEventListener(eventName, function (event) {
      if (event.target === tickerSearch) {
        refreshTickerOptions();
        return;
      }
      refresh();
    });
  });

  document.querySelectorAll("[data-date-preset]").forEach(function (button) {
    button.addEventListener("click", function () {
      const preset = button.getAttribute("data-date-preset");
      if (preset === "all") {
        dateFromInput.value = "";
        dateToInput.value = "";
        refresh();
        return;
      }
      shiftDate(Number(preset));
    });
  });

  if (stanceSummary) {
    stanceSummary.addEventListener("click", function (event) {
      const button = event.target.closest("[data-stance]");
      if (!button) return;
      stanceSelect.value = button.getAttribute("data-stance") || "";
      refresh();
    });
  }

  list.addEventListener("click", function (event) {
    const chip = event.target.closest("[data-ticker-filter]");
    if (!chip) return;
    tickerSelect.value = chip.getAttribute("data-ticker-filter") || "";
    refresh();
  });

  Site.loadCatalog()
    .then(function (data) {
      catalog = data;
      expertsByKey = Site.expertLookup(catalog);
      Site.showBanner(banner, catalog);
      populateFilters();
      applyQueryDefaults();
      refresh();
    })
    .catch(function (error) {
      Site.showBanner(banner, catalog, "<strong>資料讀取失敗</strong><p>" + Site.escapeHtml(error.message) + "</p>");
      renderEmpty("無法載入資料", "請確認 data/experts.json 與 data/posts.json 可被讀取。");
    });
})();
