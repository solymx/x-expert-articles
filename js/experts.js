(function () {
  const list = document.getElementById("expert-list");
  const count = document.getElementById("expert-count");
  const banner = document.getElementById("status-banner");

  function postCount(posts, expert) {
    return posts.filter(function (post) {
      const handle = Site.normalizeHandle(post.xHandle);
      return (expert.handle && handle === expert.handle) || post.expertName === expert.name;
    }).length;
  }

  Site.loadCatalog()
    .then(function (catalog) {
      Site.showBanner(banner, catalog);
      const experts = Site.uniqueExperts(catalog);

      if (Site.catalogIsUndelivered(catalog) || !experts.length) {
        count.textContent = "0 位專家";
        list.innerHTML =
          '<div class="empty-state">' +
          "<h3>專家名單尚未交付</h3>" +
          "<p>名單交付前，不會列出任何專家帳號。</p>" +
          "</div>";
        return;
      }

      count.textContent = experts.length + " 位專家";
      list.innerHTML = experts.map(function (expert) {
        const browseUrl = "index.html?expert=" + encodeURIComponent(expert.handle || expert.name);
        const profile = expert.profileUrl
          ? '<a href="' + Site.escapeHtml(expert.profileUrl) + '" rel="noopener noreferrer" target="_blank">X 帳號 @' + Site.escapeHtml(expert.handle) + "</a>"
          : "";
        const longform = expert.longformUrl
          ? '<a href="' + Site.escapeHtml(expert.longformUrl) + '" rel="noopener noreferrer" target="_blank">' + Site.escapeHtml(expert.longformNote || "長文連結") + "</a>"
          : (expert.longformNote ? "<span>" + Site.escapeHtml(expert.longformNote) + "</span>" : "");
        const collected = postCount(catalog.posts, expert);
        const collectedLabel = collected ? "已收錄 " + collected + " 篇" : "尚無已收錄文章";
        return (
          '<article class="expert-card">' +
            "<h3>" + Site.escapeHtml(expert.name) + "</h3>" +
            '<p class="meta"><span>@' + Site.escapeHtml(expert.handle || "未提供帳號") + "</span>" +
            Site.renderGradeBadge(expert) +
            "<span>" + collectedLabel + "</span></p>" +
            (expert.gradeNote
              ? '<p class="grade-note">' + Site.escapeHtml(expert.gradeNote) + "</p>"
              : "") +
            (expert.longformNote && !expert.longformUrl
              ? '<p class="muted">' + Site.escapeHtml(expert.longformNote) + "</p>"
              : "") +
            '<div class="card-links">' +
              '<a href="' + browseUrl + '">查看此專家的整理</a>' +
              profile +
              (expert.longformUrl ? longform : "") +
            "</div>" +
          "</article>"
        );
      }).join("");
    })
    .catch(function (error) {
      Site.showBanner(banner, { experts: [], posts: [] }, "<strong>資料讀取失敗</strong><p>" + Site.escapeHtml(error.message) + "</p>");
      list.innerHTML =
        '<div class="empty-state"><h3>無法載入資料</h3><p>請確認 data/experts.json 與 data/posts.json 可被讀取。</p></div>';
    });
})();
