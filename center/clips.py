import base64
import datetime
import json
import os
import re
import secrets
import sqlite3
import threading
import time
from io import BytesIO
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

from markup import static_html
from organize import OrganizeError, organize
from PIL import Image

ROOT = (
    Path(os.environ.get("TASTE_DATA_DIR", Path.home() / ".local/share/personal-taste"))
    .expanduser()
    .resolve()
)
DB = ROOT / "taste.sqlite3"
FILES = ROOT / "captures"
EXT = "chrome-extension://lkieijmipmnmmbejgfblidopifiabnib"
wake = threading.Event()
VOTES = ("喜欢", "不喜欢", "参考", "局部喜欢")
KINDS = ("url", "page", "box", "pick", "post", "text", "image")


class Bad(ValueError):
    pass


def db():
    return sqlite3.connect(DB, timeout=8)


def setup():
    FILES.mkdir(mode=0o700, exist_ok=True)
    with db() as c:
        c.execute(
            "CREATE TABLE IF NOT EXISTS captures (id TEXT PRIMARY KEY, data TEXT NOT NULL, edit TEXT, due REAL, tries INTEGER DEFAULT 0)"
        )
        c.execute(
            "CREATE TABLE IF NOT EXISTS sources (clip TEXT PRIMARY KEY, original TEXT, generated TEXT)"
        )
        c.execute("CREATE INDEX IF NOT EXISTS pending_captures ON captures(due)")


def fields(c):
    return json.loads(c.execute("SELECT value FROM library WHERE id=1").fetchone()[0])["projects"]


def unicode_text(value):
    return re.sub(r"[\ud800-\udfff]", "\ufffd", value)


def decode(raw):
    return json.loads(
        raw,
        object_hook=lambda obj: {
            k: unicode_text(v) if isinstance(v, str) else v for k, v in obj.items()
        },
    )


def check(value, n):
    if not isinstance(value, str):
        raise Bad()
    return unicode_text(value.strip()[:n])


def clean_url(url):
    if not url or "\\" in url:
        return ""
    try:
        parsed = urlsplit(url)
        if parsed.scheme not in ("http", "https") or not parsed.hostname or "@" in parsed.netloc:
            return ""
        query = ""
        if parsed.hostname == "www.youtube.com" and parsed.path == "/watch":
            video = parse_qs(parsed.query).get("v", [""])[0]
            if re.fullmatch("[A-Za-z0-9_-]{11}", video):
                query = "v=" + video
        return parsed._replace(query=query, fragment="").geturl()
    except ValueError:
        return ""


def image(data):
    if not isinstance(data, str) or not re.match(r"^data:image/(jpeg|png|webp);base64,", data):
        raise Bad()
    raw = base64.b64decode(data.partition(",")[2], validate=True)
    if len(raw) > 8 * 1024 * 1024:
        raise Bad()
    with Image.open(BytesIO(raw), formats=["JPEG", "PNG", "WEBP"]) as im:
        if im.width * im.height > 24000000:
            raise Bad()
        im.load()
        frame = im.convert("RGBA")
        out = Image.new("RGB", frame.size, "white")
        out.paste(frame, mask=frame.getchannel("A"))
        buf = BytesIO()
        out.save(buf, "JPEG", quality=93)
    return buf.getvalue()


def listed(c, project, domain=None):
    for (raw,) in c.execute("SELECT data FROM captures ORDER BY rowid DESC"):
        a = decode(raw)
        if (a["p"] == project or a["share"]) and (domain is None or domain in a["groups"]):
            yield a


def sources(c, ident, project):
    row = c.execute(
        "SELECT data,original,generated FROM captures JOIN sources ON id=clip WHERE id=?", (ident,)
    ).fetchone()
    if not row:
        return []
    a = decode(row[0])
    if a["p"] != project and not a["share"]:
        return []
    return (
        [{"kind": "dom", "title": "网页实采", "html": row[1], "image": 0}] if row[1] else []
    ) + json.loads(row[2] or "[]")


