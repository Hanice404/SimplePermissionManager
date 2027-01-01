import contextlib
import importlib.machinery
import importlib.util
import io
import json
import pathlib
import unittest
from types import SimpleNamespace
from unittest import mock


def load_cgi(filename, module_name):
    path = pathlib.Path(__file__).with_name(filename)
    loader = importlib.machinery.SourceFileLoader(module_name, str(path))
    spec = importlib.util.spec_from_loader(module_name, loader)
    module = importlib.util.module_from_spec(spec)
    loader.exec_module(module)
    return module


class ClearAuditLogsTest(unittest.TestCase):
    def setUp(self):
        self.module = load_cgi("clear-audit-logs.cgi", "clear_audit_logs_cgi")

    def call_clear(self, returncode, stdout):
        output = io.StringIO()
        process = SimpleNamespace(returncode=returncode, stdout=stdout)
        with mock.patch.object(self.module.os.path, "exists", return_value=True):
            with mock.patch.object(
                self.module.subprocess, "run", return_value=process
            ) as run:
                with contextlib.redirect_stdout(output):
                    self.module.clear_logs()
        return json.loads(output.getvalue()), run

    def test_success_returns_cleared_count(self):
        result, run = self.call_clear(
            0, b'{"success":true,"cleared":5}\n'
        )
        self.assertTrue(result["success"])
        self.assertEqual(result["cleared"], 5)
        run.assert_called_once_with(
            ["/usr/local/bin/spm-exec", "--clear-audit-logs"],
            stdout=self.module.subprocess.PIPE,
            stderr=self.module.subprocess.PIPE,
            check=False,
        )

    def test_nonzero_exit_is_a_failure(self):
        result, _run = self.call_clear(
            1, b'{"success":true,"cleared":5}\n'
        )
        self.assertFalse(result["success"])

    def test_invalid_output_is_a_failure(self):
        result, _run = self.call_clear(0, b"not json")
        self.assertFalse(result["success"])
        self.assertIn("invalid response", result["error"])

    def test_missing_spm_exec_is_a_failure(self):
        output = io.StringIO()
        with mock.patch.object(self.module.os.path, "exists", return_value=False):
            with contextlib.redirect_stdout(output):
                self.module.clear_logs()
        result = json.loads(output.getvalue())
        self.assertFalse(result["success"])
        self.assertIn("not installed", result["error"])


if __name__ == "__main__":
    unittest.main()
