"use strict";
const $ = (s) => document.querySelector(s),
  root = $("#app"),
  modal = $("#modal");
const icons = {
  race: "M3 5h7v14H3z M14 5h7v14h-7z",
  book: "M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4z",
  heart: "M20 5.5C17 2.5 13.8 4 12 6c-1.8-2-5-3.5-8-.5S2 12 4 14l8 7 8-7c2-2 3-5.5 0-8.5Z",
  inbox: "M3 13l3-9h12l3 9v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z M3 13h5l2 3h4l2-3h5",
  prefs: "M4 6h5m4 0h7M4 12h10m4 0h2M4 18h2m4 0h10 M9 4h4v4H9z M14 10h4v4h-4z M6 16h4v4H6z",
  history: "M3 11a9 9 0 1 1 2 7M3 4v7h6m3-4v5l3 2",
  skill: "M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z M19 2v4M17 4h4",
  plus: "M5 12h14M12 5v14",
  web: "M4 4h16a1 1 0 0 1 1 1v14H3V5zM3 9h18M6 6.5h.3M9 6.5h.3",
  diagram: "M9 3h6v5H9zM3 16h6v5H3zM15 16h6v5h-6zM12 8v4m-6 4v-4h12v4",
  text: "M4 7V4h16v3M12 4v16m-4 0h8",
  down: "M6 9l6 6 6-6",
  right: "M9 5l7 7-7 7",
  folder: "M3 6a1 1 0 0 1 1-1h6l2 2h8a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z",
  zoom: "M8 4H4v4m16 0V4h-4M4 16v4h4m8 0h4v-4",
  check: "M4 12l5 5L20 6",
  x: "M6 6l12 12M6 18L18 6",
  msg: "M4 4h16a1 1 0 0 1 1 1v12H9l-6 4V5a1 1 0 0 1 1-1zM7 9h10M7 13h6",
  mouse: "M4 3l6 18 3-8 8-3-17-7z M14 14l6 6",
  merge: "M5 4v3a5 5 0 0 0 5 5h9M5 20v-3a5 5 0 0 1 5-5m6-4 4 4-4 4",
  menu: "M4 6h16M4 12h16M4 18h16",
  lock: "M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3",
  globe: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3a14 14 0 0 0 0 18 14 14 0 0 0 0-18",
  trash: "M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7",
  back: "M20 12H4m6-6-6 6 6 6",
  info: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5m0-9v.3",
  copy: "M9 9h11v12H9zM5 15H3V3h11v2",
  edit: "M4 16L16 4l4 4L8 20H4zM14 6l4 4",
  refresh: "M20 10a8 8 0 1 0-2 8m2-14v6h-6",
  eye: "M2 12q10-16 20 0-10 16-20 0M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
};
const ic = (k) =>
  k
    ? '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
      icons[k] +
      '"/></svg>'
    : "";
const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
const btn = (act, t, k = "", cl = "btn", tip = "") =>
  '<button type="button" class="' +
  cl +
  '" data-do="' +
  esc(act) +
  '" ' +
  (tip ? 'title="' + esc(tip) + '" aria-label="' + esc(tip) + '"' : "") +
  ">" +
  ic(k) +
  esc(t) +
  "</button>";
const ib = (act, k, tip, on = false) => btn(act, "", k, "icon" + (on ? " on" : ""), tip);
const tag = (t, cl = "") => '<span class="tag ' + cl + '">' + esc(t) + "</span>";
const L = "ABC",
  domains = ["网页", "功能图", "文字"],
  ds = ["web", "diagram", "text"],
  projects = [],
  names = ["月度经营概览", "经营数据流向图", "月度经营简报"];
const styles = [
  ["简洁看板", "杂志简报", "深色监控"],
  ["分层架构", "业务流程", "系统拓扑"],
  ["结论先行", "现场叙述", "行动清单"],
];
const units = [
  ["指标区", "趋势图", "渠道构成"],
  ["订单节点", "成本节点", "汇总连线", "核算节点", "分发连线", "看板节点", "简报节点"],
  ["标题", "开头", "分析", "建议"],
];
const dims = [
  ["信息层级", "图表表达", "信息密度"],
  ["节点样式", "线条路径", "图形布局"],
  ["表达方式", "内容组织", "视觉排版"],
];
const navs = {
  arena: ["审美赛马", "race"],
  saved: ["灵感收藏", "book"],
  pending: ["待确认", "inbox"],
  prefs: ["我的偏好", "prefs"],
  history: ["演变历史", "history"],
  skill: ["Skill 可用内容", "skill"],
};
const sentences = [
  [
    "利润没跟上销售增长",
    ["11 月销售额为 128.6 万元，同比增长 18.4%。", "毛利率却从 32.1% 降至 29.6%。"],
    ["折扣订单增长最快，主要集中在线上渠道。", "每卖出 100 元商品，毛利比去年同期少了 2.5 元。"],
    ["下周先复盘折扣最大的 10 个单品。", "按渠道核对毛利变化，再决定是否继续促销。"],
  ],
  [
    "多卖了，为什么赚得少了？",
    [
      "翻看 11 月的订单，我先注意到销售额涨了 18.4%，达到 128.6 万元。",
      "再看毛利率，去年同期还有 32.1%，现在只剩 29.6%。",
    ],
    ["问题出在哪儿？线上渠道的折扣订单增速最快。", "同样卖出 100 元，我们能留下的毛利少了 2.5 元。"],
    ["我想先挑出折扣最大的 10 个单品。", "下周逐个看看各渠道还能赚多少，再定促销要不要继续。"],
  ],
  [
    "下周先查这 10 个单品",
    ["11 月销售额 128.6 万元，同比增加 18.4%。", "毛利率 29.6%，去年同期为 32.1%。"],
    ["优先看线上渠道，这里的折扣订单增长最快。", "按每百元销售额计算，毛利同比少了 2.5 元。"],
    ["下周由运营列出折扣最大的 10 个单品。", "财务按渠道核算毛利变化，复盘后决定是否续促。"],
  ],
];
const uid = () => Math.random().toString(36).slice(2, 11);
let s,
  version,
  stored,
  sending = false,
  canSave = true,
  editTimer;
const headers = { "X-Taste": "1", "Content-Type": "application/json" };
function fail(message) {
  canSave = false;
  const alert = document.getElementById("sync");
  alert.hidden = false;
  alert.textContent = message + "。未写入的操作请先保留，刷新后重试。";
}
let clips = [],
  clipRequest = 0;
async function refreshClips() {
  const n = ++clipRequest;
  const resp = await fetch("/clips", { headers });
  if (!resp.ok) throw Error("无法读取采集内容");
  const next = await resp.json();
  if (n !== clipRequest) return;
  const changed = JSON.stringify(next) !== JSON.stringify(clips);
  clips = next;
  const panel = modal?.querySelector(".source-panel");
  if (changed && panel && modal.open) {
    const latest = clips.find((x) => x.id === panel.dataset.clip);
    if (!latest || (latest.p !== p() && !latest.share)) close();
    else if (
      panel.dataset.version !== (latest.sourceVersion || "") ||
      panel.dataset.status !== latest.status
    ) {
      const details = modal.querySelector(".clip-analysis");
      if (details) details.innerHTML = analysisDetails(latest);
      modal.querySelector(".clip-status").textContent = statuses[latest.status];
      modal.querySelector(".dtop h2").textContent = latest.analysis?.title || latest.title;
      const boxes = [...modal.querySelectorAll("input[name=groups]")];
      if (!boxes.some((x) => x.defaultChecked !== x.checked))
        for (const box of boxes) box.checked = box.defaultChecked = latest.groups.includes(+box.value);
      showSources(latest, panel);
    }
  }
  if (changed && page === "saved" && $("#results")) $("#results").innerHTML = results();
  if (changed && page === "skill") renderPage();
}
async function clipAction(op, data) {
  try {
    const res = await fetch("/capture", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Taste": "clip" },
      body: JSON.stringify({ op, ...data }),
    });
    if (!res.ok) throw Error();
    await refreshClips();
    close();
    renderPage();
    return true;
  } catch {
    notice("未能更新收藏，请刷新后重试");
    return false;
  }
}
function checkClips() {
  if (s) refreshClips().catch(() => notice("暂时无法同步本地收藏"));
}
window.addEventListener("focus", checkClips);
setInterval(() => {
  if (!document.hidden && page === "saved" && clips.some((a) => ["pending", "retry"].includes(a.status)))
    checkClips();
}, 2500);
async function load() {
  try {
    let resp = await fetch("/state", { headers });
    if (!resp.ok) throw Error();
    [version, s] = await resp.json();
    await refreshClips();
    projects.splice(0, projects.length, ...s.projects);
    stored = JSON.stringify(s);
    const [, pid, domain, section] = location.hash.match(/^#(\d+)\/([012])\/(pending|arena|saved)$/) || [];
    if (section && projects[pid]) {
      s.project = +pid;
      s.d = +domain;
      page = section;
    }
    history.replaceState(null, "", "/");
    layout();
  } catch {
    fail("无法读取本机审美库");
  }
}
window.addEventListener("hashchange", () => {
  if (location.hash && !sending && !editTimer && canSave) location.reload();
});
window.addEventListener("beforeunload", (e) => {
  if (editTimer || sending || !canSave) {
    e.preventDefault();
    e.returnValue = true;
  }
});

let page = "arena",
  filter = -1,
  query = "",
  mode = 0,
  zoom = -1,
  toastTimer;
const d = () => s.d,
  p = () => s.project,
  now = () =>
    new Date().toLocaleString("zh-CN", {
      month: "numeric",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }),
  byId = (a, id) => a.find((x) => x.id === id);
async function save() {
  if (sending || !canSave) return;
  sending = true;
  try {
    let data;
    while ((data = JSON.stringify(s)) !== stored) {
      const res = await fetch("/state", { headers, method: "PUT", body: "[" + version + "," + data + "]" });
      if (!res.ok) {
        fail(
          res.status === 409
            ? "其他窗口或 Skill 已更新审美库，未覆盖新数据"
            : "本次保存失败，请检查服务及素材大小",
        );
        return;
      }
      version = await res.json();
      stored = data;
    }
  } catch {
    fail("未能连接本地服务");
  } finally {
    sending = false;
  }
}
window.addEventListener("focus", async () => {
  if (!s || editTimer || sending || !canSave || modal.open) return;
  try {
    const resp = await fetch("/state", { headers });
    const [v, next] = await resp.json();
    if (v > version && !editTimer && !sending && canSave && !modal.open) {
      next.project = s.project;
      next.d = s.d;
      version = v;
      s = next;
      stored = JSON.stringify(s);
      projects.splice(0, projects.length, ...s.projects);
      layout();
      notice("已同步审美库");
    }
  } catch {
    notice("暂时无法同步审美库");
  }
});

function notice(t) {
  if (!canSave) t = "尚未保存，请查看顶部提示";
  let el = $("#toast");
  (modal.open ? modal : document.body).append(el);
  el.textContent = t;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (el.textContent = ""), 3000);
}
function fresh(title = names[d()]) {
  return { id: uid(), title, round: 1, picks: {}, notes: {}, feedback: "", focus: "", basis: null };
}
function run() {
  return (s.runs[p() + "-" + d()] ??= fresh());
}
function log(text, extra = {}) {
  s.logs.unshift({ text, p: p(), d: d(), time: now(), ...extra });
}
function srcAt(m, k) {
  return m[k] ?? m[String(k).split(".")[0]] ?? 0;
}
const chosen = (m, k, i) =>
  srcAt(m, k) === i && (m[k] !== undefined || m[String(k).split(".")[0]] !== undefined);
