(() => {
  // Read visible presentation only. Never clone the original attributes or script tree.
  const tags = new Set(
    "div span article aside header footer section main nav figure figcaption h1 h2 h3 h4 h5 h6 label small strong b i em u s sup sub mark time p br hr pre code kbd blockquote ul ol li dl dt dd table thead tbody tfoot tr th td caption button svg g path rect line circle ellipse polyline polygon text tspan".split(
      " ",
    ),
  );
  const skip = new Set(
    "script style noscript template link meta iframe object embed input select textarea option datalist audio source track title desc defs foreignobject".split(
      " ",
    ),
  );
  const inherited =
    "font-family font-weight font-style font-size line-height letter-spacing color text-align text-transform white-space".split(
      " ",
    );
  const common =
    "display box-sizing padding margin gap border-top border-right border-bottom border-left border-radius box-shadow background-color background-image text-shadow opacity overflow text-overflow transform vertical-align".split(
      " ",
    );
  const defaults = new Set([
    "",
    "normal",
    "none",
    "auto",
    "visible",
    "baseline",
    "0px",
    "0px 0px",
    "rgba(0, 0, 0, 0)",
  ]);
  const escape = (v) =>
    v.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
  function intersect(box, rect, clipX = true, clipY = true) {
    return {
      left: clipX ? Math.max(box.left, rect.left) : box.left,
      top: clipY ? Math.max(box.top, rect.top) : box.top,
      right: clipX ? Math.min(box.right, rect.right) : box.right,
      bottom: clipY ? Math.min(box.bottom, rect.bottom) : box.bottom,
    };
  }
  function restrict(box, el, style) {
    if (style.display === "contents") return box;
    const r = el.getBoundingClientRect();
    const next = intersect(box, r, style.overflowX !== "visible", style.overflowY !== "visible");
    if (style.textOverflow === "ellipsis" && el.scrollWidth > el.clientWidth) {
      const reserve = parseFloat(style.fontSize) || 16;
      if (style.direction === "rtl") next.left += reserve;
      else next.right -= reserve;
    }
    return next;
  }
  const outside = (r, b) => r.bottom <= b.top || r.top >= b.bottom || r.right <= b.left || r.left >= b.right;
  function visibleText(node, range, box, limit) {
    const str = node.nodeValue;
    function part(start, end) {
      if (end <= start) return "";
      range.setStart(node, start);
      range.setEnd(node, end);
      const r = range.getBoundingClientRect();
      if (!r.height || outside(r, box)) return "";
      if (r.left >= box.left && r.top >= box.top && r.right <= box.right && r.bottom <= box.bottom)
        return str.slice(start, end);
      if (end - start <= 1) return "";
      let mid = (start + end) >> 1;
      if (/[\uDC00-\uDFFF]/.test(str[mid])) mid++;
      if (mid === end) return "";
      return part(start, mid) + part(mid, end);
    }
    return part(0, Math.min(limit, str.length)).toWellFormed();
  }
  function appearance(el, css, parent, rect) {
    const pairs = [];
    function add(key, val = css.getPropertyValue(key)) {
      if (val && val.length < 1000 && !/url\s*\(|[;{}<>\\]/i.test(val)) pairs.push(key + ": " + val);
    }
    for (const key of inherited) {
      if (!parent || css.getPropertyValue(key) !== parent.getPropertyValue(key)) add(key);
    }
    for (const key of common) {
      const value = css.getPropertyValue(key);
      if (key === "opacity" && value === "1") continue;
      if (key.startsWith("border-") && value.startsWith("0px none")) continue;
      if (!defaults.has(value) || key === "margin" || key === "padding") add(key);
    }
    if (css.display.includes("flex") || css.display.includes("grid")) {
      for (const key of ["align-items", "justify-content", "align-content"]) add(key);
      if (css.display.includes("flex")) add("flex-flow");
      else {
        add("grid-template-columns");
        add("grid-template-rows");
      }
    }
    if (parent?.display.includes("flex")) add("flex");
    if (parent?.display.includes("grid")) {
      add("grid-column");
      add("grid-row");
    }
    if (parent && ["absolute", "relative"].includes(css.position)) {
      add("position");
      if (css.position === "absolute") {
        add("left", el.offsetLeft + "px");
        add("top", el.offsetTop + "px");
      }
    }
    if (!parent) add("position", "relative");
    if (!el.namespaceURI?.includes("svg") && !["inline", "contents"].includes(css.display)) {
      add("width", css.width);
      if (el.childElementCount === 0 || css.position === "absolute") add("height", css.height);
    }
    if (el instanceof SVGElement) {
      for (const key of [
        "fill",
        "stroke",
        "stroke-width",
        "stroke-linecap",
        "stroke-linejoin",
        "stroke-dasharray",
      ])
        add(key);
      if (el.localName === "svg") {
        add("width", rect.width + "px");
        add("height", rect.height + "px");
      }
    }
    return pairs.join("; ");
  }

  globalThis.tasteSnapshot = (root) => {
    let count = 0,
      size = 0,
      partial = false,
      stop = false,
      text = "";
    const range = document.createRange();
    let bounds = { left: 0, top: 0, right: innerWidth, bottom: innerHeight };
    if (root !== document.body) bounds = intersect(bounds, root.getBoundingClientRect());
    for (let el = root.parentElement; el; el = el.parentElement) {
      const css = getComputedStyle(el);
      if (
        css.opacity === "0" ||
        css.visibility !== "visible" ||
        el.isContentEditable ||
        el.matches('[role="textbox"]')
      )
        return {};
      bounds = restrict(bounds, el, css);
    }
    let media = false,
      shape = false;
    function walk(node, parent, depth, box) {
      if (depth > 48 || ++count > 1300 || size > 173000) {
        partial = stop = true;
        return "";
      }
      if (node.nodeType === Node.TEXT_NODE) {
        const raw = visibleText(node, range, box, 12000);
        if (raw.length < node.nodeValue.length && node.nodeValue.trim()) partial = true;
        const value = escape(raw);
        size += value.length;
        text += raw;
        return value;
      }
      if (node.nodeType !== Node.ELEMENT_NODE) return "";
      const name = node.localName.toLowerCase();
      if (
        skip.has(name) ||
        node.hidden ||
        node.isContentEditable ||
        node.matches('[role="textbox"],[data-taste-clip]')
      )
        return "";
      const css = getComputedStyle(node);
      if (css.display === "none" || css.visibility !== "visible" || css.opacity === "0") return "";
      const rect = node.getBoundingClientRect();
      if (css.display !== "contents" && outside(rect, box)) return "";
      if (
        css.contentVisibility === "hidden" ||
        css.clipPath !== "none" ||
        css.clip !== "auto" ||
        css.webkitTextSecurity !== "none"
      )
        return "";
      if (["img", "video", "canvas", "picture"].includes(name) || css.backgroundImage.includes("url("))
        media = true;
      if (
        ["path", "line", "rect", "circle", "polygon"].includes(name) ||
        css.backgroundImage.includes("gradient(")
      )
        shape = true;
      const inner = restrict(box, node, css);
      const tag = tags.has(name) ? name : css.display === "inline" ? "span" : "div";
      let attrs = ' style="' + escape(appearance(node, css, parent, rect)) + '"';
      if (node instanceof SVGElement) {
        for (const key of [
          "viewBox",
          "d",
          "x",
          "y",
          "x1",
          "y1",
          "x2",
          "y2",
          "cx",
          "cy",
          "r",
          "rx",
          "ry",
          "points",
          "width",
          "height",
          "text-anchor",
          "fill-rule",
        ]) {
          const v = node.getAttribute(key);
          if (v && v.length <= 12000) attrs += " " + key + '="' + escape(v) + '"';
        }
      }
      size += attrs.length + 2 * tag.length + 5;
      if (tag === "br" || tag === "hr") {
        text += "\n";
        return "<" + tag + ">";
      }
      let body = "";
      const block = !css.display.startsWith("inline") && !(node instanceof SVGElement);
      if (block && text && !text.endsWith("\n")) text += "\n";
      for (const child of node.childNodes) {
        body += walk(child, css, depth + 1, inner);
        if (stop) break;
      }
      if (block && !text.endsWith("\n")) text += "\n";
      return "<" + tag + attrs + ">" + body + "</" + tag + ">";
    }
    const html = walk(root, null, 0, bounds);
    if (!text.trim() && !shape && media) return { html: "", text: "", partial: true };
    return {
      html: html.length <= 235000 ? html : "",
      text: text.slice(0, 64000).toWellFormed(),
      partial: media || partial || text.length > 64000 || html.length > 235000,
    };
  };
})();
