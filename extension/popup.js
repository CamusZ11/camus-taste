const project = document.querySelector("select"),
  error = document.querySelector("#err");
const send = async (msg) => {
  const result = await chrome.runtime.sendMessage(msg);
  if (result.error) throw Error(result.error);
  return result;
};
const menu = [
  ["page", "收藏当前网页", "M3 4H21V20H3Z M3 9H21M6 6.5H8"],
  ["pick", "选取网页元素", "M4 3L10 21L13 13L21 10Z M14 14L20 20"],
  ["box", "框选截图", "M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15"],
  ["text", "收藏选中文字", "M4 8V4H20V8M12 4V20M8 20H16"],
  [
    "url",
    "仅收藏网址",
    "M10 13Q8 10 11 7L14 4A5 5 0 0 1 21 11L18 14M14 11Q16 14 13 17L10 20A5 5 0 0 1 3 13L6 10",
  ],
];
for (const [kind, title, path] of menu) {
  const btn = document.createElement("button");
  btn.innerHTML =
    '<svg viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke-width="1.8"><path d="' +
    path +
    '"/></svg>' +
    title +
    "<kbd></kbd>";
  btn.id = kind;
  btn.onclick = async () => {
    try {
      btn.disabled = true;
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      await send({ op: "start", tab: tab.id, kind, p: +project.value });
      window.close();
    } catch (e) {
      error.textContent = e.message;
      btn.disabled = false;
    }
  };
  document.querySelector("main").append(btn);
}
chrome.commands.getAll().then((cmds) =>
  cmds.forEach((c) => {
    const key = document.getElementById(c.name)?.querySelector("kbd");
    if (key) key.textContent = c.shortcut || "";
  }),
);
document.querySelector("#open").onclick = () =>
  chrome.tabs.create({ url: "http://127.0.0.1:18436/#" + project.value + "/0/saved" });
send({ op: "projects" })
  .then(({ projects }) => projects.slice(1).forEach((name, i) => project.add(new Option(name, i + 1))))
  .catch((e) => (error.textContent = e.message));
