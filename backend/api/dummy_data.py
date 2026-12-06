"""Placeholder content for the prototype. Everything the app shows starts here.

The task scenarios refer to "Apt 1", "Apt1 GROUP", and this demo login by name,
so keep those if you edit this file. A group's progress is the length of its
members list, and the organizer counts as a member.
"""

DEMO_EMAIL = "demo@gatech.edu"
DEMO_PASSWORD = "campuspool"
DEMO_PROFILE = {
    "firstName": "Jordan",
    "lastName": "Rivera",
    "email": DEMO_EMAIL,
    "phone": "404-555-0142",
}
DEMO_STUDENT_ID = 100


def _photos(name, exterior, *rooms):
    photos = [{"src": f"/images/{exterior}.webp", "alt": f"{name} building exterior"}]
    for filename, room in rooms:
        photos.append({"src": f"/images/{filename}.webp", "alt": f"{name} {room}"})
    return photos


APARTMENTS = [
    {
        "id": 1,
        "name": "Apt 1",
        "address": "Spring St NW, Midtown",
        "distanceMiles": 0.5,
        "rent": 1250,
        "discount": 300,
        "studentsNeeded": 10,
        "deadline": "2027-04-02",
        "floorplans": ["4B4B", "4B2B", "1B1B"],
        "petsAllowed": True,
        "amenities": ["Furnished", "Gym", "Study lounge", "In-unit laundry"],
        "photos": _photos(
            "Apt 1", "apt1-exterior", ("living-1", "living room"), ("kitchen-1", "kitchen")
        ),
    },
    {
        "id": 2,
        "name": "Apt 2",
        "address": "W Peachtree St NW, Midtown",
        "distanceMiles": 0.3,
        "rent": 1480,
        "discount": 350,
        "studentsNeeded": 15,
        "deadline": "2027-03-05",
        "floorplans": ["4B4B", "1B1B"],
        "petsAllowed": False,
        "amenities": ["Furnished", "Rooftop pool", "Parking garage", "Walk to MARTA"],
        "photos": _photos(
            "Apt 2", "apt2-exterior", ("living-2", "living room"), ("bedroom-1", "bedroom")
        ),
    },
    {
        "id": 3,
        "name": "Apt 3",
        "address": "Hemphill Ave NW, Home Park",
        "distanceMiles": 1.1,
        "rent": 1090,
        "discount": 200,
        "studentsNeeded": 8,
        "deadline": "2027-05-10",
        "floorplans": ["4B4B", "4B2B"],
        "petsAllowed": True,
        "amenities": ["Free parking", "Courtyard", "In-unit laundry"],
        "photos": _photos(
            "Apt 3", "apt3-exterior", ("living-3", "living room"), ("bedroom-2", "bedroom")
        ),
    },
    {
        "id": 4,
        "name": "Apt 4",
        "address": "17th St NW, Atlantic Station",
        "distanceMiles": 0.8,
        "rent": 1320,
        "discount": 340,
        "studentsNeeded": 20,
        "deadline": "2027-05-05",
        "floorplans": ["4B4B", "4B2B"],
        "petsAllowed": True,
        "amenities": ["Furnished", "Gym", "Shuttle to campus", "Dog park"],
        "photos": _photos(
            "Apt 4", "apt4-exterior", ("living-4", "living room"), ("bedroom-3", "bedroom")
        ),
    },
    {
        "id": 5,
        "name": "Apt 5",
        "address": "Techwood Dr NW, Midtown",
        "distanceMiles": 0.2,
        "rent": 1620,
        "discount": 350,
        "studentsNeeded": 12,
        "deadline": "2027-04-16",
        "floorplans": ["4B4B", "1B1B"],
        "petsAllowed": False,
        "amenities": ["Furnished", "Rooftop lounge", "Gym", "Study rooms"],
        "photos": _photos(
            "Apt 5", "apt5-exterior", ("kitchen-1", "kitchen"), ("bedroom-1", "bedroom")
        ),
    },
    {
        "id": 6,
        "name": "Apt 6",
        "address": "Marietta St NW, West Midtown",
        "distanceMiles": 1.4,
        "rent": 1060,
        "discount": 150,
        "studentsNeeded": 6,
        "deadline": "2027-06-01",
        "floorplans": ["4B2B", "1B1B"],
        "petsAllowed": True,
        "amenities": ["Free parking", "Shuttle to campus", "Balconies"],
        "photos": _photos(
            "Apt 6", "apt6-exterior", ("living-3", "living room"), ("bedroom-2", "bedroom")
        ),
    },
    {
        "id": 7,
        "name": "The Standard at Atlanta",
        "address": "Spring St NW, Tech Square",
        "distanceMiles": 0.4,
        "rent": 1680,
        "discount": 250,
        "studentsNeeded": 10,
        "deadline": "2027-03-20",
        "floorplans": ["2B2B", "4B4B"],
        "petsAllowed": True,
        "amenities": ["Study lounge", "In-unit laundry"],
        "photos": _photos("The Standard at Atlanta", "apt1-exterior", ("living-4", "living room")),
    },
    {
        "id": 8,
        "name": "SQ5",
        "address": "Spring St NW, Tech Square",
        "distanceMiles": 0.1,
        "rent": 1900,
        "discount": 250,
        "studentsNeeded": 8,
        "deadline": "2027-04-10",
        "floorplans": ["1B1B", "2B2B"],
        "petsAllowed": True,
        "amenities": ["Study lounge", "In-unit laundry"],
        "photos": _photos("SQ5", "apt2-exterior", ("living-1", "living room")),
    },
    {
        "id": 9,
        "name": "Here Atlanta",
        "address": "Spring St NW, Midtown",
        "distanceMiles": 0.6,
        "rent": 1550,
        "discount": 250,
        "studentsNeeded": 7,
        "deadline": "2027-04-24",
        "floorplans": ["1B1B", "4B4B"],
        "petsAllowed": False,
        "amenities": ["Study lounge", "In-unit laundry"],
        "photos": _photos("Here Atlanta", "apt3-exterior", ("living-2", "living room")),
    },
    {
        "id": 10,
        "name": "The Mark",
        "address": "10th St NW, Midtown",
        "distanceMiles": 0.7,
        "rent": 1410,
        "discount": 300,
        "studentsNeeded": 12,
        "deadline": "2027-05-12",
        "floorplans": ["2B2B", "4B2B"],
        "petsAllowed": True,
        "amenities": ["Study lounge", "In-unit laundry"],
        "photos": _photos("The Mark", "apt4-exterior", ("living-3", "living room")),
    },
    {
        "id": 11,
        "name": "Whistler",
        "address": "Spring St NW, Midtown",
        "distanceMiles": 0.9,
        "rent": 1650,
        "discount": 150,
        "studentsNeeded": 9,
        "deadline": "2027-05-22",
        "floorplans": ["1B1B", "4B4B"],
        "petsAllowed": True,
        "amenities": ["Study lounge", "In-unit laundry"],
        "photos": _photos("Whistler", "apt5-exterior", ("living-4", "living room")),
    },
    {
        "id": 12,
        "name": "Inspire",
        "address": "McAfee St NW, West Midtown",
        "distanceMiles": 1.2,
        "rent": 1100,
        "discount": 100,
        "studentsNeeded": 6,
        "deadline": "2027-06-08",
        "floorplans": ["2B2B", "4B4B"],
        "petsAllowed": False,
        "amenities": ["Study lounge", "In-unit laundry"],
        "photos": _photos("Inspire", "apt6-exterior", ("living-1", "living room")),
    },
]

