(function () {
  const detail = document.getElementById("post-detail");
  const banner = document.getElementById("status-banner");
  const postId = Site.queryParam("id");

  function renderMissing(title, body) {
    detail.innerHTML = "<h2>" + Site.escapeHtml(title) + "</h2><p>" + Site.escapeHtml(body) + "</p>";
  }

  function basisHtml(post) {
    const basis = post.stanceBasis || {};
    const sourceUrl = basis.sourceUrl || post.stanceSourceUrl || post.sourceUrl || "";
    const quoteHtml = Site.renderQuoteBlock(post);
    const linkHtml = sourceUrl
      ? '<p><a href="' + Site.escapeHtml(sourceUrl) + '" rel="noopener noreferrer" target="_blank">依據來源連結</a></p>'
      : "";
    return quoteHtml + linkHtml;
  }

  Site.loadCatalog()
    .then(function (catalog) {
      Site.showBanner(banner, catalog);

      if (Site.catalogIsUndelivered(catalog)) {
        renderMissing("專家名單尚未交付", "目前沒有任何可顯示的整理內容。");
        return;
      }

      if (!catalog.posts.length) {
        renderMissing("尚無已收錄文章", "已查證的文章資料尚未提供。");
        return;
      }

      if (!postId) {
        renderMissing("未指定文章", "請從整理一覽選擇一篇，或在網址加上貼文 ID。");
        return;
      }

      const post = Site.findPostById(catalog.posts, postId);

      if (!post) {
        renderMissing("找不到這篇整理", "資料檔中沒有這個貼文 ID。");
        return;
      }

      const handle = Site.normalizeHandle(post.xHandle);
      const expert = Site.findExpert(catalog, post);
      document.title = (post.expertName || "單篇整理") + "｜X 專家文章整理";
      detail.innerHTML =
        '<div class="detail-head">' +
          "<div>" +
            "<h2>" + Site.escapeHtml(post.expertName || "未命名專家") + "</h2>" +
            '<p class="meta"><span>@' + Site.escapeHtml(handle || "未提供帳號") + "</span>" +
            Site.renderGradeBadge(expert, { showNote: true }) +
            "</p>" +
          "</div>" +
          Site.renderStance(post.stance) +
        "</div>" +
        '<dl class="detail-grid">' +
          "<div><dt>專家等級</dt><dd>" +
            (expert
              ? Site.renderGradeBadge(expert, { showNote: true })
              : "未提供") +
          "</dd></div>" +
          "<div><dt>貼文 ID</dt><dd>" + Site.escapeHtml(post.id || "未提供") + "</dd></div>" +
          "<div><dt>發布時間</dt><dd class=\"meta\">" + Site.publishedTimeHtml(post) + "</dd></div>" +
          "<div><dt>原文連結</dt><dd>" +
            (post.sourceUrl
              ? '<a href="' + Site.escapeHtml(post.sourceUrl) + '" rel="noopener noreferrer" target="_blank">' + Site.escapeHtml(post.sourceUrl) + "</a>"
              : "未提供") +
          "</dd></div>" +
          "<div><dt>重點摘要</dt><dd>" + Site.escapeHtml(post.summary || "尚未提供") + "</dd></div>" +
          "<div><dt>涉及的公司或台股標的</dt><dd class=\"chips\">" + Site.renderTickers(post) + "</dd></div>" +
          "<div><dt>立場</dt><dd>" + Site.renderStance(post.stance) + "</dd></div>" +
          "<div><dt>判斷立場的依據</dt><dd>" + basisHtml(post) + "</dd></div>" +
          "<div><dt>公開範圍</dt><dd>" + Site.escapeHtml(Site.publicOnlyLabel(post.publicOnly)) + "</dd></div>" +
          (post.paywallNote
            ? "<div><dt>付費牆說明</dt><dd>" + Site.escapeHtml(post.paywallNote) + "</dd></div>"
            : "") +
          "<div><dt>收錄時間</dt><dd>" + Site.escapeHtml(Site.formatTaipei(post.collectedAt)) + "</dd></div>" +
        "</dl>";

      detail.addEventListener("click", function (event) {
        const chip = event.target.closest("[data-ticker-filter]");
        if (!chip) return;
        window.location.href = "index.html?ticker=" + encodeURIComponent(chip.getAttribute("data-ticker-filter") || "");
      });
    })
    .catch(function (error) {
      Site.showBanner(banner, { experts: [], posts: [] }, "<strong>資料讀取失敗</strong><p>" + Site.escapeHtml(error.message) + "</p>");
      renderMissing("無法載入資料", "請確認 data/experts.json 與 data/posts.json 可被讀取。");
    });
})();
