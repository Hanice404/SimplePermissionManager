import unittest
from types import SimpleNamespace

import spm_auth


class IsDsmAdminTest(unittest.TestCase):
    def test_empty_username_is_rejected(self):
        self.assertFalse(spm_auth.is_dsm_admin(""))

    def test_unknown_user_is_rejected(self):
        def missing_user(_username):
            raise KeyError

        self.assertFalse(spm_auth.is_dsm_admin("ghost", getpwnam=missing_user))

    def test_root_uid_is_accepted(self):
        account = SimpleNamespace(pw_uid=0, pw_gid=0)
        self.assertTrue(
            spm_auth.is_dsm_admin("root", getpwnam=lambda _username: account)
        )

    def test_admin_group_member_is_accepted(self):
        account = SimpleNamespace(pw_uid=1026, pw_gid=100)
        admins = SimpleNamespace(gr_gid=101, gr_mem=["alice"])
        self.assertTrue(
            spm_auth.is_dsm_admin(
                "alice",
                getpwnam=lambda _username: account,
                getgrnam=lambda _group: admins,
            )
        )

    def test_admin_primary_gid_is_accepted(self):
        account = SimpleNamespace(pw_uid=1026, pw_gid=101)
        admins = SimpleNamespace(gr_gid=101, gr_mem=[])
        self.assertTrue(
            spm_auth.is_dsm_admin(
                "alice",
                getpwnam=lambda _username: account,
                getgrnam=lambda _group: admins,
            )
        )

    def test_regular_user_is_rejected(self):
        account = SimpleNamespace(pw_uid=1027, pw_gid=100)
        admins = SimpleNamespace(gr_gid=101, gr_mem=["alice"])
        self.assertFalse(
            spm_auth.is_dsm_admin(
                "bob",
                getpwnam=lambda _username: account,
                getgrnam=lambda _group: admins,
            )
        )

    def test_missing_admin_group_is_rejected(self):
        account = SimpleNamespace(pw_uid=1026, pw_gid=101)

        def missing_group(_group):
            raise KeyError

        self.assertFalse(
            spm_auth.is_dsm_admin(
                "alice",
                getpwnam=lambda _username: account,
                getgrnam=missing_group,
            )
        )


if __name__ == "__main__":
    unittest.main()
