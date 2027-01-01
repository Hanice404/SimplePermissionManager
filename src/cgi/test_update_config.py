import contextlib
import importlib.machinery
import importlib.util
import io
import json
import os
import pathlib
import sys
import tempfile
import unittest
from unittest import mock


def load_cgi(filename, module_name):
    path = pathlib.Path(__file__).with_name(filename)
    loader = importlib.machinery.SourceFileLoader(module_name, str(path))
    spec = importlib.util.spec_from_loader(module_name, loader)
    module = importlib.util.module_from_spec(spec)
    loader.exec_module(module)
    return module


class UpdateConfigTest(unittest.TestCase):
    def setUp(self):
        self.module = load_cgi("update-config.cgi", "update_config_cgi")
        self.tempdir = tempfile.TemporaryDirectory()
        self.addCleanup(self.tempdir.cleanup)
        self.module.config_file = str(
            pathlib.Path(self.tempdir.name) / "config.json"
        )

    def call_process(self, payload):
        body = json.dumps(payload)
        output = io.StringIO()
        with mock.patch.dict(os.environ, {"CONTENT_LENGTH": str(len(body))}):
            with mock.patch.object(sys, "stdin", io.StringIO(body)):
                with contextlib.redirect_stdout(output):
                    self.module.process()
        return json.loads(output.getvalue())

    def test_legacy_config_defaults_to_enabled(self):
        config = self.module.load_config()
        self.assertTrue(config["enabled"])
        self.assertTrue(config["trustSignature"])

    def test_disable_preserves_signature_trust(self):
        pathlib.Path(self.module.config_file).write_text(
            json.dumps({"trustSignature": False, "enabled": True}),
            encoding="utf-8",
        )

        result = self.call_process({"enabled": False})
        self.assertTrue(result["success"])
        self.assertFalse(result["enabled"])

        saved = json.loads(pathlib.Path(self.module.config_file).read_text())
        self.assertEqual(saved, {"trustSignature": False, "enabled": False})

    def test_non_boolean_is_rejected_without_writing(self):
        pathlib.Path(self.module.config_file).write_text(
            json.dumps({"trustSignature": True, "enabled": True}),
            encoding="utf-8",
        )

        result = self.call_process({"enabled": "false"})
        self.assertFalse(result["success"])
        saved = json.loads(pathlib.Path(self.module.config_file).read_text())
        self.assertTrue(saved["enabled"])


if __name__ == "__main__":
    unittest.main()