_STUDENT_NAMES = """
Priya Raman, Marcus Bell, Lena Ortiz, Owen Park, Sofia Reyes, Ethan Cole, Maya Patel,
Noah Kim, Ava Thompson, Liam Okafor, Zoe Chen, Caleb Foster, Nadia Hassan, Ben Alvarez,
Grace Liu, Theo Brooks, Hana Sato, Jamal Wright, Elena Petrova, Sam Fischer, Isabel Cruz,
Dev Shah, Claire Dubois, Andre Mitchell, Yuna Choi, Dante Ward, Fatima Noor, Lucas Romero,
Tessa Nolan, Kofi Mensah, Mina Haddad, Ryan Walsh, Aisha Bello, Diego Santos,
Emma Lindqvist, Arjun Menon, Chloe Martin, Victor Tran, Leah Goldberg, Omar Farouk,
Julia Novak, Henry Zhao, Rosa Delgado, Miles Turner,
Riley James, Anika Shah, Jasmine Wu, Isaac Reed, Ella Stone, Sora Lee, Leo Watts, Cara Allen,
Iris Moon, Axel Ross, Naomi Green, Arun Paul, Mira Rao, Felix Shaw, Erin West, Kai Lane,
Sara Moss, Eli Grant
"""

_YEARS = ["2nd year", "3rd year", "4th year", "3rd year", "Grad student"]
_MAJORS = [
    "Computer Science",
    "Mechanical Engineering",
    "Industrial Engineering",
    "Biomedical Engineering",
    "Business",
    "Architecture",
    "Aerospace Engineering",
]

