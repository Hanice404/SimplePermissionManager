#!/usr/bin/python

import json
import os
import sys

from spm_auth import authenticated_admin

config_file = "/var/packages/SimplePermissionManager/etc/config.json"


def load_config():
    config = {"trustSignature": True, "enabled": True}
    if os.path.exists(config_file):
        with open(config_file) as file:
            config.update(json.load(file))
    if "enabled" not in config:
        config["enabled"] = True
    return config


def save_config(config):
    with open(config_file, "w") as file:
        json.dump(config, file, indent=4)
        file.write("\n")


def process():
    content_len = int(os.environ.get("CONTENT_LENGTH", 0))
    body = sys.stdin.read(content_len)
    request = json.loads(body)
    enabled = request.get("enabled")
    if not isinstance(enabled, bool):
        print(json.dumps({"success": False, "error": "enabled must be a boolean"}))
        return

    config = load_config()
    config["enabled"] = enabled
    save_config(config)
    print(json.dumps({"success": True, "enabled": enabled}))


if __name__ == "__main__":
    print("Content-type: application/json\n")

    if authenticated_admin():
        if os.environ.get("REQUEST_METHOD") != "POST":
            print(json.dumps({"success": False, "error": "method not allowed"}))
        else:
            try:
                process()
            except Exception as error:
                print(json.dumps({"success": False, "error": str(error)}))
    else:
        print("Security : no user authenticated")
