#!/usr/bin/python

import json
import os
import subprocess

from spm_auth import authenticated_admin

spm_exec_path = "/usr/local/bin/spm-exec"


def clear_logs():
    if not os.path.exists(spm_exec_path):
        print(json.dumps({"success": False, "error": "spm-exec is not installed"}))
        return

    process = subprocess.run(
        [spm_exec_path, "--clear-audit-logs"],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        check=False,
    )
    try:
        result = json.loads(process.stdout.decode())
    except (TypeError, ValueError):
        result = {
            "success": False,
            "error": "invalid response from spm-exec",
        }

    if process.returncode != 0 or result.get("success") is not True:
        print(
            json.dumps(
                {
                    "success": False,
                    "error": result.get("error", "failed to clear audit logs"),
                }
            )
        )
        return

    print(json.dumps({"success": True, "cleared": int(result.get("cleared", 0))}))


if __name__ == "__main__":
    print("Content-type: application/json\n")

    if authenticated_admin():
        if os.environ.get("REQUEST_METHOD") != "POST":
            print(json.dumps({"success": False, "error": "method not allowed"}))
        else:
            clear_logs()
    else:
        print("Security : no user authenticated")
