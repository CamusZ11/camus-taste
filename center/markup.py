"""Build inert, portable HTML fragments for both captured and generated code."""

import re
from html import escape
from html.parser import HTMLParser

LIMIT = 240000


def allowlist(words):
    return frozenset(words.split())


TAGS = allowlist(
    """div span article aside header footer section main nav figure figcaption h1 h2 h3 h4 h5 h6
    label small strong b i em u s sup sub mark time p br hr pre code kbd blockquote ul ol li dl dt dd
    table thead tbody tfoot tr th td caption button svg g path rect line circle ellipse polyline polygon text tspan"""
)
DROP = allowlist("script style iframe template textarea select object noscript foreignobject title head")
STYLES = allowlist(
    """display box-sizing overflow overflow-x overflow-y opacity position top right bottom left inset z-index
    border border-top border-right border-bottom border-left border-width border-style border-color border-radius
    outline outline-offset box-shadow text-shadow padding margin gap row-gap column-gap
    width height max-width max-height min-width min-height aspect-ratio
    background background-color background-image background-size background-position background-repeat
    flex flex-direction flex-wrap flex-flow flex-grow flex-shrink flex-basis justify-content align-items
    align-content align-self justify-items justify-self place-items order grid grid-template-columns
    grid-template-rows grid-column grid-row grid-auto-flow grid-auto-rows
    font font-family font-weight font-style font-size line-height letter-spacing white-space text-align
    color text-decoration text-transform text-overflow word-break overflow-wrap vertical-align
    list-style list-style-type border-collapse border-spacing transform transform-origin fill stroke stroke-width
    stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin"""
)
SVG = allowlist(
    "viewbox d x y x1 y1 x2 y2 cx cy r rx ry points width height fill stroke stroke-width stroke-linejoin stroke-linecap stroke-dasharray stroke-dashoffset opacity transform text-anchor fill-rule"
)
FUNCTIONS = allowlist(
    """rgb rgba hsl hsla oklch oklab color color-mix lab lch linear-gradient radial-gradient conic-gradient
    repeating-linear-gradient min max clamp calc minmax fit-content repeat matrix matrix3d translate translatex translatey
    translate3d rotate rotatex rotatey rotatez scale scalex scaley skew skewx skewy"""
)


def safe(value):
    if len(value) > 1200 or re.search(r"[^\w .,%#'()\-+/*\"]|/\*|\*/|//", value):
        return False
    return all(f.lower() in FUNCTIONS for f in re.findall(r"([\w-]+)\s*\(", value))


def styles(raw):
    result = {}
    for part in raw.split(";"):
        key, _, value = part.partition(":")
        key, value = key.strip().lower(), value.strip()
        if key in STYLES and value and safe(value):
            if key == "position" and value not in ("relative", "absolute", "static"):
                continue
            result[key] = value
    return "; ".join(f"{k}: {v}" for k, v in result.items())


class Fragment(HTMLParser):
    def __init__(self):
        super().__init__()
        self.parts = []
        self.stack = []
        self.drop = []
        self.nodes = 0

    def handle_starttag(self, tag, attrs):
        if tag in DROP:
            self.drop.append(tag)
        if self.drop or tag not in TAGS:
            return
        self.nodes += 1
        if len(self.stack) > 64 or self.nodes > 1600:
            raise ValueError("fragment too large")
        clean = {}
        for name, val in attrs:
            if not val:
                continue
            if name == "style":
                css = styles(val)
                if css:
                    clean[name] = css
            elif name in SVG and (tag == "svg" or "svg" in self.stack):
                if name in ("d", "points"):
                    if len(val) <= 16000 and re.fullmatch(r"[a-zA-Z0-9., +\s-]+", val):
                        clean[name] = val
                elif safe(val):
                    clean["viewBox" if name == "viewbox" else name] = val
        if tag == "button":
            clean["type"] = "button"
        self.parts.append(
            "<" + tag + "".join(f' {k}="{escape(v, quote=True)}"' for k, v in clean.items()) + ">"
        )
        if tag not in ("br", "hr"):
            self.stack.append(tag)

    def handle_endtag(self, tag):
        if self.drop:
            if tag == self.drop[-1]:
                self.drop.pop()
            return
        if tag in self.stack:
            while self.stack:
                current = self.stack.pop()
                self.parts.append(f"</{current}>")
                if current == tag:
                    break

    def handle_data(self, data):
        if not self.drop:
            self.parts.append(escape(data, quote=False))


def static_html(raw):
    if not isinstance(raw, str) or len(raw) > LIMIT:
        raise ValueError("invalid markup")
    parser = Fragment()
    parser.feed(raw)
    parser.close()
    if not parser.nodes:
        return ""
    if parser.stack:
        parser.drop.clear()
        parser.handle_endtag(parser.stack[0])
    return "".join(parser.parts).strip()
