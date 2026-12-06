import pathlib

from django.test import Client, SimpleTestCase

from . import dummy_data as data

JOIN_BODY = {
    "firstName": "Jordan",
    "lastName": "Rivera",
    "email": "demo@gatech.edu",
    "phone": "404-555-0142",
    "budgetMin": 800,
    "budgetMax": 1400,
    "floorplan": "4B4B",
    "pets": "no",
}


def post(client, path, body=None):
    return client.post(path, body or {}, content_type="application/json")


def demo_client():
    client = Client()
    response = post(
        client, "/api/login", {"email": data.DEMO_EMAIL, "password": data.DEMO_PASSWORD}
    )
    assert response.status_code == 200
    return client


class DummyDataTests(SimpleTestCase):
    def test_scenario_names_exist(self):
        self.assertEqual(data.APARTMENT_BY_ID[1]["name"], "Apt 1")
        self.assertEqual(data.GROUP_BY_ID[1]["name"], "Apt1 GROUP")
        self.assertEqual(data.APARTMENT_BY_ID[1]["floorplans"], ["4B4B", "4B2B", "1B1B"])

    def test_rosters_are_consistent(self):
        for group in data.GROUPS:
            self.assertIn(group["organizer"], group["members"], group["name"])
            self.assertEqual(len(group["members"]), len(set(group["members"])), group["name"])
            needed = data.APARTMENT_BY_ID[group["apartmentId"]]["studentsNeeded"]
            self.assertLess(len(group["members"]), needed, group["name"])

    def test_every_listing_is_complete(self):
        images = pathlib.Path(__file__).resolve().parents[2] / "frontend" / "public"
        self.assertEqual(len(data.APARTMENTS), 12)
        for apartment in data.APARTMENTS:
            self.assertEqual(apartment["dealRent"], apartment["rent"] - apartment["discount"], apartment["name"])
            self.assertTrue(any(g["apartmentId"] == apartment["id"] for g in data.GROUPS), apartment["name"])
            for photo in apartment["photos"]:
                self.assertTrue((images / photo["src"].lstrip("/")).is_file(), photo["src"])

    def test_every_student_has_complete_preferences(self):
        for student in data.STUDENTS.values():
            for field in ("floorplan", "budgetMin", "budgetMax", "pets"):
                self.assertIn(field, student, student["firstName"])


class AccountTests(SimpleTestCase):
    def test_pages_need_login(self):
        for path in ("/api/apartments", "/api/groups/1", "/api/me/groups"):
            self.assertEqual(Client().get(path).status_code, 401, path)

    def test_bad_login_is_rejected(self):
        client = Client()
        response = post(client, "/api/login", {"email": data.DEMO_EMAIL, "password": "nope"})
        self.assertEqual(response.status_code, 401)
        self.assertIsNone(client.get("/api/session").json()["user"])

    def test_empty_login_reports_each_field(self):
        response = post(Client(), "/api/login", {})
        self.assertEqual(set(response.json()["errors"]), {"email", "password"})

    def test_demo_user_starts_with_two_groups(self):
        groups = demo_client().get("/api/me/groups").json()["groups"]
        summary = [(group["name"], group["myStatus"], group["signed"]) for group in groups]
        self.assertEqual(summary, [("Apt2 GROUP", "organizer", 12), ("Apt4 GROUP", "member", 2)])

    def test_signup_logout_and_login_again(self):
        client = Client()
        body = {**JOIN_BODY, "email": "new@gatech.edu", "password": "longenough"}
        self.assertEqual(post(client, "/api/signup", body).status_code, 201)
        self.assertEqual(client.get("/api/me/groups").json()["groups"], [])

        post(client, "/api/logout")
        self.assertIsNone(client.get("/api/session").json()["user"])

        wrong = post(client, "/api/login", {"email": "new@gatech.edu", "password": "wrongpass"})
        self.assertEqual(wrong.status_code, 401)
        right = post(client, "/api/login", {"email": "NEW@gatech.edu", "password": "longenough"})
        self.assertEqual(right.status_code, 200)

    def test_signup_validates_fields(self):
        response = post(Client(), "/api/signup", {"email": "nope", "phone": "12", "password": "x"})
        self.assertEqual(
            set(response.json()["errors"]), {"firstName", "lastName", "email", "phone", "password"}
        )

    def test_profile_edit_reaches_the_roster(self):
        client = demo_client()
        response = client.patch(
            "/api/me", {**data.DEMO_PROFILE, "firstName": "Jo"}, content_type="application/json"
        )
        self.assertEqual(response.json()["user"]["firstName"], "Jo")
        organizer = client.get("/api/groups/3").json()["organizer"]
        self.assertEqual(organizer["firstName"], "Jo")
        self.assertTrue(organizer["isYou"])

    def test_edited_demo_email_can_still_use_original_login(self):
        client = demo_client()
        client.patch(
            "/api/me",
            {**data.DEMO_PROFILE, "email": "jordan@gatech.edu"},
            content_type="application/json",
        )
        post(client, "/api/logout")
        for email in (data.DEMO_EMAIL, "jordan@gatech.edu"):
            response = post(client, "/api/login", {"email": email, "password": data.DEMO_PASSWORD})
            self.assertEqual(response.status_code, 200, email)

    def test_writes_need_a_csrf_token(self):
        client = Client(enforce_csrf_checks=True)
        body = {"email": data.DEMO_EMAIL, "password": data.DEMO_PASSWORD}
        self.assertEqual(post(client, "/api/login", body).status_code, 403)

        client.get("/api/session")
        token = client.cookies["csrftoken"].value
        response = client.post(
            "/api/login", body, content_type="application/json", headers={"X-CSRFToken": token}
        )
        self.assertEqual(response.status_code, 200)