const parts = (dom = d(), spec = run().spec) => (spec ? spec.parts.map((a) => a.label) : units[dom]);
const styleNames = () => (run().spec ? ["方案一", "方案二", "方案三"] : styles[d()]);
const label = (dom, k, spec = run().spec) =>
  parts(dom, spec)[parseInt(k)] +
  (String(k).includes(".") ? " · 第" + (+String(k).split(".")[1] + 1) + "句" : "");
function detail(m, dom) {
  return Object.keys(m)
    .map((k) => label(dom, k) + " " + L[m[k]])
    .join(" ／ ");
}
function stamp(i, k, m) {
  const on = chosen(m, k, i),
    noted = run().notes[i + "-" + k];
  return (
    '<span class="stamp">' +
    ic(on ? "check" : "plus") +
    (on ? "已选" : "采用") +
    '</span><button type="button" class="annot ' +
    (noted ? "noted" : "") +
    '" data-do="note:' +
    i +
    ":" +
    k +
    '" title="批注' +
    esc(label(d(), k)) +
    '">' +
    ic("msg") +
    (noted ? "已批注" : "批注") +
    "</button>"
  );
}
function pickAttrs(i, k, m, extra = "") {
  return (
    'class="piece ' +
    extra +
    (chosen(m, k, i) ? " chosen" : "") +
    '" role="button" tabindex="0" aria-pressed="' +
    chosen(m, k, i) +
    '" aria-label="选择 ' +
    L[i] +
    " " +
    esc(label(d(), k)) +
    '" data-do="pick:' +
    i +
    ":" +
    k +
    '"'
  );
}

function chart(i, variant) {
  let id = uid(),
    val = [31, 40, 36, 50, 45, 60, 56, 68, 57, 72, 83, 78, 91],
    points = val.map((v, j) => [24 + j * 19.4, 100 - v * 0.93]);
  let path = points.reduce(
    (a, [x, y], j) =>
      j
        ? a + " C" + (x - 10) + " " + points[j - 1][1] + " " + (x - 10) + " " + y + " " + x + " " + y
        : "M" + x + " " + y,
    "",
  );
  let grid = [0, 1, 2, 3]
    .map(
      (j) =>
        '<path d="M24 ' +
        (9 + j * 27) +
        'h235" stroke="var(--hair)" stroke-dasharray="3 3"/><text x="0" y="' +
        (12 + j * 27) +
        '">' +
        [9, 6, 3, 0][j] +
        "</text>",
    )
    .join("");
  let out =
    '<svg class="graph" viewBox="0 0 264 108" preserveAspectRatio="none" fill="none"><defs><linearGradient id="' +
    id +
    '" x2="0" y2="1"><stop stop-color="var(--accent)" stop-opacity=".29"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></linearGradient></defs><g font-size="7.6" fill="var(--mid)">' +
    grid +
    [1, 5, 10, 15, 20, 25, 30]
      .map((n, j) => '<text text-anchor="middle" x="' + (28 + j * 37.5) + '" y="105">' + n + "日</text>")
      .join("") +
    "</g>";
  if (i === 1 || variant === 1)
    out += val
      .map(
        (n, j) =>
          '<rect x="' +
          (26 + 18 * j) +
          '" y="' +
          (90 - n * 0.84) +
          '" width="12" height="' +
          n * 0.84 +
          '" rx="1.8" fill="var(--accent)" opacity="' +
          (j === 12 ? 1 : 0.36 + j * 0.033) +
          '"/>',
      )
      .join("");
  else {
    let line =
      i === 2
        ? "M24 76L41 71 52 74 66 55 77 60 94 46 106 49 120 32 139 44 157 37 170 45 184 24 194 34 208 25 223 31 234 19 244 26 257 14"
        : path;
    out +=
      '<path d="' +
      line +
      ' L257 90 H24Z" fill="url(#' +
      id +
      ')"/><path d="M24 81L43 75 62 78 81 66 100 72 121 60 140 63 160 51 179 57 200 47 218 51 237 38 257 41" stroke="' +
      (i === 2 ? "#8b91f8" : "#aabbd8") +
      '" stroke-width="1.5" stroke-dasharray="' +
      (i === 2 ? "0" : "3 3") +
      '"/><path d="' +
      line +
      '" stroke="var(--accent)" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round"/><circle cx="257" cy="15" r="3.5" fill="var(--accent)" stroke="var(--bg)" stroke-width="1.5"/>';
  }
  return out + "</svg>";
}
function dash(i, k, v = 0, palette = i) {
  if (k == 0 && i === 2)
    return '<div class="micro"><b><span style="color:var(--accent)">● </span> 经营概览</b><span>2026 / 11</span></div><div class="micro" style="margin-top:3.5cqw"><div><div class="subtle">销售额（万元）</div><div class="sumVal" style="margin-top:1cqw">128.6</div></div><svg viewBox="0 0 110 40" width="41%" fill="none"><path d="M0 34L12 30 17 33 29 21 40 26 54 14 67 22 75 17 82 19 96 6 100 12 109 3V40H0Z" fill="var(--accent)" opacity=".13"/><path d="M0 34L12 30 17 33 29 21 40 26 54 14 67 22 75 17 82 19 96 6 100 12 109 3" stroke="var(--accent)" stroke-width="2"/></svg></div><div class="metrics"><div class="metric"><span>同比</span><b style="color:var(--accent)">+18.4%</b></div><div class="metric"><span>订单量</span>8,246</div><div class="metric"><span>毛利率</span>29.6%</div></div>';
  if (k == 0)
    return (
      '<div class="micro"><b>' +
      (i === 1 ? "经营月报" : i === 2 ? "实时经营概览" : "经营概览") +
      '</b><span class="cal">2026 年 11 月 ﹀</span></div><div class="subtle" style="margin-top:3.5cqw">销售额</div><div class="micro" style="margin-top:1cqw;justify-content:' +
      (i === 1 ? "space-between" : "flex-start") +
      ';gap:4cqw"><div class="sumVal">128.6<em>万元</em></div><div class="change">↗ 18.4% <span>同比</span></div></div><div class="metrics"><div class="metric"><span>订单量</span>8,246</div><div class="metric"><span>客单价</span>¥156</div><div class="metric"><span>毛利率</span>29.6%</div></div>'
    );
  if (k == 1)
    return (
      '<div class="micro"><b>' +
      (i === 1 ? "销售走势" : "销售趋势（万元）") +
      "</b><span>" +
      (i === 1
        ? "单位：万元"
        : '<span style="color:var(--accent)">●</span> 本月　<span style="color:' +
          (i === 2 ? "#999bff" : "#a4b4d0") +
          '">●</span> 上月') +
      "</span></div>" +
      chart(i, v)
    );
  let colors = [
    ["#366ae8", "#84adfc", "#ccdafa"],
    ["#ca5628", "#ef9c66", "#edd4bd"],
    ["#48ddc2", "#868af0", "#49709a"],
  ][palette];
  if (i === 2)
    return (
      '<div class="micro"><b>渠道构成</b><span>按销售额</span></div><div style="display:flex;gap:.8cqw;margin:4cqw 0 3cqw;height:4cqw;overflow:hidden;border-radius:1cqw">' +
      colors.map((c, n) => '<div style="background:' + c + ";flex:" + [56, 31, 13][n] + '"></div>').join("") +
      '</div><div class="micro">' +
      ["线上商城", "线下门店", "其他渠道"]
        .map(
          (t, n) =>
            '<div><div class="flex" style="gap:1cqw"><i class="sw" style="background:' +
            colors[n] +
            '"></i><span>' +
            t +
            '</span></div><b style="font-size:4.7cqw;font-weight:550">' +
            [56, 31, 13][n] +
            "%</b></div>",
        )
        .join("") +
      "</div>"
    );
  let lg = ["线上商城", "线下门店", "其他渠道"]
    .map(
      (t, j) =>
        '<div><i class="sw" style="background:' +
        colors[j] +
        '"></i>' +
        t +
        (i === 1
          ? '<div class="track" style="margin:0 2cqw"><div style="width:' +
            [90, 49, 22][j] +
            "%;background:" +
            colors[j] +
            '"></div></div>'
          : "") +
        "<strong>" +
        [56, 31, 13][j] +
        "%</strong></div>",
    )
    .join("");
  return (
    '<div class="micro"><b>渠道构成</b><span>按销售额</span></div><div class="dist">' +
    (i === 1
      ? ""
      : '<div class="ring" style="background:conic-gradient(' +
        colors[0] +
        " 0 55%,var(--bg) 55% 56%," +
        colors[1] +
        " 56% 86%,var(--bg) 86% 87%," +
        colors[2] +
        ' 87% 99%,var(--bg) 99%)"></div>') +
    '<div class="legend" style="' +
    (i === 1 ? "gap:2.8cqw;margin-top:1cqw" : "") +
    '">' +
    lg +
    "</div></div>"
  );
}
function diagram(f, m, live, base) {
  const c = ["#3365db", "#b35825", "#4de3bf"],
    bg = ["#fff", "#fffaf0", "#112036"],
    box = ["#edf4ff", "#f6e8cf", "#1c3947"],
    fg = ["#172844", "#402b21", "#eef4f8"];
  let t =
    '<svg class="flow" viewBox="0 0 300 366"><text x="150" y="29" text-anchor="middle" font-size="12" font-weight="600" fill="var(--fg)">从订单到经营报表</text>';
  function open(k) {
    let i = f(k),
      on = chosen(m, k, i);
    return (
      "<g " +
      (live && (!base || k === base.focus)
        ? 'role="button" aria-label="选择 ' +
          L[i] +
          " " +
          units[1][k] +
          '" tabindex="0" data-do="pick:' +
          i +
          ":" +
          k +
          '" class="node ' +
          (on ? "sel" : "") +
          '"'
        : "") +
      "><title>" +
      units[1][k] +
      "</title>"
    );
  }
  for (let k of [2, 4]) {
    let i = f(k),
      up = k === 2,
      Y = up ? 99 : 221,
      chosenLine = live && chosen(m, k, i);
    t +=
      open(k) +
      '<rect class="border" x="30" y="' +
      (Y + 1) +
      '" width="240" height="64" rx="6" fill="transparent" stroke="transparent"/>';
    for (let x of [78, 222]) {
      let a = up ? x : 150,
        b = up ? 150 : x;
      let path =
        "M" +
        a +
        " " +
        Y +
        (i === 0
          ? "v31H" + b + "v33"
          : i === 1
            ? " Q" + a + " " + (Y + 44) + " " + b + " " + (Y + 64)
            : " L" + b + " " + (Y + 64));
      t +=
        '<path d="' +
        path +
        '" fill="none" stroke="' +
        c[i] +
        '" stroke-width="1.8" stroke-dasharray="' +
        (i === 2 ? "4 3" : "none") +
        '"/><path d="M' +
        (b - 4) +
        " " +
        (Y + 58) +
        'l4 7 4-7Z" fill="' +
        c[i] +
        '"/>';
    }
    t +=
      '<rect x="114" y="' +
      (Y + 20) +
      '" width="72" height="22" rx="10" fill="' +
      bg[i] +
      '"/><text x="150" y="' +
      (Y + 35) +
      '" font-size="10" text-anchor="middle" fill="' +
      c[i] +
      '">' +
      (chosenLine ? "✓ " : "") +
      (up ? "数据汇总" : "结果分发") +
      "</text></g>";
  }
  for (let [k, x, y, name, sub] of [
    [0, 78, 71, "订单数据", "销售 · 退款"],
    [1, 222, 71, "成本数据", "采购 · 物流"],
    [3, 150, 193, "利润核算", "统一计算口径"],
    [5, 78, 313, "经营看板", "分渠道查看"],
    [6, 222, 313, "月度简报", "面向管理层"],
  ]) {
    let i = f(k),
      on = live && chosen(m, k, i);
    t +=
      open(k) +
      '<rect class="border" x="' +
      (x - 55) +
      '" y="' +
      (y - 28) +
      '" width="110" height="56" rx="' +
      [8, 1, 14][i] +
      '" fill="' +
      (k === 3 ? c[i] : box[i]) +
      '" stroke="' +
      c[i] +
      '" stroke-width=".8"/><g fill="' +
      (k === 3 ? (i === 2 ? "#122035" : "#fff") : fg[i]) +
      '" text-anchor="middle"><text x="' +
      x +
      '" y="' +
      (y - 2) +
      '" font-size="12.5" font-weight="600">' +
      name +
      '</text><text x="' +
      x +
      '" y="' +
      (y + 14) +
      '" font-size="9.5" opacity=".8">' +
      sub +
      "</text></g>" +
      (on
        ? '<circle cx="' +
          (x + 48) +
          '" cy="' +
          (y - 22) +
          '" r="9" fill="#5261e3"/><text x="' +
          (x + 48) +
          '" y="' +
          (y - 18) +
          '" fill="white" text-anchor="middle" font-size="11">✓</text>'
        : "") +
      "</g>";
  }
  return t + "</svg>";
}
function art(
  dom,
  i,
  m = {},
  live = false,
  base = null,
  gran = mode,
  palette = null,
  spec = live ? run().spec : null,
) {
  const f = (k) =>
    base && String(k).split(".")[0] !== String(base.focus)
      ? srcAt(base.picks, k)
      : i === -1
        ? srcAt(m, k)
        : i;
  let h = "",
    first = f(0);
  if (spec) {
    const wrap = (k, content) =>
      live && (!base || base.focus === k)
        ? "<div " + pickAttrs(f(k), k, m) + ">" + content + stamp(f(k), k, m) + "</div>"
        : "<div>" + content + "</div>";
    const layers = spec.parts
      .map((part, k) => {
        const value = part.variants[f(k)];
        if (dom === 0)
          return wrap(
            k,
            '<iframe title="' +
              esc(part.label) +
              '" sandbox="" tabindex="-1" height="' +
              Number(part.height || 180) +
              '" srcdoc="' +
              esc(
                '<meta http-equiv="Content-Security-Policy" content="default-src &apos;none&apos;;style-src &apos;unsafe-inline&apos;;img-src data:"><style>body{margin:0;font:14px system-ui}</style>' +
                  value,
              ) +
              '"></iframe>',
          );
        if (dom === 1)
          return (
            '<img alt="' +
            esc(part.label) +
            '" src="data:image/svg+xml;charset=utf-8,' +
            encodeURIComponent(value) +
            '">'
          );
        return wrap(k, '<p class="wrap">' + esc(value) + "</p>");
      })
      .join("");
    const targets =
      dom === 1 && live
        ? spec.parts.map((part, k) => wrap(k, "<span>" + esc(part.label) + "</span>")).join("")
        : "";
    return (
      '<div class="custom custom' + dom + '"><div class="layers">' + layers + "</div>" + targets + "</div>"
    );
  }
  if (dom === 0)
    h = units[dom]
      .map((u, k) => {
        let j = f(k);
        let cls = "block s" + j + " " + ["summary", "trend", "channel"][k];
        return (
          "<div " +
          (live && (!base || k == base.focus) ? pickAttrs(j, k, m, cls) : 'class="' + cls + '"') +
          ">" +
          dash(j, k, 0, palette ?? j) +
          (live && (!base || k == base.focus) ? stamp(j, k, m) : "") +
          "</div>"
        );
      })
      .join("");
  if (dom === 1) h = diagram(f, m, live, base);
  if (dom === 2) {
    h =
      '<div class="intro">11 月经营手记</div>' +
      units[2]
        .map((u, k) => {
          let j = f(k),
            can = live && (!base || k == base.focus),
            para = can && (!gran || k === 0);
          return (
            "<div " +
            (para ? pickAttrs(j, k, m) : "") +
            ">" +
            (k === 0
              ? "<h3>" + sentences[j][0] + "</h3>"
              : [0, 1]
                  .map((n) => {
                    let key = k + "." + n,
                      b = f(key);
                    return (
                      "<span " +
                      (can && gran
                        ? 'role="button" tabindex="0" aria-label="选择 ' +
                          L[b] +
                          " " +
                          label(2, key) +
                          '" data-do="pick:' +
                          b +
                          ":" +
                          key +
                          '" class="sentence ' +
                          (chosen(m, key, b) ? "sel" : "") +
                          '"'
                        : "") +
                      ">" +
                      sentences[b][k][n] +
                      "</span>"
                    );
                  })
                  .join("")) +
            (para ? stamp(j, k, m) : "") +
            "</div>"
          );
        })
        .join("");
  }
  return (
    '<div class="work ' +
    (live ? "" : "static") +
    '" ' +
    (live ? "" : "inert") +
    '><div class="art s' +
    first +
    " " +
    ["dash", "map", "story"][dom] +
    '">' +
    h +
    "</div></div>"
  );
}
function rulesFor(dom) {
  return s.rules.filter((r) => r.status === "prefs" && r.d === dom && (!r.local || r.p === p()));
}
function available() {
  return [...clips, ...s.assets].filter((a) => a.p === p() || a.share);
}
function pending() {
  return s.rules.filter((r) => r.status === "pending" && r.p === p());
}
const opts = (list, selected) =>
  list
    .map(
      (n, i) => '<option value="' + i + '" ' + (i == selected ? "selected" : "") + ">" + esc(n) + "</option>",
    )
    .join("");
