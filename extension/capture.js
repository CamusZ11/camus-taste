(() => {
  if (globalThis.tasteClip) return;
  let cancel = () => {},
    toast,
    busy = false;
  const send = async (m) => {
    const res = await chrome.runtime.sendMessage(m);
    if (res.error) throw Error(res.error);
    return res;
  };
  function panel() {
    const el = document.createElement("div");
    el.style.cssText =
      "position:fixed!important;right:22px!important;bottom:22px!important;z-index:2147483647!important;display:block!important;visibility:visible!important;opacity:1!important;";
    const root = el.attachShadow({ mode: "closed" });
    document.documentElement.append(el);
    return { el, root };
  }
  function message(text, result) {
    toast?.remove();
    const { el, root } = panel();
    toast = el;
    root.innerHTML =
      "<style>section{font:14px/1.5 system-ui;color:#20273b;background:white;border:1px solid #d9deed;box-shadow:0 8px 40px #17213e24;padding:15px 16px;border-radius:13px;width:min(290px,76vw)}strong{font-size:14px}div{display:flex;gap:8px;align-items:center;margin-top:10px}button,input,select{font:13px system-ui;cursor:pointer;color:#4654ca;border:none;padding:6px 9px;border-radius:7px;background:#eef1ff}button:hover,button.on{background:#4958d6;color:white}input,select{flex:1;min-width:0;background:#f6f7fa;color:#272f43}input{cursor:text}small{flex:1;color:#687488}</style><section><strong></strong></section>";
    const box = root.querySelector("section"),
      status = box.querySelector("strong");
    status.textContent = text;
    let timer;
    const dismiss = () => {
      clearTimeout(timer);
      timer = setTimeout(() => el.remove(), result ? 8500 : 4200);
    };
    dismiss();
    box.onmouseenter = () => clearTimeout(timer);
    box.onmouseleave = () => {
      if (!root.activeElement) dismiss();
    };
    if (!result) return;
    const { id, edit } = result;
    box.insertAdjacentHTML(
      "beforeend",
      '<div class="ratings"><button>喜欢</button><button>不喜欢</button><button class="on">参考</button></div><div><input maxlength="800" aria-label="收藏批注" placeholder="补充一句你的想法…"><button id="save">保存</button></div><div><select aria-label="项目"></select><button id="undo">撤销</button><button id="open">查看</button></div>',
    );
    const input = box.querySelector("input"),
      sel = box.querySelector("select");
    result.projects.forEach((name, i) => sel.add(new Option(name, i, false, i === result.p)));
    let vote = "参考",
      queue = Promise.resolve();
    function enqueue(op) {
      const data = { op, id, edit, p: +sel.value, vote, note: input.value };
      queue = queue.then(async () => {
        try {
          await send(data);
          if (op === "undo") {
            message("已撤销收藏");
            return;
          }
          status.textContent = "✓ 已更新收藏";
          dismiss();
        } catch (e) {
          status.textContent = e.message;
        }
      });
    }
    for (const button of box.querySelectorAll(".ratings button"))
      button.onclick = (e) => {
        if (!e.isTrusted) return;
        vote = button.textContent;
        box.querySelectorAll(".ratings button").forEach((b) => b.classList.toggle("on", b === button));
        enqueue("update");
      };
    sel.onchange = () => enqueue("update");
    input.oninput = () => clearTimeout(timer);
    input.onkeydown = (e) => {
      e.stopPropagation();
      if (e.key === "Enter" && !e.isComposing) enqueue("update");
    };
    box.querySelector("#save").onclick = () => enqueue("update");
    box.querySelector("#undo").onclick = () => enqueue("undo");
    box.querySelector("#open").onclick = () => send({ op: "open", p: +sel.value });
  }
  function clean(link) {
    const u = new URL(link, location.href);
    if (!["http:", "https:"].includes(u.protocol)) throw Error("此链接不支持收藏");
    u.username = u.password = "";
    const video =
      u.hostname === "www.youtube.com" && u.pathname === "/watch" ? u.searchParams.get("v") : null;
    u.search = "";
    u.hash = "";
    if (video && /^[a-zA-Z0-9_-]{11}$/.test(video)) u.searchParams.set("v", video);
    return u.href;
  }
  function bounds(r) {
    const x = Math.max(0, r.left),
      y = Math.max(0, r.top);
    return {
      x,
      y,
      w: Math.min(innerWidth, r.right) - x,
      h: Math.min(innerHeight, r.bottom) - y,
      vw: innerWidth,
      vh: innerHeight,
    };
  }
  const viewport = () => bounds({ left: 0, top: 0, right: innerWidth, bottom: innerHeight });
  async function save(data) {
    if (busy) return;
    busy = true;
    toast?.remove();
    try {
      await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
      if (document.hidden) throw Error("页面不可见，已取消收藏");
      if (
        data.rect &&
        [...document.querySelectorAll("input[type=password]")].some((el) => {
          const v = el.getBoundingClientRect(),
            r = data.rect;
          return (
            el.value &&
            v.width &&
            v.height &&
            v.right > r.x &&
            v.bottom > r.y &&
            v.left < r.x + r.w &&
            v.top < r.y + r.h
          );
        })
      )
        throw Error("选区有已填密码框，请缩小选区");
      const result = await send({
        op: "add",
        title: document.title,
        p: 0,
        ...data,
        url: clean(data.url || location.href),
      });
      message(result.partial || "✓ 已收藏 · Codex 整理中", result);
    } catch (e) {
      message(e.message);
    } finally {
      busy = false;
    }
  }
  function choose(kind, p) {
    cancel();
    toast?.remove();
    const { el, root } = panel();
    el.style.cssText =
      "position:fixed!important;inset:0!important;z-index:2147483647!important;cursor:crosshair!important;";
    root.innerHTML =
      '<div style="position:fixed;pointer-events:none;border:2px solid #5160ef;box-sizing:border-box;border-radius:4px;background:#5360df18;box-shadow:0 0 0 9999px #13204533"></div><b style="position:fixed;top:14px;left:50%;transform:translateX(-50%);pointer-events:none;background:#1d2842;color:white;font:14px system-ui;padding:9px 16px;border-radius:9px;white-space:nowrap">' +
      (kind === "box" ? "拖动框选" : "点击选择元素，按 ↑ 选中父级") +
      "　Esc 取消</b>";
    const mark = root.querySelector("div");
    let target, start, r;
    function paint(rect) {
      r = bounds(rect);
      Object.assign(mark.style, { left: r.x + "px", top: r.y + "px", width: r.w + "px", height: r.h + "px" });
    }
    function move(e) {
      if (kind === "box") {
        if (start)
          paint({
            left: Math.min(start.x, e.clientX),
            top: Math.min(start.y, e.clientY),
            right: Math.max(start.x, e.clientX),
            bottom: Math.max(start.y, e.clientY),
          });
      } else {
        target = document.elementsFromPoint(e.clientX, e.clientY).find((n) => n !== el);
        if (target) paint(target.getBoundingClientRect());
      }
    }
    function key(e) {
      if (e.key === "Escape") {
        e.preventDefault();
        cancel();
      }
      if (e.key === "ArrowUp" && target?.parentElement) {
        e.preventDefault();
        target = target.parentElement;
        paint(target.getBoundingClientRect());
      }
    }
    cancel = () => {
      el.remove();
      window.removeEventListener("keydown", key, true);
      cancel = () => {};
    };
    window.addEventListener("keydown", key, true);
    el.onpointermove = move;
    el.onpointerdown = (e) => {
      if (e.isTrusted) {
        start = { x: e.clientX, y: e.clientY };
        el.setPointerCapture(e.pointerId);
        if (!target) move(e);
      }
    };
    el.onclick = (e) => {
      if (!e.isTrusted) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      cancel();
      if (!r || r.w < 4 || r.h < 4) return message("未选择有效区域");
      const data = { kind, p, rect: r };
      if (target) {
        const style = getComputedStyle(target);
        data.styles = Object.fromEntries(
          [
            "fontFamily",
            "fontSize",
            "fontWeight",
            "lineHeight",
            "color",
            "backgroundColor",
            "borderRadius",
            "boxShadow",
            "padding",
            "gap",
            "display",
          ].map((k) => [k, style[k].slice(0, 180)]),
        );
        Object.assign(data, tasteSnapshot(target));
        data.element = target.localName;
      }
      save(data);
    };
  }
  globalThis.tasteClip = { save, bounds };
  chrome.runtime.onMessage.addListener((msg, sender, respond) => {
    if (sender.id !== chrome.runtime.id) return;
    const { kind, p } = msg;
    const data = { kind, p };
    if (kind === "pick" || kind === "box") choose(kind, p);
    else {
      if (kind === "page") {
        data.rect = viewport();
        Object.assign(data, tasteSnapshot(document.body));
      }
      if (kind === "url" && msg.link) {
        data.url = msg.link;
        try {
          data.title = new URL(msg.link).hostname;
        } catch {}
      }
      if (kind === "text") {
        const selection = msg.selection || getSelection()?.toString() || "";
        data.text = selection.slice(0, 64000).toWellFormed();
        data.partial = selection.length > data.text.length;
        if (!data.text.trim()) {
          respond({ error: "请先选中要保存的文字" });
          return;
        }
        data.title = data.text.slice(0, 56).toWellFormed();
      }
      save(data);
    }
    respond({ ok: true });
  });
})();
