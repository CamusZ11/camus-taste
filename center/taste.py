"""Camus's Taste — loopback UI and project-scoped Skill commands."""

import argparse
import datetime
import json
import os
import re
import secrets
import sqlite3
import sys
import xml.etree.ElementTree as ET
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import clips

ROOT = Path(__file__).resolve().parent
PORT = int(os.environ.get("TASTE_PORT", "18436"))
HOST = f"127.0.0.1:{PORT}"
URL = "http://" + HOST
MAX = 32 * 1024 * 1024
DOMAINS = ("web", "diagram", "text")
os.umask(0o077)


def encode(data):
    return json.dumps(data, ensure_ascii=False, separators=(",", ":"), allow_nan=False).encode()


def connect():
    clips.ROOT.mkdir(mode=0o700, parents=True, exist_ok=True)
    conn = sqlite3.connect(clips.DB, isolation_level=None)
    conn.execute(
        "CREATE TABLE IF NOT EXISTS library (id INTEGER PRIMARY KEY, version INTEGER, value BLOB)"
    )
    state = {
        "projects": ["个人"],
        "project": 0,
        "d": 0,
        "runs": {},
        "entries": [],
        "logs": [],
        "rules": [],
        "assets": [],
    }
    conn.execute("INSERT OR IGNORE INTO library VALUES(1, 1, ?)", (encode(state),))
    return conn


def read(conn):
    version, value = conn.execute("SELECT version,value FROM library WHERE id=1").fetchone()
    return version, json.loads(value)


def write(conn, version, state):
    data = encode(state)
    if len(data) > MAX:
        raise ValueError("审美库超过 32 MB，请精简大图")
    return (
        conn.execute(
            "UPDATE library SET version=version+1,value=? WHERE id=1 AND version=?", (data, version)
        ).rowcount
        == 1
    )


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def reply(self, code, data=b"", mime="application/json"):
        self.send_response(code)
        self.send_header("Content-Type", mime + "; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Cross-Origin-Resource-Policy", "same-origin")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header(
            "Content-Security-Policy",
            "default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-src 'self' about:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
        )
        self.end_headers()
        self.wfile.write(data)

    def do_POST(self):
        return clips.post(self, HOST, URL)

    def do_GET(self):
        if self.headers.get("Host") != HOST:
            return self.reply(403)
        if self.path == "/clips" and self.headers.get("X-Taste") == "1":
            with clips.db() as c:
                return self.reply(
                    200,
                    encode(
                        [
                            clips.decode(r[0])
                            for r in c.execute("SELECT data FROM captures ORDER BY rowid DESC")
                        ]
                    ),
                )
        if re.fullmatch(r"/captures/[0-9a-f]{32}\.jpg", self.path):
            try:
                return self.reply(200, (clips.ROOT / self.path[1:]).read_bytes(), "image/jpeg")
            except FileNotFoundError:
                return self.reply(404)
        if self.path in ("/", "/app.js"):
            js = self.path == "/app.js"
            return self.reply(
                200,
                (ROOT / ("app.js" if js else "index.html")).read_bytes(),
                "application/javascript" if js else "text/html",
            )
        if self.path == "/state" and self.headers.get("X-Taste") == "1":
            with sqlite3.connect(clips.DB) as con:
                version, state = read(con)
            return self.reply(200, encode([version, state]))
        self.reply(404)

    def do_PUT(self):
        if (
            self.headers.get("Host") != HOST
            or self.headers.get("Origin") != URL
            or self.headers.get("X-Taste") != "1"
            or self.path != "/state"
            or self.headers.get_content_type() != "application/json"
        ):
            return self.reply(403)
        try:
            size = int(self.headers.get("Content-Length", 0))
            if not 0 < size <= MAX + 64:
                return self.reply(413)
            version, state = json.loads(self.rfile.read(size))
            if not isinstance(version, int) or not isinstance(state, dict) or not state.get("projects"):
                return self.reply(400)
            with sqlite3.connect(clips.DB) as con:
                if not write(con, version, state):
                    return self.reply(409)
            return self.reply(200, encode(version + 1))
        except (TypeError, ValueError, RecursionError):
            self.reply(400)


def validate(spec, domain):
    if not isinstance(spec, dict) or not isinstance(spec.get("title"), str) or not spec["title"].strip():
        raise ValueError("需要标题 title")
    parts = spec.get("parts", [])
    if not isinstance(parts, list) or not 1 <= len(parts) <= 16:
        raise ValueError("请提供 1 到 16 个区块")
    box = None
    for part in parts:
        if (
            not isinstance(part, dict)
            or not isinstance(part.get("label"), str)
            or not part["label"].strip()
        ):
            raise ValueError("区块需要名称 label")
        variants = part.get("variants")
        if (
            not isinstance(variants, list)
            or len(variants) != 3
            or not all(isinstance(v, str) and v.strip() for v in variants)
        ):
            raise ValueError("每个区块需要三份内容 variants")
        if domain == 1:
            for value in variants:
                if "<!" in value:
                    raise ValueError("请只提供 SVG 元素")
                try:
                    svg = ET.fromstring(value)
                except ET.ParseError as exc:
                    raise ValueError("无法解析 SVG 图层") from exc
                if svg.tag != "{http://www.w3.org/2000/svg}svg" or not svg.get("viewBox"):
                    raise ValueError("图层需要 SVG 命名空间与 viewBox")
                box = box or svg.get("viewBox")
                if box != svg.get("viewBox"):
                    raise ValueError("每个图层必须使用同一 viewBox")
        if domain == 0 and not (
            isinstance(part.get("height", 180), int) and 40 <= part.get("height", 180) <= 1600
        ):
            raise ValueError("区块高度应在 40 到 1600 之间")
    if len(encode(spec)) > 600000:
        raise ValueError("单场赛马请控制在 600 KB 内")


