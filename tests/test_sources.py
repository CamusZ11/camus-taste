import sys
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "center"))
import clips
import markup
import organize
import taste


class SourceTest(unittest.TestCase):
    def test_static_only(self):
        raw = """<div class="old" onclick="alert()" style="padding: 12px;background:url(https://remote); color:#111">
        <script>secret</script><iframe srcdoc="bad">secret</iframe><input value="secret">
        <svg viewBox="0 0 5 5"><path d="M0 1L3 4" stroke="blue"/></svg><a href="https://example.com">Card &amp; text</a></div>"""
        html = markup.static_html(raw)
        for bad in ["onclick", "secret", "srcdoc", "input", "href", "http", "url(", "script", "class="]:
            self.assertNotIn(bad, html)
        for good in ["padding: 12px", "color: #111", "viewBox", "Card &amp; text"]:
            self.assertIn(good, html)

    def test_image_provenance_and_utf8(self):
        self.assertEqual(clips.decode(r'{"text":"a\ud800"}')["text"], "a\ufffd")
        sample = {"title": "流程", "image": 1, "html": "<div>步骤</div>"}
        self.assertEqual(organize.components([sample, sample], {"pictures": ["one"]}), [sample])
        self.assertEqual(organize.components([sample], {"pictures": []}), [])
        with self.assertRaises(organize.OrganizeError):
            organize.components([sample], {"html": "<div>步骤</div>"})

    def test_original_is_independent(self):
        with (
            TemporaryDirectory() as tmp,
            patch.multiple(
                clips, ROOT=Path(tmp), DB=Path(tmp) / "taste.sqlite3", FILES=Path(tmp) / "captures"
            ),
        ):
            taste.connect().close()
            clips.setup()
            key = clips.commit(
                {
                    "op": "add",
                    "kind": "pick",
                    "url": "https://example.org",
                    "html": "<div>Example</div>",
                    "text": "  A\n  B  ",
                },
                True,
            )
            with clips.db() as c:
                a = next(clips.listed(c, 0))
                self.assertEqual(a["text"], "  A\n  B  ")
                self.assertNotIn("html", a)
                self.assertEqual(clips.sources(c, a["id"], 0)[0]["kind"], "dom")
                self.assertEqual(clips.sources(c, a["id"], 1), [])
                clips.save_components(c, a, [{"title": "A", "image": 0, "html": "<p>A</p>"}])
                self.assertEqual([s["kind"] for s in clips.sources(c, a["id"], 0)], ["dom", "component"])
                clips.save_components(c, a, [])
                self.assertEqual([s["kind"] for s in clips.sources(c, a["id"], 0)], ["dom"])
                self.assertNotIn("componentCount", a)
            clips.commit({"op": "undo", "id": key["id"], "edit": key["edit"]}, True)
            with clips.db() as c:
                self.assertEqual(c.execute("SELECT count(*) FROM sources").fetchone()[0], 0)
