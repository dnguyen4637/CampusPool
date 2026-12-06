"""JSON API for the Campus Pool prototype.

There is no database. Listings come from dummy_data.py, and anything a visitor
changes is kept in their own signed session cookie. That way, reviewers sharing
the demo login at the same time never see each other's changes.

Session layout:
    account         "demo" or "custom"; missing when logged out
    demo_profile    edits to the demo user's contact details
    custom_account  {"profile": {...}, "password": <hash>} from the Sign Up screen
    joined          {"demo" or "custom": {"<group id>": {...join form...}}}
    removed         {"demo" or "custom": {"<group id>": [student ids no longer in it]}}
"""

import json
import re
from functools import wraps

from django.contrib.auth.hashers import check_password, make_password
from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.decorators.http import require_GET, require_http_methods, require_POST

from . import dummy_data as data

DEMO = "demo"
CUSTOM = "custom"
CONTACT_FIELDS = ("firstName", "lastName", "email", "phone")
MAX_FIELD_LENGTH = 80  # keeps the session cookie under the browsers' 4 KB limit
MAX_NOTES_LENGTH = 240
# Notes for every group this browser joined, across its accounts. Past this the
# session cookie can outgrow the browser's 4 KB limit and silently disappear.
MAX_NOTES_PER_BROWSER = 1500
BUDGET_MIN = 500
BUDGET_MAX = 3000
JOINED_STUDENT_ID = 0  # A signed-up account in a roster; it has no entry in dummy_data.


# --- Request helpers ---------------------------------------------------------


def _json_body(request):
    try:
        body = json.loads(request.body or b"{}")
    except ValueError:
        return {}
    return body if isinstance(body, dict) else {}


def _clean(body, field):
    return str(body.get(field, "")).strip()[:MAX_FIELD_LENGTH]


def _clean_contact(body):
    return {field: _clean(body, field) for field in CONTACT_FIELDS}


def _contact_errors(contact):
    errors = {}
    if not contact["firstName"]:
        errors["firstName"] = "Enter your first name."
    if not contact["lastName"]:
        errors["lastName"] = "Enter your last name."
    try:
        validate_email(contact["email"])
    except ValidationError:
        errors["email"] = "Enter a valid email, like name@gatech.edu."
    if len(re.sub(r"\D", "", contact["phone"])) != 10:
        errors["phone"] = "Enter a 10-digit phone number, like 404-555-0142."
    return errors


def _not_found(message):
    return JsonResponse({"error": message}, status=404)


# --- Session helpers ---------------------------------------------------------


def _profile(request):
    account = request.session.get("account")
    if account == DEMO:
        return {**data.DEMO_PROFILE, **request.session.get("demo_profile", {})}
    if account == CUSTOM and "custom_account" in request.session:
        return request.session["custom_account"]["profile"]
    return None


def _account_state(request, key):
    return request.session.get(key, {}).get(request.session.get("account"), {})


def _save_account_state(request, key, value):
    state = request.session.get(key, {})
    state[request.session["account"]] = value
    request.session[key] = state


def _joined(request):
    """Groups this account joined here, keyed by group id (session keys are strings)."""
    return _account_state(request, "joined")


def _removed_ids(request, group):
    return _account_state(request, "removed").get(str(group["id"]), [])


def _is_organizer(request, group):
    return request.session.get("account") == DEMO and group["organizer"] == data.DEMO_STUDENT_ID


def _match_account(request, email, password):
    demo_emails = {data.DEMO_EMAIL, request.session.get("demo_profile", {}).get("email", "").lower()}
    if email in demo_emails and password == data.DEMO_PASSWORD:
        return DEMO
    custom = request.session.get("custom_account")
    if custom and email == custom["profile"]["email"].lower():
        if check_password(password, custom["password"]):
            return CUSTOM
    return None


def login_required(view):
    @wraps(view)
    def wrapped(request, *args, **kwargs):
        if _profile(request) is None:
            return JsonResponse({"error": "Please log in."}, status=401)
        return view(request, *args, **kwargs)

    return wrapped


# --- Serializers -------------------------------------------------------------


def _student_json(request, student_id):
    student = data.STUDENTS[student_id]
    if student_id == data.DEMO_STUDENT_ID and request.session.get("account") == DEMO:
        profile = _profile(request)
        return {
            **student,
            "firstName": profile["firstName"],
            "lastName": profile["lastName"],
            "isYou": True,
        }
    return {**student, "isYou": False}


