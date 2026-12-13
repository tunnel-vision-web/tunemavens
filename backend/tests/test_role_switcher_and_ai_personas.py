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
                "scope": "all",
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

    def test_06_ai_detect_personas_default_tunemavens_scope(self):
        res = self.client.post(
            "/api/ai/detect-personas",
            json={
                "text": "I run a startup and DJ club nights",
                "current_roles": [],
                "context": "guided_onboarding",
            },
        )
        self.assertEqual(res.status_code, 200, res.text)
        data = res.json()
        self.assertIn("dj", data["detected_roles"])
        for forbidden in ("founder", "merchant", "agency", "corporate", "vc", "affiliate", "admin"):
            self.assertNotIn(forbidden, data["detected_roles"])

    def test_07_get_personas_endpoint_defaults_to_creative(self):
        res = self.client.get("/api/personas")
        self.assertEqual(res.status_code, 200, res.text)
        keys = {p["key"] for p in res.json()["personas"]}
        self.assertEqual(
            keys,
            {"creator", "podcaster", "label", "dj", "supervisor", "media-house", "consumer"},
        )

        res_all = self.client.get("/api/personas?include_business=true")
        self.assertEqual(res_all.status_code, 200, res_all.text)
        all_keys = {p["key"] for p in res_all.json()["personas"]}
        self.assertIn("founder", all_keys)
        self.assertIn("creator", all_keys)

    def test_08_register_defaults_to_music_creator_and_ignores_guide_me(self):
        import uuid
        email1 = f"test_tm_def_{uuid.uuid4().hex[:8]}@tunemavens.com"
        email2 = f"test_tm_gm_{uuid.uuid4().hex[:8]}@tunemavens.com"
        try:
            res1 = self.client.post(
                "/api/auth/register",
                json={
                    "email": email1,
                    "password": "Password123!",
                    "name": "Default Creator",
                    "sandbox": True,
                },
            )
            self.assertEqual(res1.status_code, 200, res1.text)
            u1 = res1.json()["user"]
            self.assertEqual(u1["portal"], "music")
            self.assertEqual(u1["role"], "creator")
            self.assertEqual(u1["persona"], "creator")

            res2 = self.client.post(
                "/api/auth/register",
                json={
                    "email": email2,
                    "password": "Password123!",
                    "name": "Guide Me Guard",
                    "persona": "guide_me",
                    "role": "guide_me",
                    "roles": ["guide_me"],
                    "sandbox": True,
                },
            )
            self.assertEqual(res2.status_code, 200, res2.text)
            u2 = res2.json()["user"]
            self.assertEqual(u2["portal"], "music")
            self.assertEqual(u2["role"], "creator")
            self.assertNotIn("guide_me", u2["roles"])
        finally:
            db.users.delete_many({"email": {"$in": [email1, email2]}})

    def test_07_single_persona_and_unonboarded_blocked_from_switcher(self):
        # Single-persona user cannot use /api/sso/switch-role even for their own single role
        single_only_id = ObjectId()
        db.users.insert_one({
            "_id": single_only_id,
            "email": "test_rs_single_only@tunemavens.com",
            "name": "Single Only",
            "role": "dj",
            "roles": ["dj"],
            "is_admin": False,
        })
        try:
            single_token = create_access_token(sub=str(single_only_id))
            res = self.client.post(
                "/api/sso/switch-role",
                json={"role": "dj"},
                headers={"Authorization": f"Bearer {single_token}"},
            )
            self.assertEqual(res.status_code, 403)
        finally:
            db.users.delete_one({"_id": single_only_id})

        # Multi-persona user with onboarding_completed=False cannot switch roles
        unonboarded_id = ObjectId()
        db.users.insert_one({
            "_id": unonboarded_id,
            "email": "test_rs_unonboarded@tunemavens.com",
            "name": "Unonboarded Multi",
            "role": "dj",
            "roles": ["dj", "label"],
            "onboarding_completed": False,
            "is_admin": False,
        })
        try:
            tok = create_access_token(sub=str(unonboarded_id))
            res2 = self.client.post(
                "/api/sso/switch-role",
                json={"role": "label"},
                headers={"Authorization": f"Bearer {tok}"},
            )
            self.assertEqual(res2.status_code, 403)
        finally:
            db.users.delete_one({"_id": unonboarded_id})

    def test_08_require_persona_strict_access_control(self):
        from fastapi import HTTPException
        from auth import require_persona

        label_guard = require_persona("label")
        # Multi-persona user currently active as 'dj' must be denied 'label' function access
        db.users.update_one({"_id": self.multi_id}, {"$set": {"role": "dj"}})
        multi_doc = db.users.find_one({"_id": self.multi_id})
        with self.assertRaises(HTTPException) as ctx:
            label_guard(multi_doc)
        self.assertEqual(ctx.exception.status_code, 403)

        # After switching to onboarded 'label', access is granted
        db.users.update_one({"_id": self.multi_id}, {"$set": {"role": "label"}})
        multi_doc_label = db.users.find_one({"_id": self.multi_id})
        self.assertEqual(label_guard(multi_doc_label)["_id"], self.multi_id)

        # Forged active 'role' not in persisted 'roles' is denied
        forged = {**multi_doc_label, "role": "vc"}
        vc_guard = require_persona("vc")
        with self.assertRaises(HTTPException) as ctx2:
            vc_guard(forged)
        self.assertEqual(ctx2.exception.status_code, 403)


if __name__ == "__main__":
    unittest.main()