def cli():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=["serve", "brief", "submit", "result", "feedback", "source"])
    parser.add_argument("project", nargs="?")
    parser.add_argument("domain", nargs="?", choices=DOMAINS)
    parser.add_argument("--id")
    args = parser.parse_args()
    con = connect()
    if args.action == "serve":
        con.close()
        with ThreadingHTTPServer(("127.0.0.1", PORT), Handler) as server:
            clips.start()
            print(f"Camus's Taste  {URL}", flush=True)
            try:
                server.serve_forever()
            except KeyboardInterrupt:
                pass
        return
    if not args.project or not args.project.strip() or not args.domain:
        parser.error("请指定项目和领域")
    domain = DOMAINS.index(args.domain)
    if args.action in ("submit", "feedback"):
        payload = json.load(sys.stdin)
        con.execute("BEGIN IMMEDIATE")
    version, state = read(con)
    projects = state["projects"]
    if args.project not in projects and args.action in ("submit", "feedback"):
        projects.append(args.project)
    project = projects.index(args.project) if args.project in projects else -1

    def relevant(obj):
        return obj["d"] == domain and obj["p"] == project

    if args.action == "source":
        clips.setup()
        a = next((x for x in clips.listed(con, project, domain) if x["id"] == args.id), None)
        if not a:
            raise ValueError("当前项目和领域没有这份素材")
        return {
            "text": a["text"],
            "sources": clips.sources(con, a["id"], project),
            "partial": a.get("partial", False),
        }
    if args.action == "brief":
        clips.setup()

        def asset(a, keys):
            item = {k: a[k] for k in keys if k in a}
            if "url" in item:
                item["url"] = clips.clean_url(item["url"])
            return item

        browser_assets = [
            asset(
                a,
                (
                    "id",
                    "title",
                    "note",
                    "url",
                    "vote",
                    "tags",
                    "kind",
                    "text",
                    "pictures",
                    "author",
                    "analysis",
                    "hasDom",
                    "componentCount",
                    "partial",
                ),
            )
            for a in clips.listed(con, project, domain)
            if a["status"] in ("done", "manual")
        ]
        return {
            "rules": [
                r["text"]
                for r in state["rules"]
                if r["d"] == domain
                and r["status"] == "prefs"
                and (r["p"] == project or not r.get("local"))
            ],
            "assets": browser_assets
            + [
                asset(a, ("id", "title", "note", "url", "vote"))
                for a in state["assets"]
                if a["d"] == domain and (a["p"] == project or a.get("share"))
            ],
        }
    if args.action == "result":
        matching = [a for a in state["entries"] if relevant(a) and a.get("spec")]
        target = args.id or (matching[0]["sourceId"] if matching else None)
        for item in sorted(matching, key=lambda a: not a["final"]):
            if item.get("sourceId") == target:
                result = {k: item.get(k) for k in ("id", "title", "round", "map", "report", "final")}
                result["selected"] = [
                    {"label": part["label"], "content": part["variants"][item["map"].get(str(i), 0)]}
                    for i, part in enumerate(item["spec"]["parts"])
                ]
                return result
        return {"status": "等待选择"}
    ident = secrets.token_hex(8)
    if args.action == "submit":
        validate(payload, domain)
        key = f"{project}-{domain}"
        prev = state["runs"].get(key)
        if (
            prev
            and (prev.get("spec") or prev.get("picks") or prev.get("notes") or prev.get("feedback"))
            and not any(
                item["runId"] == prev["id"]
                and item["map"] == prev["picks"]
                and item["notes"] == prev["notes"]
                and item["feedback"] == prev["feedback"]
                for item in state["entries"]
            )
        ):
            raise ValueError("当前赛马有未生成融合稿的选择，请先在 Camus's Taste 处理")
        state["runs"][key] = {
            "id": ident,
            "sourceId": ident,
            "title": payload["title"],
            "spec": {
                "parts": [
                    {k: part[k] for k in ("label", "variants", "height") if k in part}
                    for part in payload["parts"]
                ]
            },
            "round": 1,
            "picks": {},
            "notes": {},
            "feedback": "",
            "focus": "",
            "basis": None,
        }
        message = "新建赛马 · " + payload["title"]
    else:
        dim = payload.get("dim", 0)
        if (
            dim not in (0, 1, 2)
            or type(dim) != int
            or not isinstance(payload.get("source"), str)
            or not isinstance(payload.get("candidate", ""), str)
        ):
            raise ValueError("请提供反馈来源 source 和维度 dim")
        state["rules"].insert(
            0,
            {
                "id": ident,
                "d": domain,
                "p": project,
                "dim": dim,
                "status": "pending",
                "text": payload.get("candidate", ""),
                "src": payload["source"],
            },
        )
        message = "记录创作反馈"
    state["logs"].insert(
        0,
        {
            "p": project,
            "d": domain,
            "text": message,
            "time": datetime.datetime.now().strftime("%m/%d %H:%M"),
        },
    )
    if not write(con, version, state):
        raise ValueError("状态有更新，请稍后重试")
    con.commit()
    return {
        "id": ident,
        "url": f"{URL}/#{project}/{domain}/" + ("arena" if args.action == "submit" else "pending"),
    }


if __name__ == "__main__":
    try:
        result = cli()
        if result is not None:
            print(json.dumps(result, ensure_ascii=False))
    except ValueError as exc:
        sys.exit(str(exc))