def _joined_student_json(request, group):
    """The current user as a roster entry, using what they entered when joining."""
    record = _joined(request)[str(group["id"])]
    is_demo = request.session.get("account") == DEMO
    base = data.STUDENTS[data.DEMO_STUDENT_ID] if is_demo else {"id": JOINED_STUDENT_ID}
    return {
        **base,
        "firstName": record["firstName"],
        "lastName": record["lastName"],
        "floorplan": record["floorplan"],
        "budgetMin": record["budgetMin"],
        "budgetMax": record["budgetMax"],
        "notes": record.get("notes", ""),
        "pets": record["pets"] == "yes",
        "isYou": True,
    }


def _roster(request, group):
    removed = _removed_ids(request, group)
    members = [
        _student_json(request, student_id)
        for student_id in group["members"]
        if student_id not in removed
    ]
    if str(group["id"]) in _joined(request):
        members.append(_joined_student_json(request, group))
    return members


def _my_status(request, group):
    if _is_organizer(request, group):
        return "organizer"
    if any(member["isYou"] for member in _roster(request, group)):
        return "member"
    return None


def _group_summary(request, group):
    apartment = data.APARTMENT_BY_ID[group["apartmentId"]]
    return {
        "id": group["id"],
        "name": group["name"],
        "organizer": _student_json(request, group["organizer"]),
        "signed": len(_roster(request, group)),
        "needed": apartment["studentsNeeded"],
        "myStatus": _my_status(request, group),
        "apartment": apartment,
    }


# --- Accounts ----------------------------------------------------------------


@ensure_csrf_cookie
@require_GET
def session(request):
    return JsonResponse({"user": _profile(request)})


@require_POST
def login(request):
    body = _json_body(request)
    email = _clean(body, "email").lower()
    password = str(body.get("password", ""))

    errors = {}
    if not email:
        errors["email"] = "Enter your email."
    if not password:
        errors["password"] = "Enter your password."
    if errors:
        return JsonResponse({"errors": errors}, status=400)

    account = _match_account(request, email, password)
    if account is None:
        return JsonResponse(
            {"error": "That email and password don't match. Try again or use the demo account."},
            status=401,
        )
    request.session["account"] = account
    return JsonResponse({"user": _profile(request)})


@require_POST
def signup(request):
    body = _json_body(request)
    contact = _clean_contact(body)
    password = str(body.get("password", ""))

    errors = _contact_errors(contact)
    if contact["email"].lower() == data.DEMO_EMAIL:
        errors["email"] = "That's the demo account's email. Log in with it instead."
    if len(password) < 8:
        errors["password"] = "Use at least 8 characters."
    if errors:
        return JsonResponse({"errors": errors}, status=400)

    # One signed-up account per browser: a new one replaces the last one.
    for key in ("joined", "removed"):
        state = request.session.get(key, {})
        state.pop(CUSTOM, None)
        request.session[key] = state
    request.session["custom_account"] = {"profile": contact, "password": make_password(password)}
    request.session["account"] = CUSTOM
    return JsonResponse({"user": contact}, status=201)


@require_POST
def logout(request):
    request.session.pop("account", None)
    return HttpResponse(status=204)


@require_http_methods(["PATCH"])
@login_required
def update_me(request):
    contact = _clean_contact(_json_body(request))
    errors = _contact_errors(contact)
    if errors:
        return JsonResponse({"errors": errors}, status=400)

    if request.session["account"] == DEMO:
        request.session["demo_profile"] = contact
    else:
        request.session["custom_account"] = {**request.session["custom_account"], "profile": contact}
    return JsonResponse({"user": _profile(request)})


@require_GET
@login_required
def my_groups(request):
    mine = [group for group in data.GROUPS if _my_status(request, group)]
    # Anything joined just now goes first, so people can see that it worked.
    mine.sort(key=lambda group: str(group["id"]) not in _joined(request))
    return JsonResponse({"groups": [_group_summary(request, group) for group in mine]})


# --- Apartments and groups ---------------------------------------------------


@require_GET
@login_required
def apartment_list(request):
    return JsonResponse({"apartments": data.APARTMENTS})


