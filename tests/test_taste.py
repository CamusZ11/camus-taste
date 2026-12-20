"""Run in a temporary library. No model or internet connection required."""

import base64
import hashlib
import json
import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "center"))
import clips
import organize


class TasteTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.env = dict(os.environ, TASTE_DATA_DIR=temp.name)

    def cli(self, *args, data=None):
        output = subprocess.check_output(
            [sys.executable, str(ROOT / "center/taste.py"), *args],
            input=json.dumps(data),
            text=True,
            env=self.env,
        )
        return json.loads(output)

    def test_feedback_is_pending(self):
        self.cli("feedback", "demo", "text", data={"source": "第一段太长", "candidate": "压缩开头"})
        self.assertEqual(self.cli("brief", "demo", "text"), {"assets": [], "rules": []})

    def test_race_is_scoped(self):
        spec = {"title": "开头", "parts": [{"label": "首句", "variants": ["A", "B", "C"]}]}
        result = self.cli("submit", "demo", "text", data=spec)
        self.assertIn("/#1/2/arena", result["url"])
        self.assertEqual(self.cli("result", "other", "text"), {"status": "等待选择"})

    def test_shared_urls(self):
        self.assertEqual(
            clips.clean_url("https://example.org/a?private=yes#fragment"), "https://example.org/a"
        )
        self.assertEqual(clips.clean_url("https://user:sensitive@example.org/"), "")
        self.assertEqual(clips.clean_url("javascript:alert()"), "")
        video = "https://www.youtube.com/watch?v=0123456789A"
        self.assertEqual(clips.clean_url(video + "&other=123"), video)

    def test_extension_origin(self):
        manifest = json.loads((ROOT / "extension/manifest.json").read_text())
        key = base64.b64decode(manifest["key"])
        digest = hashlib.sha256(key).hexdigest()[:32]
        ident = "".join(chr(ord("a") + int(n, 16)) for n in digest)
        self.assertEqual("chrome-extension://" + ident, clips.EXT)
        self.assertIn("http://127.0.0.1/*", manifest["host_permissions"])

    def test_model_and_input_boundary(self):
        clip = {
            "kind": "url",
            "url": "https://example.org/?test=private",
            "title": "测试",
            "text": "",
            "element": "",
            "styles": {},
            "vote": "参考",
            "note": "",
            "pictures": [],
        }

        def simulate(args, **kwargs):
            self.assertEqual(args[args.index("-m") + 1], "gpt-6.1-terra")
            self.assertIn('model_reasoning_effort="high"', args)
            self.assertNotIn(b"private", kwargs["input"])
            self.assertNotIn("OPENAI_API_KEY", kwargs["env"])
            result = {
                "title": "测试",
                "summary": "只有链接",
                "domains": ["网页"],
                "tags": ["链接"],
                "insights": [],
                "ocr": "",
                "scenario": "",
                "caution": "",
            }
            Path(args[args.index("-o") + 1]).write_text(json.dumps(result))
            return subprocess.CompletedProcess(args, 0)

        with (
            patch.object(organize.shutil, "which", return_value="codex"),
            patch.object(organize.subprocess, "run", simulate),
        ):
            result = organize.organize(clip, Path(self.env["TASTE_DATA_DIR"]))
        self.assertEqual(result["groups"], [0])
        self.assertNotIn("rules", result)


if __name__ == "__main__":
    unittest.main()