def save_components(c, a, items):
    a["sourceVersion"] = secrets.token_hex(8)
    if not items:
        c.execute("UPDATE sources SET generated=NULL WHERE clip=?", (a["id"],))
        a.pop("componentCount", None)
        return
    kind = "component" if a.get("hasDom") else "reconstruction"
    c.execute(
        "INSERT INTO sources(clip,generated) VALUES(?,?) ON CONFLICT(clip) DO UPDATE SET generated=excluded.generated",
        (a["id"], json.dumps([dict(item, kind=kind) for item in items], ensure_ascii=False)),
    )
    a["componentCount"] = len(items)


def commit(req, ext):
    op = req.get("op")
    with db() as c:
        c.execute("BEGIN IMMEDIATE")
        projects = fields(c)
        if op == "projects":
            return {"projects": projects}
        p = req.get("p", 0)
        if type(p) != int or not 0 <= p < len(projects):
            raise Bad()
        if op == "add":
            k = req["kind"]
            if k not in KINDS:
                raise Bad()
            url = check(req.get("url", ""), 3000)
            if url:
                url = clean_url(url)
                if not url:
                    raise Bad()
            if ext and not url:
                raise Bad()
            images = req.get("images", [])
            if not isinstance(images, list) or len(images) > 5:
                raise Bad()
            html = static_html(unicode_text(req.get("html", ""))) if k in ("pick", "page") else ""
            if k in ("pick", "page", "box", "image") and not images and not html:
                raise Bad()
            if k == "url" and (req.get("text") or images):
                raise Bad()
            style = req.get("styles", {})
            if not isinstance(style, dict):
                raise Bad()
            ident = "clip" + secrets.token_hex(12)
            edit = secrets.token_urlsafe(24)
            group = 2 if k in ("text", "post") else 0
            a = {
                "id": ident,
                "p": p,
                "share": (not ext and req.get("share") is True),
                "kind": k,
                "title": check(req.get("title", ""), 280) or url[:100] or "收藏",
                "url": url,
                "note": check(req.get("note", ""), 1500),
                "vote": req.get("vote", "参考"),
                "text": req.get("text", ""),
                "author": check(req.get("author", ""), 240),
                "element": check(req.get("element", ""), 40),
                "styles": {check(key, 35): check(v, 180) for key, v in list(style.items())[:16]},
                "created": datetime.datetime.now().astimezone().isoformat(timespec="seconds"),
                "pictures": [],
                "status": "pending",
                "groups": [group],
                "d": group,
                "tags": [],
            }
            if not isinstance(a["text"], str) or len(a["text"]) > 64000:
                raise Bad()
            a["text"] = unicode_text(a["text"])
            if html:
                a["hasDom"] = True
            if req.get("partial") is True:
                a["partial"] = True
            if a["vote"] not in VOTES:
                raise Bad()
            paths = []
            try:
                for data in images:
                    raw = image(data)
                    path = FILES / (secrets.token_hex(16) + ".jpg")
                    paths.append(path)
                    path.write_bytes(raw)
                    a["pictures"].append("/captures/" + path.name)
                c.execute(
                    "INSERT INTO captures(id,data,edit,due) VALUES(?,?,?,?)",
                    (ident, json.dumps(a), edit, time.time()),
                )
                if html:
                    c.execute("INSERT INTO sources(clip,original) VALUES(?,?)", (ident, html))
                c.commit()
            except Exception:
                for path in paths:
                    path.unlink(missing_ok=True)
                raise
            wake.set()
            return {"id": ident, "edit": edit, "p": p, "projects": projects}
        ident = req["id"]
        row = c.execute("SELECT data,edit FROM captures WHERE id=?", (ident,)).fetchone()
        if not row:
            raise Bad()
        a = decode(row[0])
        if ext and (req.get("edit") != row[1] or not row[1] or op not in ("update", "undo")):
            raise Bad()
        if op == "source" and not ext:
            return sources(c, ident, p)
        if op in ("undo", "delete"):
            c.execute("DELETE FROM sources WHERE clip=?", (ident,))
            c.execute("DELETE FROM captures WHERE id=?", (ident,))
            c.commit()
            for path in a["pictures"]:
                (FILES / Path(path).name).unlink(missing_ok=True)
            return {"ok": True}
        retry = False
        if op == "update":
            if req["vote"] not in VOTES:
                raise Bad()
            note = check(req.get("note", ""), 1500)
            retry = note != a["note"] or req["vote"] != a["vote"]
            a.update(vote=req["vote"], note=note, p=p, share=False if p != a["p"] else a["share"])
        elif op == "correct":
            groups = req["groups"]
            if (
                not isinstance(groups, list)
                or not groups
                or any(type(n) != int or n not in range(3) for n in groups)
            ):
                raise Bad()
            if req["vote"] not in VOTES:
                raise Bad()
            note = check(req["note"], 1500)
            retry = True
            a.update(
                groups=groups,
                d=groups[0],
                status="manual",
                manualGroups=True,
                note=note,
                vote=req["vote"],
            )
        elif op == "share":
            a["share"] = req["share"] is True
        elif op == "retry":
            retry = True
        else:
            raise Bad()
        if not ext and op == "update" and req.get("reorganize") is True:
            retry = True
        if retry:
            if a["status"] == "manual":
                a["manualGroups"] = True
            a["status"] = "pending"
            a.pop("error", None)
        c.execute(
            "UPDATE captures SET data=?,edit=? WHERE id=?",
            (json.dumps(a), row[1] if ext or op == "retry" else None, ident),
        )
        if retry:
            c.execute(
                "UPDATE captures SET due=?,tries=0 WHERE id=?", (time.time() if retry else None, ident)
            )
            wake.set()
        return {"ok": True}