const tabs = (prefix, list, active, icon = []) =>
  '<div class="tabs">' +
  list.map((n, i) => btn(prefix + ":" + i, n, icon[i], active === i ? "on" : "")).join("") +
  "</div>";
const brand =
  '<svg viewBox="0 0 36 36" aria-hidden="true">' +
  Array.from(
    { length: 8 },
    (_, i) =>
      '<ellipse transform="rotate(' +
      i * 45 +
      ' 18 18)" cx="18" cy="8.5" rx="4.3" ry="8.3" fill="hsl(' +
      (229 + i * 3) +
      " 73% " +
      (51 + i * 2.2) +
      '%)"/>',
  ).join("") +
  "</svg>";
function layout() {
  let nav = (k) =>
    '<button class="nav ' +
    (page == k ? "on" : "") +
    '" data-do="nav:' +
    k +
    '">' +
    ic(navs[k][1]) +
    navs[k][0] +
    (k === "pending" && pending().length ? '<span class="num">' + pending().length + "</span>" : "") +
    "</button>";
  root.innerHTML =
    '<div class="drawer" data-do="drawer"></div><aside><div class="brand flex">' +
    brand +
    "Camus's Taste</div><nav>" +
    nav("arena") +
    nav("saved") +
    '<div class="group">审美档案</div>' +
    nav("pending") +
    nav("prefs") +
    nav("history") +
    '<div class="group">跨项目</div>' +
    nav("skill") +
    '</nav><div class="foot flex"><div class="avatar">C</div><div class="grow"><b>个人空间</b><small>本地审美库</small></div>' +
    ib("about", "info", "关于 Camus's Taste") +
    '</div></aside><main><header class="top">' +
    btn("drawer", "", "menu", "icon mobile", "菜单") +
    '<div class="project">' +
    ic("folder") +
    '<select id="project" aria-label="切换项目">' +
    opts(projects, p()) +
    '<option value="add">＋ 新建项目</option></select>' +
    ic("down") +
    '</div><span style="color:#b8bfcc">/</span><span class="muted">' +
    navs[page][0] +
    '</span><div class="grow"></div>' +
    btn("history", "最近记录", "history", "bare hideSm") +
    btn("new", "示例赛马", "plus", "btn") +
    '</header><div class="content" id="content"></div></main>';
  renderPage();
}
function renderPage() {
  const pos = $(".grid")?.scrollLeft || 0;
  $("#content").innerHTML = page === "arena" ? arena() : library();
  if ($(".grid")) $(".grid").scrollLeft = pos;
  save();
}
function go(k) {
  if (k === "saved" || k === "skill") checkClips();
  page = k;
  filter = -1;
  query = "";
  zoom = -1;
  layout();
  window.scrollTo(0, 0);
}
function board(i) {
  let r = run(),
    isBase =
      parts().every((_, k) => r.picks[k] === i) &&
      !Object.keys(r.picks).some((k) => k.includes(".") && r.picks[k] !== i),
    marked = s.assets.some((a) => a.p === p() && a.key === r.id + "-" + r.round + "-" + i);
  return (
    '<section class="board"><div class="between boardTop"><div class="flex"><span class="letter l' +
    i +
    '">' +
    L[i] +
    "</span><strong>" +
    styleNames()[i] +
    '</strong></div><div class="flex actions">' +
    ib("note:" + i + ":all", "msg", "评价方案 " + L[i], !!r.notes[i + "-all"]) +
    ib("collect:" + i, "book", "收藏方案 " + L[i], marked) +
    ib("zoom:" + i, "zoom", "放大方案 " + L[i]) +
    "</div></div>" +
    art(d(), i, r.picks, true, r.basis) +
    btn(
      "base:" + i,
      isBase ? "已采用整稿" : r.basis ? "采用此变体" : "采用整稿",
      isBase ? "check" : "",
      "base" + (isBase ? " on" : ""),
    ) +
    "</section>"
  );
}
function arena() {
  let r = run(),
    rules = rulesFor(d()),
    n = Object.keys(r.picks).length;
  return (
    '<div class="head between"><div><div class="titleline flex"><h1>' +
    esc(r.title) +
    (r.spec ? "" : " · 示例") +
    '</h1><span class="round">第 ' +
    r.round +
    ' 轮</span></div><div class="flex sub">' +
    (r.basis
      ? "局部赛马 · " + esc(parts()[r.focus]) + btn("restore", "返回上一轮", "back", "link")
      : '3 个方案<span class="pin"></span>') +
    btn("context", rules.length ? "可参考 " + rules.length + " 条偏好" : "查看创作参考", "skill", "link") +
    "</div></div>" +
    tabs("domain", domains, d(), ds) +
    '</div><div class="between tools"><div class="flex hint">' +
    ic("mouse") +
    (r.basis
      ? "只替换「" + esc(parts()[r.focus]) + "」，其余部分保持原稿"
      : r.spec
        ? "点选喜欢的部分，组合成一份新稿"
        : d() === 0
          ? "点选喜欢的区块，组合成一份新稿"
          : d() === 1
            ? "点选节点或连线，组合数据流向图"
            : "点选喜欢的" + (mode ? "句子" : "段落") + "，组合成一篇简报") +
    '</div><div class="flex">' +
    (d() === 2 && !r.spec ? tabs("mode", ["按段", "按句"], mode) : "") +
    btn("feedback", "记录反馈", "msg", "link") +
    '</div></div><div class="grid">' +
    [0, 1, 2].map(board).join("") +
    '</div><section class="panel"><div class="between"><div class="row choices"><h3>我的选择</h3>' +
    parts()
      .map((t, k) => choice(k, t))
      .join("") +
    '</div><div class="row">' +
    (n ? btn("clear", "清空", "", "link") : "") +
    btn("mix", "生成融合稿", "merge", "primary") +
    '</div></div><div class="flex noteLine">' +
    ic("edit") +
    '<input id="feedback" aria-label="补充修改意见" maxlength="500" placeholder="补充修改意见，例如' +
    ["保留 A 的布局，B 的图表别太挤", "让汇总与分发两组连线更容易区分", "保留具体数字，结尾直接说下一步"][
      d()
    ] +
    '" value="' +
    esc(r.feedback) +
    '">' +
    btn("notes", Object.keys(r.notes).length + " 条批注", "msg", "link") +
    "</div></section>" +
    (d() === 2 && Object.keys(r.picks).some((k) => k.includes("."))
      ? '<div class="caption">' + esc(detail(r.picks, d())) + "</div>"
      : "")
  );
}
function choice(k, t) {
  let r = run(),
    v = r.picks[k],
    partial = Object.keys(r.picks).some((x) => x.startsWith(k + ".")),
    fixed = r.basis && k != r.focus;
  return (
    '<label class="choice">' +
    esc(t) +
    " <b>" +
    (partial ? "混合" : v === undefined ? "—" : L[v]) +
    "</b>" +
    ic(fixed ? "lock" : "down") +
    '<select aria-label="' +
    esc(t) +
    ' 来源" data-choice="' +
    k +
    '" ' +
    (fixed ? "disabled" : "") +
    '><option value="-1">未选</option>' +
    [0, 1, 2]
      .map(
        (i) =>
          '<option value="' +
          i +
          '" ' +
          (v === i && !partial ? "selected" : "") +
          ">" +
          L[i] +
          " · " +
          styleNames()[i] +
          "</option>",
      )
      .join("") +
    "</select></label>"
  );
}

