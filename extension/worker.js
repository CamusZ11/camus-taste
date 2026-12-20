const home = "http://127.0.0.1:18436/";
async function api(data) {
  let res;
  try {
    res = await fetch(home + "capture", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Taste": "clip" },
      body: JSON.stringify(data),
      signal: AbortSignal.timeout(18000),
    });
  } catch {
    throw Error("本机的 Camus's Taste 未响应，请检查服务后重试");
  }
  if (!res.ok) throw Error(res.status === 413 ? "素材太大，请缩小选区" : "未能写入 Camus's Taste，请重试");
  return res.json();
}
chrome.runtime.onInstalled.addListener(async () => {
  await chrome.contextMenus.removeAll();
  for (const [id, title, contexts] of [
    ["text", "收藏选中文字", ["selection"]],
    ["url", "收藏链接地址", ["link"]],
    ["page", "收藏当前网页", ["page"]],
    ["pick", "选取元素", ["page", "image"]],
    ["box", "框选截图", ["page", "image"]],
  ])
    chrome.contextMenus.create({
      id,
      title: "Camus's Taste · " + title,
      contexts,
      documentUrlPatterns: ["http://*/*", "https://*/*"],
    });
});
async function start(tab, kind, p = 0, info = {}) {
  if (!/^https?:/.test(tab.url || "")) throw Error("请在普通网页中使用");
  await chrome.action.setBadgeText({ text: "", tabId: tab.id });
  await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["snapshot.js", "capture.js"] });
  return chrome.tabs.sendMessage(
    tab.id,
    { kind, p, link: info.linkUrl, selection: info.selectionText },
    { frameId: 0 },
  );
}
async function quick(tab, kind, info) {
  try {
    const res = await start(tab, kind, 0, info);
    if (res?.error) throw Error(res.error);
  } catch (e) {
    await chrome.action.setBadgeText({ text: "!", tabId: tab.id });
    await chrome.action.setTitle({ title: e.message, tabId: tab.id });
  }
}
chrome.contextMenus.onClicked.addListener((info, tab) => quick(tab, info.menuItemId, info));
chrome.commands.onCommand.addListener((kind, tab) => quick(tab, kind));
function encode(blob) {
  return new Promise((ok, no) => {
    const r = new FileReader();
    r.onload = () => ok(r.result);
    r.onerror = no;
    r.readAsDataURL(blob);
  });
}
async function capture(tab, rect) {
  const before = await chrome.tabs.get(tab.id);
  if (!before.active || before.url !== tab.url) throw Error("请保持当前网页可见");
  const src = await chrome.tabs.captureVisibleTab(tab.windowId, { format: "png" });
  const after = await chrome.tabs.get(tab.id);
  if (!after.active || after.url !== tab.url) throw Error("网页已切换，未保存截图");
  const im = await createImageBitmap(await (await fetch(src)).blob());
  try {
    const sx = im.width / rect.vw,
      sy = im.height / rect.vh;
    const w = Math.round(rect.w * sx),
      h = Math.round(rect.h * sy);
    if (!(w > 1 && h > 1)) throw Error("请扩大选区");
    const scale = Math.min(1, 2400 / Math.max(w, h));
    const canvas = new OffscreenCanvas(Math.round(w * scale), Math.round(h * scale));
    canvas.getContext("2d").drawImage(im, rect.x * sx, rect.y * sy, w, h, 0, 0, canvas.width, canvas.height);
    return encode(await canvas.convertToBlob({ type: "image/jpeg", quality: 0.93 }));
  } finally {
    im.close();
  }
}
async function postPhoto(url) {
  const u = new URL(url);
  if (
    u.origin !== "https://pbs.twimg.com" ||
    !/^\/(media|amplify_video_thumb|ext_tw_video_thumb|tweet_video_thumb)\//.test(u.pathname)
  )
    return;
  if (u.pathname.startsWith("/media/")) u.searchParams.set("name", "large");
  const res = await fetch(u, { credentials: "omit", redirect: "error", signal: AbortSignal.timeout(6000) });
  if (!res.ok) return;
  const blob = await res.blob();
  if (blob.size < 3 * 1024 * 1024 && /^image\/(jpeg|png|webp)$/.test(blob.type)) return encode(blob);
}
async function handle(msg, sender) {
  if (msg.op === "start" && sender.url === chrome.runtime.getURL("popup.html"))
    return start(await chrome.tabs.get(msg.tab), msg.kind, msg.p);
  if (msg.op === "projects") return api({ op: "projects" });
  if (!sender.tab || sender.frameId !== 0) throw Error("无效来源");
  if (msg.op === "open") return chrome.tabs.create({ url: home + "#" + Number(msg.p) + "/0/saved" });
  if (msg.op === "undo" || msg.op === "update") return api(msg);
  if (msg.op !== "add") throw Error("无效操作");
  const images = [];
  let screenshot = false,
    downloaded = 0;
  if (msg.rect) {
    try {
      images.push(await capture(sender.tab, msg.rect));
      screenshot = true;
    } catch (e) {
      if (msg.kind !== "post" && !msg.html) throw Error("截图失败，请保持页面可见，稍后重试");
    }
  }
  if (msg.kind === "post" && ["x.com", "twitter.com"].includes(new URL(sender.url).hostname)) {
    const media = await Promise.all(
      (msg.photos || []).slice(0, 4).map((url) => postPhoto(url).catch(() => null)),
    );
    images.push(...media.filter(Boolean));
    downloaded = media.filter(Boolean).length;
  }
  if (msg.kind === "post" && !msg.text && !images.length) throw Error("帖子内容未能读取，请用工具栏框选截图");
  const result = await api({ ...msg, images });
  let partial =
    msg.html && !screenshot ? "已存网页代码，未截屏" : msg.partial ? "已收藏，内容较长，仅保存部分" : "";
  if (msg.kind === "post") {
    if (!screenshot)
      partial = downloaded ? "✓ 已收藏帖子和配图，未截屏" : "已收藏帖子文字和链接，可用框选补存截图";
    if (downloaded < (msg.photos || []).length) partial = "帖子已收藏，部分配图未保存，可用工具栏框选补存";
  }
  return { ...result, partial };
}
chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  handle(msg, sender).then(reply, (e) => reply({ error: e.message }));
  return true;
});
