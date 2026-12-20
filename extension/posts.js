(() => {
  const add = (article) => {
    const bar = article.querySelector('[role="group"]');
    if (!bar || bar.querySelector("[data-taste-clip]")) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.dataset.tasteClip = "1";
    btn.title = "收藏到 Camus's Taste，由 Codex 整理";
    btn.setAttribute("aria-label", btn.title);
    btn.style.cssText =
      "display:inline-grid;place-items:center;border:none;border-radius:50%;width:30px;height:30px;background:transparent;color:#738198;cursor:pointer;flex-shrink:0";
    btn.innerHTML =
      '<svg viewBox="0 0 24 24" width="19" height="19" stroke="currentColor" fill="none" stroke-linejoin="round" stroke-width="1.9"><path d="M12 2 15 9 22 12 15 15 12 22 9 15 2 12 9 9Z"/></svg>';
    btn.onmouseenter = () => (btn.style.color = "#5360df");
    btn.onmouseleave = () => (btn.style.color = "#738198");
    btn.onclick = (e) => {
      if (!e.isTrusted) return;
      e.preventDefault();
      e.stopPropagation();
      const anchor =
        article.querySelector("time")?.closest("a") || article.querySelector('a[href*="/status/"]');
      const path = anchor?.getAttribute("href")?.match(/^\/[a-z0-9_]+\/status\/\d+/i)?.[0];
      const text = article.querySelector('[data-testid="tweetText"]')?.innerText || "";
      const author =
        article.querySelector('[data-testid="User-Name"]')?.innerText.replaceAll("\n", " ") || "";
      const photos = [
        ...new Set(
          Array.from(
            article.querySelectorAll("[data-testid=tweetPhoto] img,video[poster]"),
            (n) => n.poster || n.currentSrc || n.src,
          ),
        ),
      ].slice(0, 4);
      tasteClip.save({
        kind: "post",
        url: path ? location.origin + path : location.href,
        author,
        title: (author + " " + text.slice(0, 60).toWellFormed()).trim() || "X 帖子",
        text: text.slice(0, 64000).toWellFormed(),
        partial: text.length > 64000,
        photos,
        rect: tasteClip.bounds(article.getBoundingClientRect()),
      });
    };
    bar.append(btn);
  };
  const articles = 'article[data-testid="tweet"]';
  const scan = (node) => {
    if (node.nodeType !== 1) return;
    const article = node.closest(articles);
    if (article) add(article);
    node.querySelectorAll(articles).forEach(add);
  };
  scan(document.documentElement);
  new MutationObserver((ms) => {
    for (const m of ms) for (const n of m.addedNodes) scan(n);
  }).observe(document.body, { subtree: true, childList: true });
})();
