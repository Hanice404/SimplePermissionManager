"""Shared DSM authentication helpers for Simple Permission Manager CGI."""

import os


AUTHENTICATE_CGI = "/usr/syno/synoman/webman/modules/authenticate.cgi"
ADMIN_GROUP = "administrators"


def authenticated_username():
    process = os.popen(AUTHENTICATE_CGI, "r")
    try:
        return process.read().strip()
    finally:
        process.close()


def is_dsm_admin(username, getpwnam=None, getgrnam=None):
    if not username:
        return False

    if getpwnam is None:
        import pwd

        getpwnam = pwd.getpwnam

    try:
        account = getpwnam(username)
    except KeyError:
        return False
    if account.pw_uid == 0:
        return True

    if getgrnam is None:
        import grp

        getgrnam = grp.getgrnam
    try:
        admins = getgrnam(ADMIN_GROUP)
    except KeyError:
        return False
    return account.pw_gid == admins.gr_gid or username in admins.gr_mem


def authenticated_admin():
    username = authenticated_username()
    if is_dsm_admin(username):
        return username
    return None
