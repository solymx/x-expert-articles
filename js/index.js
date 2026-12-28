(function () {
  const form = document.getElementById("filters");
  const expertSelect = document.getElementById("filter-expert");
  const tickerSelect = document.getElementById("filter-ticker");
  const stanceSelect = document.getElementById("filter-stance");
  const dateFromInput = document.getElementById("filter-date-from");
  const dateToInput = document.getElementById("filter-date-to");
  const list = document.getElementById("post-list");
  const count = document.getElementById("result-count");
  const banner = document.getElementById("status-banner");

  let catalog = { experts: [], posts: [] };

  function currentFilters() {
    return {
      expert: expertSelect.value,
      dateFrom: dateFromInput.value,
      dateTo: dateToInput.value,
      stance: stanceSelect.value,
      ticker: tickerSelect.value
    };
  }

  function applyQueryDefaults() {
    const expert = Site.queryParam("expert");
    const stance = Site.queryParam("stance");
    const ticker = Site.queryParam("ticker");
    const dateFrom = Site.queryParam("dateFrom");
    const dateTo = Site.queryParam("dateTo");
    if (expert) expertSelect.value = expert;
    if (stance) stanceSelect.value = stance;
    if (ticker) tickerSelect.value = ticker;
    if (dateFrom) dateFromInput.value = dateFrom;
    if (dateTo) dateToInput.value = dateTo;
  }

  function matches(post, filters) {
    const handle = Site.normalizeHandle(post.xHandle);
    if (filters.expert && handle !== filters.expert && post.expertName !== filters.expert) {
      return false;
    }
    if (filters.stance && Site.stanceKey(post.stance) !== filters.stance) {
      return false;
    }
    if (filters.ticker) {
      const hit = Site.postTickers(post).some(function (ticker) {
        return Site.tickerKey(ticker) === filters.ticker || Site.tickerLabel(ticker) === filters.ticker;
      });
      if (!hit) return false;
    }
    const day = Site.taipeiDateKey(post.publishedAt);
    if (filters.dateFrom && (!day || day < filters.dateFrom)) return false;
    if (filters.dateTo && (!day || day > filters.dateTo)) return false;
    return true;
  }

  function renderEmpty(messageTitle, messageBody) {
    list.innerHTML =
      '<div class="empty-state">' +
      "<h3>" + Site.escapeHtml(messageTitle) + "</h3>" +
      "<p>" + Site.escapeHtml(messageBody) + "</p>" +
      "</div>";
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
      renderEmpty("沒有符合的項目", "請調整專家、日期、立場或台股標的後再試一次。");
      return;
    }

    count.textContent = posts.length + " 篇";
    list.innerHTML = posts.map(function (post) {
      const handle = Site.normalizeHandle(post.xHandle);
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
                "<span>" + Site.escapeHtml(Site.formatTaipei(post.publishedAt)) + "</span>" +
              "</p>" +
            "</div>" +
            Site.renderStance(post.stance) +
          "</header>" +
          '<div class="chips">' + Site.renderTickers(post) + "</div>" +
          '<p class="summary">' + Site.escapeHtml(post.summary || "尚未提供重點摘要") + "</p>" +
          '<p class="muted">' + Site.escapeHtml(Site.publicOnlyLabel(post.publicOnly)) + "</p>" +
          '<div class="card-links">' +
            '<a href="' + detailUrl + '">查看整理</a>' +
            source +
          "</div>" +
        "</article>"
      );
    }).join("");
  }

  function refresh() {
    const filters = currentFilters();
    const posts = catalog.posts
      .filter(function (post) { return matches(post, filters); })
      .slice()
      .sort(function (a, b) {
        return String(b.publishedAt || "").localeCompare(String(a.publishedAt || ""));
      });
    renderPosts(posts);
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
    Site.fillSelect(
      tickerSelect,
      Site.uniqueTickers(catalog.posts).map(function (ticker) {
        return { value: ticker.key, label: ticker.label };
      }),
      catalog.posts.length ? "全部標的" : "尚無標的"
    );
  }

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

  Site.loadCatalog()
    .then(function (data) {
      catalog = data;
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
