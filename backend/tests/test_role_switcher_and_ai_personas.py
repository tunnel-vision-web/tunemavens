import os
import sys
import unittest
from bson import ObjectId
from fastapi.testclient import TestClient

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from server import app
from config import db
from auth import create_access_token


class TestRoleSwitcherAndAiPersonas(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = TestClient(app)
        cls.admin_id = ObjectId()
        cls.multi_id = ObjectId()
        cls.single_id = ObjectId()

        db.users.insert_many([
            {
                "_id": cls.admin_id,
                "email": "test_rs_admin@tunemavens.com",
                "name": "RS Admin",
                "role": "admin",
                "roles": ["admin"],
                "is_admin": True,
                "admin_role": "super_admin",
                "credits": 1000,
            },
            {
                "_id": cls.multi_id,
                "email": "test_rs_multi@tunemavens.com",
                "name": "RS Multi",
                "role": "dj",
                "roles": ["dj", "affiliate", "label"],
                "is_admin": False,
                "credits": 500,
            },
            {
                "_id": cls.single_id,
                "email": "test_rs_single@tunemavens.com",
                "name": "RS Single",
                "role": "dj",
                "roles": ["dj"],
                "is_admin": False,
                "credits": 500,
            },
        ])

    @classmethod
    def tearDownClass(cls):
        db.users.delete_many({"_id": {"$in": [cls.admin_id, cls.multi_id, cls.single_id]}})

    def test_01_admin_can_switch_to_any_role(self):
        token = create_access_token(sub=str(self.admin_id))
        headers = {"Authorization": f"Bearer {token}"}

        for target in ("dj", "affiliate", "label", "vc", "admin"):
            res = self.client.post("/api/sso/switch-role", json={"role": target}, headers=headers)
            self.assertEqual(res.status_code, 200, res.text)
            data = res.json()
            self.assertEqual(data["active_role"], target)
            self.assertTrue(data["is_admin"])

    def test_02_multi_role_user_restricted_to_onboarded_roles(self):
        token = create_access_token(sub=str(self.multi_id))
        headers = {"Authorization": f"Bearer {token}"}

        for allowed in ("affiliate", "label", "dj"):
            res = self.client.post("/api/sso/switch-role", json={"role": allowed}, headers=headers)
            self.assertEqual(res.status_code, 200, res.text)
            self.assertEqual(res.json()["active_role"], allowed)
            self.assertFalse(res.json()["is_admin"])

        for forbidden in ("vc", "creator", "admin"):
            res = self.client.post("/api/sso/switch-role", json={"role": forbidden}, headers=headers)
            self.assertEqual(res.status_code, 403, f"Expected 403 for {forbidden}, got {res.status_code}")

    def test_03_single_role_user_cannot_switch_to_other_roles(self):
        token = create_access_token(sub=str(self.single_id))
        headers = {"Authorization": f"Bearer {token}"}

        for forbidden in ("label", "affiliate", "admin"):
            res = self.client.post("/api/sso/switch-role", json={"role": forbidden}, headers=headers)
            self.assertEqual(res.status_code, 403)

    def test_04_become_admin_blocked_without_sandbox_flag(self):
        prev = os.environ.pop("DEV_SANDBOX_MODE", None)
        try:
            token = create_access_token(sub=str(self.single_id))
            res = self.client.post("/api/admin/become-admin", headers={"Authorization": f"Bearer {token}"})
            self.assertEqual(res.status_code, 403)
        finally:
            if prev is not None:
                os.environ["DEV_SANDBOX_MODE"] = prev

    def test_05_ai_detect_personas_and_onboard_roles(self):
        token = create_access_token(sub=str(self.single_id))
        headers = {"Authorization": f"Bearer {token}"}

        res = self.client.post(
            "/api/ai/detect-personas",
            json={
                "text": "I am a club DJ who also runs a record label roster and refers creators as an affiliate partner.",
                "current_roles": ["dj"],
                "context": "post_onboarding",
            },
            headers=headers,
        )
        self.assertEqual(res.status_code, 200, res.text)
        data = res.json()
        self.assertIn("label", data["detected_roles"])
        self.assertIn("affiliate", data["detected_roles"])
        self.assertNotIn("admin", data["detected_roles"])
        new_roles = [s["role"] for s in data["new_suggestions"]]
        self.assertNotIn("dj", new_roles)
        self.assertIn("label", new_roles)

        # Cannot self-onboard as admin
        bad_res = self.client.post("/api/auth/onboard-roles", json={"roles": ["admin"]}, headers=headers)
        self.assertEqual(bad_res.status_code, 403)

        # Can onboard confirmed secondary role
        ok_res = self.client.post(
            "/api/auth/onboard-roles",
            json={"roles": ["label"], "activate_role": "label"},
            headers=headers,
        )
        self.assertEqual(ok_res.status_code, 200, ok_res.text)
        user = ok_res.json()["user"]
        self.assertIn("dj", user["roles"])
        self.assertIn("label", user["roles"])
        self.assertEqual(user["role"], "label")


if __name__ == "__main__":
    unittest.main()