STUDENTS = {DEMO_STUDENT_ID: {
    "id": DEMO_STUDENT_ID,
    "firstName": DEMO_PROFILE["firstName"],
    "lastName": DEMO_PROFILE["lastName"],
    "year": "3rd year",
    "major": "Computer Science",
    "floorplan": "4B4B",
    "budgetMin": 900,
    "budgetMax": 1300,
    "pets": False,
}}
for _id, _name in enumerate(_STUDENT_NAMES.replace("\n", " ").split(","), start=1):
    _first, _last = _name.split()
    STUDENTS[_id] = {
        "id": _id,
        "firstName": _first,
        "lastName": _last,
        "year": _YEARS[_id % len(_YEARS)],
        "major": _MAJORS[_id % len(_MAJORS)],
    }

GROUPS = [
    {"id": 1, "name": "Apt1 GROUP", "apartmentId": 1, "organizer": 1, "members": [1, 2, 3]},
    {"id": 2, "name": "Apt1 Friends", "apartmentId": 1, "organizer": 4, "members": [4, 5]},
    {
        "id": 3,
        "name": "Apt2 GROUP",
        "apartmentId": 2,
        "organizer": DEMO_STUDENT_ID,
        "members": [DEMO_STUDENT_ID, *range(6, 17)],
    },
    {"id": 4, "name": "Apt2 Roommates", "apartmentId": 2, "organizer": 17, "members": [*range(17, 21)]},
    {"id": 5, "name": "Apt3 GROUP", "apartmentId": 3, "organizer": 21, "members": [*range(21, 26)]},
    {"id": 6, "name": "Apt4 GROUP", "apartmentId": 4, "organizer": 26, "members": [26, DEMO_STUDENT_ID]},
    {"id": 7, "name": "Apt4 Club Soccer", "apartmentId": 4, "organizer": 27, "members": [*range(27, 36)]},
    {"id": 8, "name": "Apt5 Robotics Club", "apartmentId": 5, "organizer": 36, "members": [*range(36, 43)]},
    {"id": 9, "name": "Apt6 GROUP", "apartmentId": 6, "organizer": 43, "members": [43, 44]},
    {"id": 10, "name": "The Standard at Atlanta Roommates", "apartmentId": 7, "organizer": 45, "members": [45, 46, 47]},
    {"id": 11, "name": "SQ5 Roommates", "apartmentId": 8, "organizer": 48, "members": [48, 49, 50, 51]},
    {"id": 12, "name": "Here Atlanta Roommates", "apartmentId": 9, "organizer": 52, "members": [52, 53]},
    {"id": 13, "name": "The Mark Roommates", "apartmentId": 10, "organizer": 54, "members": [54, 55, 56]},
    {"id": 14, "name": "Whistler Roommates", "apartmentId": 11, "organizer": 57, "members": [57, 58, 59, 60]},
    {"id": 15, "name": "Inspire Roommates", "apartmentId": 12, "organizer": 61, "members": [61, 62]},
]

APARTMENT_BY_ID = {apartment["id"]: apartment for apartment in APARTMENTS}
GROUP_BY_ID = {group["id"]: group for group in GROUPS}

for _apartment in APARTMENTS:
    _apartment["dealRent"] = _apartment["rent"] - _apartment["discount"]

# Give each student preferences that make sense for the apartment their group
# is signing at, so nobody wants a floorplan or a pet that building doesn't allow.
for _group in GROUPS:
    _apartment = APARTMENT_BY_ID[_group["apartmentId"]]
    for _id in _group["members"]:
        if _id == DEMO_STUDENT_ID:
            continue
        _base = _apartment["dealRent"] // 50 * 50
        STUDENTS[_id].update(
            floorplan=_apartment["floorplans"][_id % len(_apartment["floorplans"])],
            budgetMin=_base - 50 * (_id % 4 + 1),
            budgetMax=_base + 100 * (_id % 3 + 1),
            pets=_apartment["petsAllowed"] and _id % 3 == 0,
        )