@require_GET
@login_required
def apartment_detail(request, apartment_id):
    apartment = data.APARTMENT_BY_ID.get(apartment_id)
    if apartment is None:
        return _not_found("We couldn't find that apartment.")
    groups = [group for group in data.GROUPS if group["apartmentId"] == apartment_id]
    return JsonResponse(
        {**apartment, "groups": [_group_summary(request, group) for group in groups]}
    )


@require_GET
@login_required
def group_detail(request, group_id):
    group = data.GROUP_BY_ID.get(group_id)
    if group is None:
        return _not_found("We couldn't find that group.")
    return JsonResponse(
        {
            **_group_summary(request, group),
            "members": _roster(request, group),
            "myJoinDetails": _joined(request).get(str(group_id)),
        }
    )


def _remove_from_roster(request, group, student_id):
    removed = dict(_account_state(request, "removed"))
    key = str(group["id"])
    removed[key] = [*removed.get(key, []), student_id]
    _save_account_state(request, "removed", removed)


@require_http_methods(["POST", "DELETE"])
@login_required
def membership(request, group_id):
    """Join a group (POST) or leave it (DELETE). Joining takes effect right away."""
    group = data.GROUP_BY_ID.get(group_id)
    if group is None:
        return _not_found("We couldn't find that group.")

    status = _my_status(request, group)
    joined = dict(_joined(request))
    key = str(group_id)

    if request.method == "DELETE":
        if status == "organizer":
            return JsonResponse({"error": "The organizer can't leave their own group."}, status=400)
        if key in joined:
            joined.pop(key)
            _save_account_state(request, "joined", joined)
        elif status == "member":
            _remove_from_roster(request, group, data.DEMO_STUDENT_ID)
        return HttpResponse(status=204)

    if status:
        return JsonResponse({"error": "You're already in this group."}, status=409)

    apartment = data.APARTMENT_BY_ID[group["apartmentId"]]
    body = _json_body(request)
    contact = _clean_contact(body)
    errors = _contact_errors(contact)

    try:
        budget_min, budget_max = int(body.get("budgetMin")), int(body.get("budgetMax"))
    except (TypeError, ValueError, OverflowError):
        budget_min = budget_max = 0
    if not BUDGET_MIN <= budget_min < budget_max <= BUDGET_MAX:
        errors["budget"] = "Choose a budget range between $500 and $3,000."

    floorplan = body.get("floorplan")
    if floorplan not in apartment["floorplans"]:
        errors["floorplan"] = "Choose a floorplan."

    notes = body.get("notes") or ""
    if not isinstance(notes, str) or len(notes) > MAX_NOTES_LENGTH:
        errors["notes"] = f"Use up to {MAX_NOTES_LENGTH} characters for your notes."
    else:
        notes = notes.strip()
        used = sum(
            len(record.get("notes", ""))
            for account_groups in request.session.get("joined", {}).values()
            for record in account_groups.values()
        )
        if used + len(notes) > MAX_NOTES_PER_BROWSER:
            errors["notes"] = (
                "Your notes in other groups already use most of the space this prototype "
                "allows. Shorten this note or leave it blank."
            )

    pets = body.get("pets")
    if pets not in ("yes", "no"):
        errors["pets"] = "Tell the group whether you have pets."

    if errors:
        return JsonResponse({"errors": errors}, status=400)

    joined[key] = {
        "notes": notes,
        **contact,
        "budgetMin": budget_min,
        "budgetMax": budget_max,
        "floorplan": floorplan,
        "pets": pets,
    }
    _save_account_state(request, "joined", joined)
    return JsonResponse({"joined": joined[key]}, status=201)


@require_http_methods(["DELETE"])
@login_required
def remove_member(request, group_id, student_id):
    """The one thing only an organizer can do: take someone out of their group."""
    group = data.GROUP_BY_ID.get(group_id)
    if group is None:
        return _not_found("We couldn't find that group.")
    if not _is_organizer(request, group):
        return JsonResponse({"error": "Only the organizer can remove members."}, status=403)
    if student_id == group["organizer"]:
        return JsonResponse({"error": "The organizer can't be removed."}, status=400)
    if not any(member["id"] == student_id for member in _roster(request, group)):
        return _not_found("That student isn't in this group.")
    _remove_from_roster(request, group, student_id)
    return HttpResponse(status=204)


def not_found(request):
    return _not_found("That API endpoint doesn't exist.")