function library() {
  let title = navs[page][0],
    cta =
      page === "saved"
        ? btn("collect", "添加收藏", "plus", "primary")
        : page === "prefs"
          ? btn("addRule", "新增偏好", "plus", "primary")
          : page === "pending"
            ? btn("feedback", "记录反馈", "msg", "btn")
            : "";
  let intro = {
    saved: "保留好例子和反例，原始素材默认仅在当前项目可见。",
    prefs: "只有已确认的偏好会用于下一次创作。",
    pending: "选择与改稿保留为原始记录。确认后，推测才会用于新作品。",
    history: "当前项目的反馈、融合稿和偏好变更。",
    skill: "当前项目可用的偏好和素材。",
  }[page];
  let h =
    '<div class="between head"><div><h1>' +
    title +
    '</h1><p class="sub">' +
    intro +
    "</p></div>" +
    cta +
    "</div>";
  if (page === "skill")
    return (
      h +
      '<div class="between filters">' +
      tabs("domain", domains, d(), ds) +
      btn("copy", "复制创作要求", "copy") +
      "</div>" +
      contextBody()
    );
  h +=
    '<div class="between filters">' +
    tabs("filter", ["全部", ...domains], filter + 1) +
    '<input id="search" class="textinput" placeholder="搜索' +
    title +
    '" value="' +
    esc(query) +
    '" aria-label="搜索"></div><div id="results">' +
    results() +
    "</div>";
  return h;
}
function results() {
  let list =
    page === "saved"
      ? available()
      : page === "prefs"
        ? s.rules.filter((r) => r.status === "prefs" && (!r.local || r.p === p()))
        : page === "pending"
          ? pending()
          : s.logs.filter((a) => a.p === p());
  list = list.filter(
    (a) =>
      (filter < 0 || filter === a.d || a.groups?.includes(filter)) &&
      [
        a.title,
        a.text,
        a.note,
        a.author,
        a.url,
        a.ocr,
        a.analysis?.title,
        a.analysis?.summary,
        a.analysis?.scenario,
        a.analysis?.caution,
        a.analysis?.insights.flatMap((i) => [i.dimension, i.evidence, i.technique]).join(" "),
        a.tags?.join(" "),
        a.vote,
        a.p === p() ? a.src : "",
        a.dim !== undefined ? dims[a.d][a.dim] : "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  if (!list.length)
    return (
      '<div class="empty">' +
      (query || filter !== -1
        ? "没有符合条件的记录"
        : page === "pending"
          ? "没有待确认的偏好"
          : page === "history"
            ? "做出第一份融合稿后，可以在这里回看。"
            : "暂无记录") +
      "</div>"
    );
  return (
    '<div class="' +
    (page === "saved" ? "gallery" : "list") +
    '">' +
    list
      .map((a) => (page === "saved" ? assetItem(a) : page === "history" ? historyItem(a) : ruleItem(a)))
      .join("") +
    "</div>"
  );
}
function scope(shared) {
  return (
    '<span class="scope">' +
    ic(shared ? "globe" : "lock") +
    (shared ? "跨项目可用" : "仅当前项目") +
    "</span>"
  );
}
const statuses = {
  pending: "整理中",
  retry: "等待重试",
  failed: "整理失败",
  manual: "已校正",
  done: "已整理",
};
function sourceLabels(a) {
  return (
    (a.hasDom ? tag("网页实采") : "") +
    (a.componentCount ? tag(a.hasDom ? "AI 组件" : "AI 复刻 × " + a.componentCount) : "")
  );
}
function originalText(a) {
  return a.text
    ? '<section class="raw-text"><div class="between"><strong>原文</strong>' +
        '<button class="link" id="copy-original">复制原文</button></div><pre class="explain evidence">' +
        esc(a.text) +
        "</pre></section>"
    : "";
}
async function copySource(text, label) {
  try {
    await navigator.clipboard.writeText(text);
    notice("已复制" + label);
  } catch {
    notice("无法自动复制，请选中内容手动复制");
  }
}
async function showSources(a, panel) {
  panel.dataset.version = a.sourceVersion || "";
  panel.dataset.status = a.status;
  if (!a.hasDom && !a.componentCount) {
    panel.hidden = true;
    panel.replaceChildren();
    return;
  }
  panel.hidden = false;
  const ticket = String(Number(panel.dataset.ticket || 0) + 1);
  panel.dataset.ticket = ticket;
  try {
    const response = await fetch("/capture", {
      method: "POST",
      headers: { "X-Taste": "clip", "Content-Type": "application/json" },
      body: JSON.stringify({ op: "source", id: a.id, p: p() }),
    });
    if (!response.ok) throw Error();
    const items = await response.json();
    if (!panel.isConnected || ticket !== panel.dataset.ticket) return;
    if (!items.length) {
      panel.hidden = true;
      return;
    }
    let index = 0,
      code = false;
    function draw() {
      const current = items[index];
      const label = (item) =>
        item.kind === "dom"
          ? "网页实采"
          : item.kind === "component"
            ? "AI 组件"
            : "AI 复刻 · 图 " + item.image;
      panel.innerHTML =
        '<div class="row source-tabs">' +
        items
          .map(
            (item, n) =>
              '<button aria-pressed="' + (n === index) + '" type="button">' + esc(label(item)) + "</button>",
          )
          .join("") +
        '</div><div class="between source-toolbar"><b class="wrap">' +
        esc(current.kind === "dom" ? "静态 HTML + CSS" : current.title) +
        '</b><div class="row">' +
        '<button type="button" class="link" id="toggle-source">' +
        (code ? "预览" : "查看代码") +
        "</button>" +
        '<button type="button" class="link" id="copy-source">复制 HTML</button></div></div>' +
        (code
          ? '<pre class="code-view" tabindex="0"></pre>'
          : '<iframe sandbox="" referrerpolicy="no-referrer" title="静态组件预览"></iframe>') +
        (current.image
          ? '<a class="source-ref" target="_blank" rel="noopener" href="' +
            esc(a.pictures[current.image - 1]) +
            '">对照原图 ' +
            current.image +
            " ↗</a>"
          : "");
      if (code) panel.querySelector("pre").textContent = current.html;
      else
        panel.querySelector("iframe").srcdoc =
          "<!doctype html><meta charset=\"utf-8\"><meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'\"><style>body{margin:0;padding:12px;font:14px system-ui;color:#172139}</style>" +
          current.html;
      panel.querySelectorAll(".source-tabs button").forEach(
        (button, n) =>
          (button.onclick = () => {
            index = n;
            draw();
          }),
      );
      panel.querySelector("#toggle-source").onclick = () => {
        code = !code;
        draw();
      };
      panel.querySelector("#copy-source").onclick = () => copySource(current.html, "HTML 和样式");
    }
    draw();
  } catch {
    panel.textContent = "代码读取失败，请重新打开收藏";
  }
}

function clipCard(a) {
  const info = a.author || (a.url ? new URL(a.url).hostname : "本机图片");
  const groups = ["done", "manual"].includes(a.status)
    ? a.groups.map((n) => tag(domains[n], "active")).join("")
    : tag(statuses[a.status]);
  const snippet =
    (["text", "post"].includes(a.kind) && a.text) || a.analysis?.summary || a.note || a.text || a.ocr || "";
  return (
    '<article class="item clip-card">' +
    (a.pictures.length
      ? '<button class="clip-shot" data-do="asset:' +
        a.id +
        '"><img loading="lazy" alt="' +
        esc(a.title) +
        '" src="' +
        esc(a.pictures[0]) +
        '"></button>'
      : "") +
    '<div class="row">' +
    groups +
    sourceLabels(a) +
    tag(a.vote, a.vote === "不喜欢" ? "bad" : a.vote === "参考" ? "" : "green") +
    "</div>" +
    '<h3 class="wrap">' +
    esc(a.analysis?.title || a.title) +
    '</h3><p class="clip-snippet">' +
    esc(snippet.slice(0, 150)) +
    "</p>" +
    '<div class="row">' +
    a.tags.map((x) => tag(x)).join("") +
    "</div>" +
    '<div class="between bottom"><small class="wrap">' +
    esc(info.slice(0, 38)) +
    " · " +
    esc(a.created.slice(5, 10)) +
    "</small>" +
    '<div class="row">' +
    btn("asset:" + a.id, "查看", "", "link") +
    (a.p === p() ? ib("del:" + a.id, "trash", "移除收藏") : "") +
    "</div></div></article>"
  );
}
function clipAnalysis(a) {
  const info = a.analysis;
  const error = a.error ? '<p class="muted">' + esc(a.error) + "</p>" : "";
  if (!info) return error;
  const previous = ["pending", "retry", "failed"].includes(a.status);
  const detail = (label, value) =>
    value ? '<p class="wrap"><b>' + label + "</b>　" + esc(value) + "</p>" : "";
  return (
    error +
    '<section class="reading"><div class="between"><strong>' +
    (previous ? "上次整理" : "审美拆解") +
    "</strong><small>GPT-6.1 Terra · " +
    esc(info.effort) +
    "</small></div>" +
    '<p class="wrap">' +
    esc(info.summary) +
    "</p>" +
    info.insights
      .map(
        (i) =>
          '<div class="insight">' +
          tag(i.dimension, "active") +
          (i.image
            ? '<a href="' +
              esc(a.pictures[i.image - 1]) +
              '" target="_blank" rel="noopener">图 ' +
              i.image +
              " ↗</a>"
            : "") +
          '<p class="muted wrap">' +
          esc(i.evidence) +
          '</p><p class="wrap">' +
          esc(i.technique) +
          "</p></div>",
      )
      .join("") +
    detail("适用场景", info.scenario) +
    detail("使用边界", info.caution) +
    "</section>"
  );
}
function analysisDetails(a) {
  return (
    (a.analysis
      ? '<details class="analysis-note"><summary>审美拆解</summary>' + clipAnalysis(a) + "</details>"
      : clipAnalysis(a)) +
    (a.analysis && a.title && a.title !== a.text ? '<small class="wrap">' + esc(a.title) + "</small>" : "") +
    '<div class="row">' +
    a.tags.map((x) => tag(x)).join("") +
    "</div>" +
    (a.ocr
      ? '<details><summary>图片识别文字</summary><div class="explain evidence">' +
        esc(a.ocr) +
        "</div></details>"
      : "")
  );
}
function clipDetail(a) {
  const own = p() === a.p;
  const names = {
    fontFamily: "字体",
    fontSize: "字号",
    fontWeight: "字重",
    lineHeight: "行高",
    color: "文字颜色",
    backgroundColor: "背景色",
    borderRadius: "圆角",
    boxShadow: "阴影",
    padding: "内边距",
    gap: "间距",
    display: "布局",
  };
  dialog(
    a.analysis?.title || a.title,
    '<div class="stack"><div class="row">' +
      '<span class="tag clip-status">' +
      esc(statuses[a.status]) +
      "</span>" +
      scope(a.share) +
      "<small>" +
      esc(a.created.slice(0, 16).replace("T", " ")) +
      "</small></div>" +
      (a.partial
        ? tag(a.hasDom || a.kind === "text" || a.kind === "post" ? "已保存部分内容" : "仅有截图")
        : "") +
      '<section class="source-panel" hidden></section>' +
      originalText(a) +
      (a.author ? '<span class="wrap">' + esc(a.author) + "</span>" : "") +
      '<div class="source-images">' +
      a.pictures
        .map(
          (pic, n) =>
            '<a target="_blank" rel="noopener" href="' +
            esc(pic) +
            '"><img alt="采集快照" src="' +
            esc(pic) +
            '">' +
            (a.pictures.length > 1 ? "图 " + (n + 1) : "") +
            "</a>",
        )
        .join("") +
      "</div>" +
      '<div class="clip-analysis stack">' +
      analysisDetails(a) +
      "</div>" +
      (Object.keys(a.styles).length
        ? "<details><summary>元素样式</summary>" +
          Object.entries(a.styles)
            .map(([k, v]) => '<p class="wrap">' + esc(names[k] || k) + "　" + esc(v) + "</p>")
            .join("") +
          "</details>"
        : "") +
      (a.url ? '<a rel="noopener noreferrer" target="_blank" href="' + esc(a.url) + '">查看来源</a>' : "") +
      (own
        ? '<div class="row">' +
          domains
            .map(
              (name, n) =>
                '<label class="check"><input type="checkbox" name="groups" value="' +
                n +
                '" ' +
                (a.groups.includes(n) ? "checked" : "") +
                ">" +
                name +
                "</label>",
            )
            .join("") +
          "</div>" +
          field(
            "评价",
            '<select id="clipVote">' +
              ["参考", "喜欢", "不喜欢", "局部喜欢"]
                .map((v) => "<option " + (v === a.vote ? "selected" : "") + ">" + v + "</option>")
                .join("") +
              "</select>",
          ) +
          field("我的批注", ta(a.note, "记下你想保留或避开的细节")) +
          '<div class="row">' +
          btn("correct:" + a.id, "保存修改", "check", "primary") +
          btn("share:" + a.id, a.share ? "取消共享" : "允许跨项目", a.share ? "lock" : "globe") +
          btn("retry:" + a.id, "重新整理", "refresh", "link") +
          "</div>" +
          btn("fromAsset:" + a.id, "提炼为候选偏好", "skill")
        : '<div class="wrap">' + a.groups.map((n) => tag(domains[n])).join(" ") + esc(a.note) + "</div>") +
      "</div>",
    "detail clip-detail",
  );
  const panel = modal.querySelector(".source-panel");
  panel.dataset.clip = a.id;
  showSources(a, panel);
  if (a.text) modal.querySelector("#copy-original").onclick = () => copySource(a.text, "原文");
}
function assetItem(a) {
  if (a.pictures) return clipCard(a);
  return (
    '<article class="item"><div class="between meta"><div class="row">' +
    tag(domains[a.d]) +
    tag(a.vote, a.vote === "不喜欢" ? "bad" : "green") +
    "</div>" +
    scope(a.share) +
    '</div><div class="flex" style="gap:16px">' +
    (a.src !== undefined || a.img
      ? '<div class="thumb">' + assetPreview(a) + "</div>"
      : '<div class="placeholder">' + ic(ds[a.d]) + "</div>") +
    '<div class="grow"><h3 class="wrap">' +
    esc(a.title) +
    '</h3><p class="muted" style="margin-top:5px">' +
    esc(a.note.slice(0, 95)) +
    '</p></div></div><div class="between bottom" style="flex-wrap:wrap"><small>' +
    esc(projects[a.p]) +
    '</small><div class="row">' +
    btn("asset:" + a.id, "查看", "", "link") +
    (a.p === p()
      ? btn("share:" + a.id, a.share ? "取消共享" : "允许跨项目", "", "btn") +
        ib("del:" + a.id, "trash", "移除收藏")
      : "") +
    "</div></div></article>"
  );
}
function assetPreview(a) {
  return a.img
    ? '<img style="width:100%" alt="收藏图片" src="' + a.img + '">'
    : a.src !== undefined
      ? art(a.d, a.src, a.map || {}, false, null, 0, null, a.spec)
      : "";
}
function ruleItem(a) {
  let active = a.status === "prefs",
    owned = a.p === p();
  return (
    '<section class="item"><div class="between meta"><div class="row">' +
    tag(domains[a.d], "active") +
    tag(dims[a.d][a.dim]) +
    "</div>" +
    (active ? scope(!a.local) : tag("待确认")) +
    '</div><h3 class="wrap">' +
    esc(a.text || "这条反馈适合总结成什么偏好？") +
    '</h3><div class="between bottom" style="flex-wrap:wrap"><div class="muted grow small wrap" style="min-width:min(220px,100%)">' +
    (owned ? "依据　" + esc(a.src) : "已确认的通用偏好，原始依据仅在来源项目可见") +
    '</div><div class="row">' +
    (owned && a.mix ? ib("historyMix:" + a.mix, "eye", "回看融合稿") : "") +
    (owned
      ? active
        ? btn("revoke:" + a.id, "撤销确认", "", "link") + btn("editRule:" + a.id, "编辑", "edit")
        : btn("reject:" + a.id, "否决", "", "link") +
          btn("editRule:" + a.id, a.text ? "修正" : "整理偏好", "edit", a.text ? "btn" : "primary") +
          (a.text
            ? btn("approve:" + a.id, a.local ? "仅本项目使用" : "确认并跨项目使用", "check", "primary")
            : "")
      : "") +
    "</div></div></section>"
  );
}
function historyItem(a) {
  return (
    '<article class="item"><div class="between"><div class="row">' +
    tag(domains[a.d]) +
    '<strong class="wrap">' +
    esc(a.text) +
    "</strong></div><small>" +
    esc(a.time) +
    "</small></div>" +
    (a.note ? '<p class="caption">' + esc(a.note) + "</p>" : "") +
    (a.mix ? btn("historyMix:" + a.mix, "查看融合稿", "eye", "link") : "") +
    (a.undo && byId(s.rules, a.undo)?.status === "reject"
      ? btn("undo:" + a.undo, "恢复到待确认", "back", "link")
      : "") +
    "</article>"
  );
}
function brief() {
  return [
    projects[p()] + " · " + domains[d()],
    ...rulesFor(d()).map((a) => "• " + dims[d()][a.dim] + " — " + a.text),
  ].join("\n");
}
function contextBody() {
  let list = available().filter(
    (a) => (a.d === d() || a.groups?.includes(d())) && (!a.status || ["done", "manual"].includes(a.status)),
  );
  return (
    '<div class="stack"><div class="sheet"><div class="between"><h3>' +
    esc(projects[p()]) +
    " · " +
    domains[d()] +
    "</h3>" +
    tag("自动参考", "active") +
    '</div><div class="bodycopy wrap">' +
    (rulesFor(d())
      .map((r) => '<div class="step">' + ic("check") + esc(r.text) + "</div>")
      .join("") || "暂无已确认偏好，按当前任务要求创作。") +
    '</div></div><div class="sheet"><h3>可引用的素材 · ' +
    list.length +
    "</h3>" +
    (list
      .map(
        (a) =>
          '<div class="between step"><span class="wrap">' +
          esc(a.title) +
          "</span>" +
          btn("asset:" + a.id, "查看", "", "link") +
          "</div>",
      )
      .join("") || "<small>没有可引用的素材</small>") +
    '</div><div class="notice">只在相关创作中读取已确认偏好。方向明确时直接创作，你要求比较或方向不明时再发起赛马。</div></div>'
  );
}
function dialog(title, body, cls = "") {
  document.body.append($("#toast"));
  $("#toast").textContent = "";
  modal.className = cls;
  modal.innerHTML =
    '<div class="dtop between"><h2>' +
    esc(title) +
    "</h2>" +
    ib("close", "x", "关闭") +
    '</div><div class="dbody">' +
    body +
    "</div>";
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
function close() {
  document.body.append($("#toast"));
  modal.close();
  modal.innerHTML = "";
  zoom = -1;
}
const field = (label, html) => '<label class="field">' + esc(label) + html + "</label>";
const input = (val = "", ph = "", id = "val") =>
  '<input required class="textinput" id="' +
  id +
  '" maxlength="130" placeholder="' +
  esc(ph) +
  '" value="' +
  esc(val) +
  '">';
const ta = (val = "", ph = "") =>
  '<textarea id="words" maxlength="1500" placeholder="' + esc(ph) + '">' + esc(val) + "</textarea>";
const ck = (label, on = false) =>
  '<label class="check"><input type="checkbox" id="checked" ' +
  (on ? "checked" : "") +
  ">" +
  label +
  "</label>";
const end = (a, t) => '<div class="end">' + btn("close", "取消") + btn(a, t, "", "primary") + "</div>";
function editRule(a, dom = d(), src = "", dim = 0, text = "") {
  let j = a ? a.d : dom;
  dialog(
    a ? "编辑偏好" : src ? "整理候选偏好" : "新增偏好",
    '<div class="stack">' +
      field(
        "领域",
        '<select id="dom" ' + (a || src ? "disabled" : "") + ">" + opts(domains, j) + "</select>",
      ) +
      field("偏好维度", '<select id="dim">' + opts(dims[j], a?.dim ?? dim) + "</select>") +
      field("偏好内容", ta(a?.text || text, "描述适用的场景和你希望保留的做法")) +
      (a?.src || src ? '<div class="explain" id="origin">' + esc(a?.src || src) + "</div>" : "") +
      ck("仅在当前项目使用", a?.local) +
      "<small>跨项目只会显示上方偏好内容。请勿把项目原文或具体数据写入通用偏好。</small>" +
      (src ? "<small>加入待确认后不会立即用于创作。</small>" : "") +
      end(
        "saveRule:" + (a?.id || "") + ":" + (src ? "pending" : "prefs"),
        src ? "加入待确认" : a ? "保存修改" : "确认并保存",
      ) +
      "</div>",
  );
}
function record(text, dom = d(), dim = 0, source = "对话反馈") {
  const id = uid();
  s.rules.unshift({
    id,
    d: dom,
    p: p(),
    dim,
    src: source + " · " + text,
    text: infer(text, dom, dim),
    status: "pending",
  });
  log("已记录" + source, { d: dom, note: text });
  return id;
}
function infer(t, j, k) {
  if (/太挤|拥挤|间距/.test(t))
    return [
      "同类看板增加区块间距，减少同一行并列的信息。",
      "相邻节点留出足够的空间，避免连线和文字互相遮挡。",
      "段落之间增加留白，减少密集的长段落。",
    ][j];
  if (/太长|啰嗦|简短/.test(t)) return "同类作品优先用短句说明关键信息，删去重复解释。";
  if (/颜色|色彩|鲜艳/.test(t)) return "用有限的强调色突出关键信息，其他内容保持低对比。";
  if (/交叉|连线/.test(t)) return "让主路径保持清晰，减少跨区域的连线交叉。";
  if (/段落|换行/.test(t)) return "按意思分段，段落之间留出清晰的间隔。";
  return "";
}
function updatePick(i, k, remove = false) {
  let r = run();
  if (r.basis && parseInt(k) != r.focus) {
    notice("本轮只调整" + parts()[r.focus]);
    return;
  }
  if (!String(k).includes(".")) {
    delete r.picks[k + ".0"];
    delete r.picks[k + ".1"];
  }
  if (remove || r.picks[k] === i) delete r.picks[k];
  else if (String(k).includes(".") && r.picks[parseInt(k)] === i) {
    delete r.picks[k];
    notice("本句已经使用这份稿件");
  } else r.picks[k] = i;
  refreshPick();
}
function refreshPick() {
  renderPage();
  if (zoom >= 0 && modal.open) showZoom(zoom);
}
function showZoom(i) {
  zoom = i;
  dialog(
    L[i] + " · " + styleNames()[i],
    '<div class="stack">' +
      art(d(), i, run().picks, true, run().basis) +
      '<div class="between">' +
      btn("zoom:" + ((i + 2) % 3), "上一稿", "back") +
      btn("close", "完成选择", "check", "primary") +
      btn("zoom:" + ((i + 1) % 3), "下一稿") +
      "</div></div>",
    "detail",
  );
}
function writeNote(i, k) {
  const r = run(),
    old = r.notes[i + "-" + k];
  dialog(
    "批注 · " + L[i] + " " + (k === "all" ? "整稿" : label(d(), k)),
    '<div class="stack">' +
      field(
        "评价",
        '<select id="vote">' + opts(["喜欢", "不喜欢", "仅本次修改"], old?.vote ?? 0) + "</select>",
      ) +
      field("意见", ta(old?.text, "喜欢或不喜欢的原因，可以只写一句")) +
      field(
        "作用于",
        '<select id="target">' +
          [
            "all",
            ...parts().map((_, n) => String(n)),
            ...(d() === 2 && !r.spec ? ["1.0", "1.1", "2.0", "2.1", "3.0", "3.1"] : []),
          ]
            .map(
              (n) =>
                '<option value="' +
                n +
                '" ' +
                (n === k ? "selected" : "") +
                ">" +
                (n === "all" ? "整稿" : esc(label(d(), n))) +
                "</option>",
            )
            .join("") +
          "</select>",
      ) +
      end("storeNote:" + i + ":" + k, "保存批注") +
      "</div>",
  );
}
function notes(r) {
  return Object.entries(r.notes)
    .map(([id, n]) => {
      let [i, k] = id.split("-");
      return (
        L[i] +
        " " +
        (k === "all" ? "整稿" : label(r.d ?? d(), k, r.spec || null)) +
        " · " +
        ["喜欢", "不喜欢", "仅本次修改"][n.vote] +
        " " +
        n.text
      );
    })
    .join("\n");
}
function collect(i) {
  let has = i !== undefined,
    r = run(),
    existing = has ? s.assets.find((a) => a.key === r.id + "-" + r.round + "-" + i && a.p === p()) : null;
  if (existing) return asset(existing);
  dialog(
    "添加灵感收藏",
    '<div class="stack">' +
      field("领域", '<select id="dom" ' + (has ? "disabled" : "") + ">" + opts(domains, d()) + "</select>") +
      field("标题", input(has ? r.title + " · " + styleNames()[i] : "", "给这个例子取个名字")) +
      field("评价", '<select id="vote">' + opts(["喜欢", "局部喜欢", "不喜欢"], 0) + "</select>") +
      field("原文或批注", ta("", "可以粘贴文字，或写下你关注的细节")) +
      (!has
        ? field("链接（可选）", '<input type="url" id="url" placeholder="https://">') +
          field(
            "图片（可选，最大 8 MB，Codex 自动整理）",
            '<input id="file" type="file" accept="image/png,image/jpeg,image/webp">',
          )
        : "") +
      ck("允许其他项目引用这份原始素材") +
      end("saveAsset:" + (i ?? ""), "保存收藏") +
      "</div>",
  );
}
function asset(a) {
  if (a.pictures) return clipDetail(a);
  dialog(
    a.title,
    '<div class="stack"><div class="between">' +
      tag(a.vote) +
      scope(a.share) +
      "</div>" +
      assetPreview(a) +
      '<div class="wrap">' +
      esc(a.note) +
      "</div>" +
      (a.url ? '<a href="' + esc(a.url) + '" rel="noopener noreferrer" target="_blank">查看来源</a>' : "") +
      (a.p === p()
        ? '<div class="row">' +
          btn("fromAsset:" + a.id, "提炼为候选偏好", "skill") +
          btn("share:" + a.id, a.share ? "取消共享" : "允许跨项目", a.share ? "lock" : "globe") +
          "</div>"
        : "") +
      "</div>",
    "detail",
  );
}
function newRun() {
  dialog(
    "新建示例赛马",
    '<div class="stack">' +
      field("示例任务", '<select id="task">' + opts(names, d()) + "</select>") +
      field("赛马名称", input(names[d()])) +
      '<div class="notice">这里可以体验示例。实际创作时，请在对话中让 personal-taste 提交三稿。新建示例会替换当前领域的选择，已生成的融合稿保留在历史里。</div>' +
      end("create", "开始比较") +
      "</div>",
  );
}
function mix() {
  let r = run(),
    map = { ...r.picks };
  if (r.basis && !Object.keys(map).some((k) => parseInt(k) === r.focus)) {
    notice("请先选择一个局部变体");
    return;
  }
  if (!Object.keys(map).length) {
    notice("先点选喜欢的部分，或选择一份整稿");
    return;
  }
  let missing = parts().filter(
    (_, k) => map[k] === undefined && !(map[k + ".0"] !== undefined && map[k + ".1"] !== undefined),
  );
  let report = [detail(map, d()), notes(r), r.feedback].filter(Boolean).join("\n");
  let entry = {
    spec: r.spec,
    sourceId: r.sourceId,
    title: r.title,
    round: r.round,
    notes: { ...r.notes },
    feedback: r.feedback,
    palette: r.basis?.palette,
    id: uid(),
    runId: r.id,
    d: d(),
    p: p(),
    map,
    missing,
    report,
    final: false,
  };
  s.entries.unshift(entry);
  log("生成融合稿 · " + r.title + " · 第 " + r.round + " 轮", { mix: entry.id, note: report });
  if (r.feedback.trim() && !r.sent?.includes(r.feedback.trim())) {
    record(r.feedback.trim(), d(), d() === 2 ? 0 : 2, "改稿意见");
    (r.sent ??= []).push(r.feedback.trim());
  }
  let kk =
      Object.keys(map).find((k) => (!r.basis || parseInt(k) === r.focus) && map[k] !== 0) ||
      Object.keys(map).find((k) => !r.basis || parseInt(k) === r.focus),
    i = map[kk],
    category =
      d() === 2 ? (kk.includes(".") ? 0 : 1) : d() === 1 ? ([2, 4].includes(+kk) ? 1 : 0) : Math.min(+kk, 2);
  if (!r.spec) {
    let candidate = [
      [
        "核心数据集中展示，优先突出销售额。",
        "趋势用折线配浅色面积，便于判断变化。",
        "渠道占比采用环形图，图例显示精确比例。",
      ],
      [
        "像阅读月报一样浏览经营数据，标题和重点数字更突出。",
        "用柱状图对比各时间段的销售表现。",
        "用横向条形对比各渠道的销售占比。",
      ],
      [
        "经营看板用深色背景和高对比数字突出关键指标。",
        "在深色背景上用两条实线对比本月与上月。",
        "用分段横条展示各渠道的份额，比例直接标在下方。",
      ],
    ];
    let guess =
      d() === 0
        ? candidate[i][+kk]
        : d() === 1
          ? ([2, 4].includes(+kk)
              ? ["节点之间用直角折线连接。", "分支关系用曲线连接。", "分支关系用斜向虚线连接。"]
              : [
                  "用浅色圆角框标记数据节点。",
                  "用直角方框标记业务节点。",
                  "在深色背景中用高对比色突出节点。",
                ])[i]
          : [
              "经营简报先交代关键数据与结论。",
              "用第一人称和问题带出分析过程。",
              "经营简报突出待办和负责人。",
            ][i];
    if (d() === 2)
      guess = [
        [
          "标题直接点明指标之间的变化。",
          "开头先交代本月销售与同比变化。",
          "把毛利率变化换算成每百元销售的差额。",
          "结尾给出明确的复盘对象和后续决策。",
        ],
        [
          "用问句引出核心矛盾。",
          "用第一人称复述发现问题的过程。",
          "通过提问转入原因分析。",
          "用自己的行动计划收尾。",
        ],
        [
          "把下一步行动直接写进标题。",
          "开头用短句并列当期表现和同比数据。",
          "先指出要关注的渠道，再解释影响。",
          "行动安排写清责任人和具体任务。",
        ],
      ][i][parseInt(kk)];
    if (!s.rules.some((a) => a.text === guess && a.p === p()))
      s.rules.unshift({
        id: uid(),
        d: d(),
        p: p(),
        dim: category,
        text: guess,
        mix: entry.id,
        src: r.title + " · 第 " + r.round + " 轮选了 " + L[i] + " 的" + label(d(), kk) + "。原因待核实。",
        status: "pending",
      });
  }
  save();
  layout();
  review(entry);
}
function review(a) {
  let dom = a.d,
    theme = a.palette ?? srcAt(a.map, 0);
  dialog(
    (a.final ? "已定稿" : "融合稿") + " · " + a.title,
    '<div class="review"><div class="' +
      (dom === 0 && theme >= 0 ? "unify theme" + theme : "") +
      '">' +
      art(dom, -1, a.map, false, null, 0, theme < 0 ? null : theme, a.spec) +
      '</div><section class="sheet stack"><div class="between"><h2>第 ' +
      a.round +
      " 轮</h2>" +
      tag(domains[dom], "active") +
      "</div>" +
      (dom === 0 && !a.spec
        ? field(
            "融合配色",
            '<select id="palette" ' +
              (a.final ? "disabled" : "") +
              ' data-id="' +
              a.id +
              '">' +
              opts(
                ["统一为 A · 清爽蓝", "统一为 B · 暖橙", "统一为 C · 深海绿", "保留各区块原色"],
                theme === -1 ? 3 : theme,
              ) +
              "</select>",
          )
        : "") +
      "<div>" +
      parts(dom, a.spec || null)
        .map(
          (u, k) =>
            '<div class="step">' +
            esc(u) +
            '<span class="letter l' +
            srcAt(a.map, k) +
            '">' +
            (Object.keys(a.map).some((n) => n.startsWith(k + ".")) ? "混" : L[srcAt(a.map, k)]) +
            "</span></div>",
        )
        .join("") +
      "</div>" +
      (a.missing.length ? "<small>未选部分沿用 A 稿。</small>" : "") +
      (Object.keys(a.map).some((k) => k.includes("."))
        ? '<p class="mini">' + esc(detail(a.map, dom)) + "</p>"
        : "") +
      (a.feedback || notes(a)
        ? '<div class="explain">已记录的修改意见（供下一次创作参考）\n' +
          esc([notes(a), a.feedback].filter(Boolean).join("\n")) +
          "</div>"
        : "") +
      field("下一轮只比较", '<select id="refine">' + opts(parts(dom, a.spec || null), 0) + "</select>") +
      btn("refine:" + a.id, "继续局部赛马", "race") +
      btn("final:" + a.id, a.final ? "取消定稿" : "确认定稿", "check", "primary") +
      btn("nav:pending", "查看待确认偏好", "inbox", "link") +
      "</section></div>",
    "view",
  );
}

function hasDraft(r) {
  if (!r) return false;
  if (!r.spec && !Object.keys(r.picks).length && !Object.keys(r.notes).length && !r.feedback) return false;
  return !s.entries.some(
    (a) =>
      a.runId === r.id &&
      JSON.stringify(a.map) === JSON.stringify(r.picks) &&
      JSON.stringify(a.notes) === JSON.stringify(r.notes) &&
      a.feedback === r.feedback,
  );
}
function goBack() {
  let old = run();
  s.runs[p() + "-" + d()] = old.prev;
  renderPage();
}
function openFeedback() {
  dialog(
    "记录创作反馈",
    '<div class="stack">' +
      field("领域", '<select id="dom">' + opts(domains, d()) + "</select>") +
      field("维度", '<select id="dim">' + opts(dims[d()], 0) + "</select>") +
      field("修改意见", ta(run().feedback, "例如，这几个指标太挤了，给它们多留些间距")) +
      "<small>先记为反馈，确认后才长期使用。</small>" +
      end("sendFeedback", "记录并查看") +
      "</div>",
  );
}
async function act(action) {
  const [a, b, c] = action.split(":"),
    i = Number(b),
    r = run(),
    entry = byId(s.entries, b),
    rule = byId(s.rules, b),
    item = byId(available(), b);
  switch (a) {
    case "close":
      close();
      return;
    case "drawer":
      $("aside").classList.toggle("open");
      $(".drawer").classList.toggle("open");
      return;
    case "nav":
      close();
      go(b);
      return;
    case "history":
      go("history");
      return;
    case "domain":
      s.d = i;
      mode = 0;
      renderPage();
      return;
    case "mode":
      mode = i;
      renderPage();
      return;
    case "filter":
      filter = i - 1;
      renderPage();
      return;
    case "zoom":
      showZoom(i);
      return;
    case "new":
      newRun();
      return;
    case "create": {
      const old = s.runs[p() + "-" + $("#task").value];
      if (hasDraft(old)) return notice("请先为当前作品生成融合稿，或切换项目");
      let t = $("#val").value.trim();
      if (!t) return notice("请填写赛马名称");
      s.d = +$("#task").value;
      s.runs[p() + "-" + d()] = fresh(t);
      log("新建赛马 · " + t);
      close();
      go("arena");
      return;
    }
    case "pick":
      updatePick(i, c);
      return;
    case "base": {
      let all = {};
      parts().forEach((_, k) => (all[k] = i));
      r.picks = r.basis ? { ...r.basis.picks, [r.focus]: i } : all;
      if (r.basis) {
        delete r.picks[r.focus + ".0"];
        delete r.picks[r.focus + ".1"];
      }
      renderPage();
      return;
    }
    case "clear":
      r.picks = r.basis ? { ...r.basis.picks } : {};
      if (r.basis) {
        delete r.picks[r.focus];
        delete r.picks[r.focus + ".0"];
        delete r.picks[r.focus + ".1"];
      }
      renderPage();
      return;
    case "mix":
      mix();
      return;
    case "restore":
      if (hasDraft(r))
        return dialog(
          "返回上一轮？",
          "<p>当前轮次未融合的选择和批注将被放弃。</p>" + end("discardRound", "放弃并返回"),
        );
      goBack();
      return;
    case "discardRound":
      close();
      goBack();
      return;
    case "refine": {
      if (hasDraft(s.runs[p() + "-" + entry.d])) return notice("当前稿件有未保存的选择，请先生成融合稿");
      let focus = +$("#refine").value;
      s.d = entry.d;
      let prev = run(),
        base = { ...entry.map };
      for (let k = 0; k < parts(entry.d, entry.spec || null).length; k++) base[k] ??= 0;
      let picks = { ...base };
      delete picks[focus];
      delete picks[focus + ".0"];
      delete picks[focus + ".1"];
      s.runs[p() + "-" + d()] = {
        ...fresh(entry.title),
        spec: entry.spec,
        sourceId: entry.sourceId,
        round: entry.round + 1,
        prev,
        basis: { picks: base, focus, palette: entry.palette },
        focus,
        picks,
      };
      mode = 0;
      close();
      go("arena");
      return;
    }
    case "final":
      entry.final = !entry.final;
      if (entry.final)
        for (const other of s.entries) {
          if (
            other !== entry &&
            other.p === entry.p &&
            other.d === entry.d &&
            (other.sourceId || other.runId) === (entry.sourceId || entry.runId)
          )
            other.final = false;
        }
      log((entry.final ? "已定稿" : "已取消定稿") + " · " + entry.title, { d: entry.d, mix: entry.id });
      save();
      close();
      go("history");
      notice(entry.final ? "定稿已保留，可随时返回查看" : "已取消定稿");
      return;
    case "historyMix":
      review(entry);
      return;
    case "note":
      writeNote(i, c);
      return;
    case "storeNote": {
      let k = $("#target").value,
        text = $("#words").value.trim(),
        vote = +$("#vote").value;
      if (!text && vote === 2) return notice("请补充本次修改意见");
      let id = i + "-" + k;
      delete r.notes[i + "-" + c];
      r.notes[id] = { text, vote };
      const desc =
        L[i] +
        " · " +
        (k === "all" ? "整稿" : label(d(), k)) +
        " · " +
        ["喜欢", "不喜欢", "仅本次修改"][vote];
      if (text && vote !== 2)
        record((vote === 1 ? "避免：" : "保留：") + text, d(), d() === 2 ? 0 : d() === 1 ? 1 : 2, desc);
      else log(desc, { note: text });
      close();
      layout();
      notice(vote === 2 ? "仅保留在本轮" : text ? "批注已保存，偏好待确认" : "已记录评价");
      return;
    }
    case "notes":
      dialog(
        "本轮批注",
        '<div class="stack">' +
          (Object.keys(r.notes).length
            ? Object.keys(r.notes)
                .map((k) => {
                  let [j, x] = k.split("-"),
                    obj = r.notes[k];
                  return (
                    '<div class="sheet"><div class="between"><b>' +
                    L[j] +
                    " · " +
                    (x === "all" ? "整稿" : esc(label(d(), x))) +
                    "</b>" +
                    btn("note:" + j + ":" + x, "编辑", "edit", "link") +
                    "</div>" +
                    tag(["喜欢", "不喜欢", "仅本次修改"][obj.vote]) +
                    "<p>" +
                    esc(obj.text) +
                    "</p></div>"
                  );
                })
                .join("")
            : '<p class="muted">用稿件右上角的批注按钮，评价整稿或指定局部。</p>') +
          '<div class="row">' +
          [0, 1, 2].map((j) => btn("note:" + j + ":all", "批注 " + L[j], "msg")).join("") +
          "</div></div>",
      );
      return;
    case "feedback":
      openFeedback();
      return;
    case "sendFeedback": {
      let t = $("#words").value.trim();
      if (!t) return notice("请填写修改意见");
      record(t, +$("#dom").value, +$("#dim").value);
      if (r.feedback.trim() === t) (r.sent ??= []).push(t);
      close();
      go("pending");
      return;
    }
    case "collect":
      collect(b === undefined ? undefined : i);
      return;
    case "saveAsset": {
      let title = $("#val").value.trim();
      if (!title) return notice("请填写标题");
      let file = $("#file")?.files[0],
        url = $("#url")?.value.trim(),
        a = {
          id: uid(),
          p: p(),
          d: +$("#dom").value,
          title,
          note: $("#words").value.trim(),
          vote: ["喜欢", "局部喜欢", "不喜欢"][+$("#vote").value],
          share: $("#checked").checked,
        };
      if (url) {
        if (!/^https?:\/\//i.test(url) || !$("#url").checkValidity()) return notice("请填写有效的网页链接");
        const link = new URL(url);
        if (link.username || link.password) return notice("请移除网址中的账号和密码");
        const video =
          link.hostname === "www.youtube.com" && link.pathname === "/watch"
            ? link.searchParams.get("v")
            : null;
        link.search = "";
        link.hash = "";
        if (video && /^[a-zA-Z0-9_-]{11}$/.test(video)) link.searchParams.set("v", video);
        a.url = link.href;
      }
      if (file) {
        if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 8388608)
          return notice("请使用 8 MB 以内的 PNG、JPG 或 WebP");
        a.img = await new Promise((res) => {
          let rd = new FileReader();
          rd.onload = () => res(rd.result);
          rd.onerror = () => res(null);
          rd.readAsDataURL(file);
        });
        if (!a.img) return notice("图片读取失败");
        const ok = await clipAction("add", {
          kind: "image",
          p: a.p,
          title: a.title,
          note: a.note,
          vote: a.vote,
          url: a.url || "",
          share: a.share,
          images: [a.img],
        });
        if (ok) notice("图片已收藏，正在整理");
        return;
      }
      if (b !== "") {
        a.spec = r.spec
          ? {
              ...r.spec,
              parts: r.spec.parts.map((part, k) => {
                let j = r.basis && k !== r.focus ? srcAt(r.basis.picks, k) : i;
                return { ...part, variants: Array(3).fill(part.variants[j]) };
              }),
            }
          : undefined;
        a.src = i;
        a.key = r.id + "-" + r.round + "-" + i;
        if (r.basis) {
          a.src = -1;
          a.map = { ...r.basis.picks, [r.focus]: i };
          delete a.map[r.focus + ".0"];
          delete a.map[r.focus + ".1"];
        }
      }
      s.assets.unshift(a);
      log("收藏 · " + a.title, { d: a.d });
      close();
      layout();
      if (canSave) notice("已保存到灵感收藏");
      return;
    }
    case "asset":
      asset(item);
      return;
    case "retry":
    case "correct": {
      const groups = [...modal.querySelectorAll("input[name=groups]:checked")].map((el) => +el.value);
      if (!groups.length) return notice("至少选择一个分类");
      const vote = $("#clipVote").value,
        note = $("#words").value.trim();
      const corrected = [...modal.querySelectorAll("input[name=groups]")].some(
        (el) => el.checked !== el.defaultChecked,
      );
      await clipAction(corrected ? "correct" : "update", {
        id: b,
        p: item.p,
        groups,
        note,
        vote,
        reorganize: a === "retry",
      });
      return;
    }
    case "share":
      if (item.pictures) {
        await clipAction("share", { id: b, share: !item.share });
        return;
      }
      item.share = !item.share;
      log((item.share ? "已允许跨项目引用 · " : "已取消共享 · ") + item.title, { d: item.d });
      close();
      layout();
      notice(item.share ? "其他项目可引用这份素材" : "素材仅在当前项目可见");
      return;
    case "del":
      dialog(
        "移除这份收藏？",
        '<div class="stack"><p class="wrap">' +
          esc(item.title) +
          '</p><p class="muted">本地保存的素材将被移除，已确认的偏好不变。</p>' +
          end("delete:" + b, "确认移除") +
          "</div>",
      );
      return;
    case "delete":
      if (item.pictures) {
        await clipAction("delete", { id: b });
        return;
      }
      s.assets = s.assets.filter((x) => x.id !== b);
      log("移除收藏 · " + item.title, { d: item.d });
      close();
      layout();
      return;
    case "fromAsset":
      editRule(
        null,
        item.d,
        "收藏 · " + item.title + " · " + item.vote + "\n" + item.note,
        0,
        item.note ? infer((item.vote === "不喜欢" ? "避免：" : "参考：") + item.note, item.d, 0) : "",
      );
      return;
    case "addRule":
      editRule();
      return;
    case "editRule":
      editRule(rule);
      return;
    case "saveRule": {
      let t = $("#words").value.trim();
      if (!t) return notice("请填写偏好内容");
      let obj = rule || {
        id: uid(),
        p: p(),
        d: +$("#dom").value,
        status: c,
        src: $("#origin")?.textContent || "手动添加",
      };
      Object.assign(obj, { text: t, dim: +$("#dim").value, local: $("#checked").checked });
      if (!rule) s.rules.unshift(obj);
      log((rule ? "修正偏好" : "新增偏好") + " · " + t, { d: obj.d });
      close();
      layout();
      notice(obj.status === "pending" ? "已保留，等待确认" : "已保存偏好");
      return;
    }
    case "approve":
    case "reject":
    case "revoke":
    case "undo":
      rule.status = a === "approve" ? "prefs" : a === "reject" ? "reject" : "pending";
      log(
        { approve: "确认偏好", reject: "否决偏好", revoke: "撤销确认", undo: "恢复候选" }[a] +
          " · " +
          rule.text,
        { d: rule.d, undo: a === "reject" ? rule.id : null },
      );
      layout();
      notice(
        {
          approve: rule.local ? "已确认，仅当前项目可用" : "已确认，相关项目可用",
          reject: "已否决，可在历史中恢复",
          revoke: "已撤回到待确认",
          undo: "已恢复到待确认",
        }[a],
      );
      return;
    case "context":
      dialog(
        "本次创作参考",
        contextBody() + '<div class="end">' + btn("nav:skill", "查看 Skill 调用", "skill") + "</div>",
      );
      return;
    case "copy":
      try {
        await navigator.clipboard.writeText(brief());
        notice("已复制创作要求");
      } catch {
        dialog("复制创作要求", ta(brief()));
        $("#words").select();
      }
      return;
    case "addProject": {
      const title = $("#val").value.trim();
      if (!title || projects.includes(title)) return notice("请填写不重复的项目名");
      s.project = projects.length;
      s.projects.push(title);
      projects.push(title);
      close();
      go(page);
      return;
    }
    case "about":
      dialog(
        "Camus's Taste",
        '<div class="stack"><p>审美库保存在本机。采集的图片、文字、静态 HTML 片段、样式和批注会由 Codex CLI 整理，消耗当前账号额度。切换左上角的项目，查看各自的作品和素材。</p><p>在创作对话里调用 personal-taste，提交网页区块、功能图图层或文字片段。选择后生成融合稿，回到对话继续修改。</p><p>示例赛马使用内置内容。偏好需经你确认，原始素材默认仅供当前项目使用。</p></div>',
      );
      return;
  }
}
document.addEventListener("click", (e) => {
  let el = e.target.closest("[data-do]");
  if (el) {
    e.preventDefault();
    act(el.dataset.do);
  } else if (e.target === modal) {
    const rect = modal.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom)
      close();
  }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !modal.open && $("aside.open")) act("drawer");
  if (["Enter", " "].includes(e.key) && e.target.matches("[role=button][data-do]")) {
    e.preventDefault();
    act(e.target.dataset.do);
  }
});
modal.addEventListener("cancel", (e) => {
  e.preventDefault();
  close();
});
document.addEventListener("input", (e) => {
  if (e.target.id === "feedback") {
    run().feedback = e.target.value;
    clearTimeout(editTimer);
    editTimer = setTimeout(() => {
      editTimer = null;
      save();
    }, 350);
  }
  if (e.target.id === "search") {
    query = e.target.value;
    $("#results").innerHTML = results();
  }
});
document.addEventListener("change", (e) => {
  let el = e.target;
  if (el.id === "palette") {
    let a = byId(s.entries, el.dataset.id);
    a.palette = +el.value === 3 ? -1 : +el.value;
    save();
    review(a);
  }
  if (el.id === "project") {
    if (el.value === "add") {
      el.value = p();
      dialog(
        "新建项目",
        '<div class="stack">' + field("项目名称", input()) + end("addProject", "创建") + "</div>",
      );
      return;
    }
    s.project = +el.value;
    mode = 0;
    go(page);
  }
  if (el.id === "dom" && $("#dim")) $("#dim").innerHTML = opts(dims[+el.value], 0);
  if (el.id === "task") $("#val").value = names[+el.value];
  if (el.hasAttribute("data-choice")) updatePick(+el.value, el.dataset.choice, +el.value === -1);
});
load();
