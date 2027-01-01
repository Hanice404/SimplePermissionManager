#!/usr/bin/python

import json
import os
import stat

from pathlib import Path

from spm_auth import authenticated_admin

config_file = "/var/packages/SimplePermissionManager/etc/config.json"

if __name__ == '__main__':
    print("Content-type: application/json\n")

    # check user is an authenticated DSM administrator
    if authenticated_admin():
        config = {}

        if os.path.exists(config_file):
            with open(config_file) as file:
                config = json.load(file)

        if 'enabled' not in config:
            config['enabled'] = True

        print(json.dumps(config, indent=4))
    # reject in case of no authentication
    else:
        print ("Security : no user authenticated")