def worker():
    while True:
        try:
            with db() as c:
                row = c.execute(
                    "SELECT id,data,due,tries FROM captures WHERE due<=? ORDER BY due LIMIT 1",
                    (time.time(),),
                ).fetchone()
            if not row:
                wake.wait(10)
                wake.clear()
                continue
            ident, raw, due, tries = row
            a = decode(raw)
            result = None
            try:
                if a.get("hasDom"):
                    with db() as c:
                        row = c.execute("SELECT original FROM sources WHERE clip=?", (ident,)).fetchone()
                    if row:
                        a["html"] = row[0]
                result = organize(a, FILES)
            except OrganizeError as e:
                error = str(e)
            except (ValueError, TypeError, OSError, RecursionError):
                error = "无法读取 Codex 的结构化结果"
            with db() as c:
                c.execute("BEGIN IMMEDIATE")
                latest = c.execute(
                    "SELECT data FROM captures WHERE id=? AND due=?", (ident, due)
                ).fetchone()
                if not latest:
                    continue
                a = decode(latest[0])
                if result:
                    save_components(c, a, result.pop("components", []))
                    if a.get("manualGroups"):
                        result["groups"] = a["groups"]
                    if a.get("ocr") and not a.get("analysis"):
                        a["originalOcr"] = a["ocr"]
                    if a.get("originalOcr"):
                        result["ocr"] = a["originalOcr"]
                    a.pop("error", None)
                    a.update(
                        result,
                        status="manual" if a.get("manualGroups") else "done",
                        d=result["groups"][0],
                    )
                    next_time = None
                else:
                    a["error"] = error
                    a["status"] = "retry" if tries < 3 else "failed"
                    next_time = time.time() + [5, 30, 120][tries] if tries < 3 else None
                c.execute(
                    "UPDATE captures SET data=?,due=?,tries=? WHERE id=?",
                    (json.dumps(a), next_time, tries + 1, ident),
                )
        except Exception as e:  # noqa: BLE001 - keep the queue alive without logging private inputs
            print("Capture processing failed:", type(e).__name__, flush=True)
            time.sleep(10)


def raw_bytes(a):
    return json.dumps(a, ensure_ascii=False).encode()


def start():
    setup()
    threading.Thread(target=worker, daemon=True).start()


def post(h, host, url):
    origin = h.headers.get("Origin")
    if (
        h.headers.get("Host") != host
        or h.path != "/capture"
        or origin not in (EXT, url)
        or h.headers.get("X-Taste") != "clip"
        or h.headers.get_content_type() != "application/json"
    ):
        return h.reply(403)
    try:
        n = int(h.headers.get("Content-Length", "0"))
        if not 0 < n <= 24 * 1024 * 1024:
            return h.reply(413)
        req = json.loads(h.rfile.read(n))
        if not isinstance(req, dict):
            raise Bad()
        h.reply(200, raw_bytes(commit(req, origin == EXT)))
    except (ValueError, KeyError, TypeError, OSError, RecursionError, Image.DecompressionBombError):
        return h.reply(400)