class MembershipTests(SimpleTestCase):
    def test_joining_is_immediate_and_leaving_undoes_it(self):
        client = demo_client()
        group = client.get("/api/groups/1").json()
        self.assertIsNone(group["myStatus"])
        self.assertEqual((group["signed"], group["needed"]), (3, 10))

        self.assertEqual(post(client, "/api/groups/1/membership", JOIN_BODY).status_code, 201)

        group = client.get("/api/groups/1").json()
        self.assertEqual(group["myStatus"], "member")
        self.assertEqual(group["signed"], 4)
        self.assertEqual(group["members"][-1]["firstName"], "Jordan")
        self.assertTrue(group["members"][-1]["isYou"])
        self.assertEqual(group["members"][-1]["floorplan"], "4B4B")
        self.assertEqual(group["myJoinDetails"]["budgetMax"], 1400)

        mine = client.get("/api/me/groups").json()["groups"]
        self.assertEqual((mine[0]["name"], mine[0]["myStatus"], mine[0]["signed"]), ("Apt1 GROUP", "member", 4))

        self.assertEqual(client.delete("/api/groups/1/membership").status_code, 204)
        group = client.get("/api/groups/1").json()
        self.assertIsNone(group["myStatus"])
        self.assertEqual(group["signed"], 3)

    def test_notes_are_optional_kept_per_group_and_keep_line_breaks(self):
        client = demo_client()
        self.assertEqual(post(client, "/api/groups/1/membership", JOIN_BODY).status_code, 201)
        self.assertEqual(client.get("/api/groups/1").json()["members"][-1]["notes"], "")
        body = {**JOIN_BODY, "floorplan": "4B2B", "notes": "  Night owl\nMoving in August  "}
        self.assertEqual(post(client, "/api/groups/9/membership", body).status_code, 201)
        self.assertEqual(client.get("/api/groups/9").json()["members"][-1]["notes"], "Night owl\nMoving in August")
        self.assertEqual(client.get("/api/groups/1").json()["members"][-1]["notes"], "")

    def test_null_note_counts_as_blank(self):
        response = post(demo_client(), "/api/groups/1/membership", {**JOIN_BODY, "notes": None})
        self.assertEqual(response.status_code, 201)

    def test_note_too_long_is_rejected(self):
        response = post(demo_client(), "/api/groups/1/membership", {**JOIN_BODY, "notes": "x" * 241})
        self.assertEqual(set(response.json()["errors"]), {"notes"})

    def test_long_notes_everywhere_cannot_overflow_the_session_cookie(self):
        import random, string
        client = demo_client()
        for group in data.GROUPS:
            floorplan = data.APARTMENT_BY_ID[group["apartmentId"]]["floorplans"][0]
            note = "".join(random.choices(string.ascii_letters, k=240))
            response = post(client, f"/api/groups/{group['id']}/membership", {**JOIN_BODY, "floorplan": floorplan, "notes": note})
            if response.status_code == 400:
                self.assertEqual(set(response.json()["errors"]), {"notes"})
                response = post(client, f"/api/groups/{group['id']}/membership", {**JOIN_BODY, "floorplan": floorplan})
        self.assertLess(len(client.cookies["sessionid"].value), 3800)
        self.assertEqual(client.get("/api/me/groups").status_code, 200)

    def test_membership_from_before_notes_existed_still_renders(self):
        client = demo_client()
        session = client.session
        record = dict(JOIN_BODY)  # saved before the notes field existed
        session["account"] = "demo"
        session["joined"] = {"demo": {"1": record}}
        session.save()
        client.cookies["sessionid"] = session.session_key
        group = client.get("/api/groups/1").json()
        self.assertEqual(group["myStatus"], "member")
        self.assertEqual(group["members"][-1]["notes"], "")

    def test_membership_survives_logging_out_and_back_in(self):
        client = demo_client()
        post(client, "/api/groups/1/membership", {**JOIN_BODY, "notes": "Early riser"})
        post(client, "/api/logout")
        post(client, "/api/login", {"email": data.DEMO_EMAIL, "password": data.DEMO_PASSWORD})
        group = client.get("/api/groups/1").json()
        self.assertEqual(group["myStatus"], "member")
        self.assertEqual(group["members"][-1]["notes"], "Early riser")

    def test_reviewers_sharing_the_demo_login_stay_separate(self):
        first, second = demo_client(), demo_client()
        post(first, "/api/groups/1/membership", JOIN_BODY)
        client_group = second.get("/api/groups/1").json()
        self.assertIsNone(client_group["myStatus"])
        self.assertEqual(client_group["signed"], 3)
        self.assertEqual(post(second, "/api/groups/1/membership", JOIN_BODY).status_code, 201)

    def test_signed_up_account_can_join_and_appears_on_roster(self):
        client = Client()
        post(client, "/api/signup", {**JOIN_BODY, "firstName": "Taylor", "email": "t@gatech.edu", "password": "longenough"})
        body = {**JOIN_BODY, "firstName": "Taylor", "email": "t@gatech.edu"}
        self.assertEqual(post(client, "/api/groups/1/membership", body).status_code, 201)
        member = client.get("/api/groups/1").json()["members"][-1]
        self.assertEqual(member["firstName"], "Taylor")
        self.assertTrue(member["isYou"])

    def test_member_of_a_seeded_group_can_leave_and_rejoin(self):
        client = demo_client()
        self.assertEqual(client.get("/api/groups/6").json()["myStatus"], "member")
        self.assertEqual(client.delete("/api/groups/6/membership").status_code, 204)
        group = client.get("/api/groups/6").json()
        self.assertIsNone(group["myStatus"])
        self.assertEqual(group["signed"], 1)
        self.assertEqual(post(client, "/api/groups/6/membership", JOIN_BODY).status_code, 201)
        group = client.get("/api/groups/6").json()
        self.assertEqual((group["myStatus"], group["signed"]), ("member", 2))

    def test_organizer_can_remove_a_member(self):
        client = demo_client()
        self.assertEqual(client.get("/api/groups/3").json()["signed"], 12)
        self.assertEqual(client.delete("/api/groups/3/members/6").status_code, 204)
        group = client.get("/api/groups/3").json()
        self.assertEqual(group["signed"], 11)
        self.assertNotIn(6, [member["id"] for member in group["members"]])
        self.assertEqual(client.delete("/api/groups/3/members/6").status_code, 404)

    def test_only_the_organizer_can_remove_and_never_themselves(self):
        client = demo_client()
        self.assertEqual(client.delete("/api/groups/1/members/2").status_code, 403)
        self.assertEqual(client.get("/api/groups/1").json()["signed"], 3)
        self.assertEqual(client.delete(f"/api/groups/3/members/{data.DEMO_STUDENT_ID}").status_code, 400)
        self.assertEqual(client.delete("/api/groups/3/membership").status_code, 400)
        self.assertEqual(client.get("/api/groups/3").json()["signed"], 12)

    def test_removal_stays_private_to_that_browser(self):
        first, second = demo_client(), demo_client()
        first.delete("/api/groups/3/members/6")
        self.assertEqual(second.get("/api/groups/3").json()["signed"], 12)

    def test_incomplete_form_reports_each_field(self):
        body = {"firstName": "", "lastName": "", "email": "x", "phone": "1", "budgetMin": 900, "budgetMax": 800}
        response = post(demo_client(), "/api/groups/1/membership", body)
        self.assertEqual(response.status_code, 400)
        self.assertEqual(
            set(response.json()["errors"]),
            {"firstName", "lastName", "email", "phone", "budget", "floorplan", "pets"},
        )

    def test_unusable_budget_numbers_are_a_validation_error(self):
        for bad_value in ("abc", None, float("inf"), float("nan")):
            body = {**JOIN_BODY, "budgetMin": bad_value}
            response = post(demo_client(), "/api/groups/1/membership", body)
            self.assertEqual(response.status_code, 400, bad_value)
            self.assertEqual(set(response.json()["errors"]), {"budget"}, bad_value)

    def test_floorplan_must_exist_at_that_apartment(self):
        body = {**JOIN_BODY, "floorplan": "4B2B"}
        response = post(demo_client(), "/api/groups/9/membership", body)
        self.assertEqual(response.status_code, 201)
        response = post(demo_client(), "/api/groups/8/membership", body)
        self.assertEqual(set(response.json()["errors"]), {"floorplan"})

    def test_cannot_join_twice_or_join_own_group(self):
        client = demo_client()
        post(client, "/api/groups/1/membership", JOIN_BODY)
        self.assertEqual(post(client, "/api/groups/1/membership", JOIN_BODY).status_code, 409)
        self.assertEqual(post(client, "/api/groups/3/membership", JOIN_BODY).status_code, 409)

    def test_unknown_ids_are_404(self):
        client = demo_client()
        for path in ("/api/apartments/999", "/api/groups/999", "/api/nope"):
            self.assertEqual(client.get(path).status_code, 404, path)
        self.assertEqual(post(client, "/api/groups/999/membership", JOIN_BODY).status_code, 404)


class ReactAppTests(SimpleTestCase):
    def test_app_routes_are_not_handled_by_the_api(self):
        response = Client().get("/apartments/1")
        self.assertIn(response.status_code, (200, 503))
        self.assertNotIn("application/json", response["Content-Type"])
