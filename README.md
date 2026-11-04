# Campus Pool

Mid-high-fidelity prototype (V1) for CS 3803. Georgia Tech students find apartments with group signing deals and join other students to unlock the discount.

The frontend is React and the backend is Django. All content is dummy data, and there is no database.

**Demo login:** `demo@gatech.edu` / `campuspool` (the login screen can also fill this in for you)

## Run it

You need Python 3.12 or newer. You don't need Node unless you're changing the frontend, because Django serves the built copy in `frontend/dist`.

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python manage.py runserver
```

Then open http://localhost:8000.

## Change the frontend

Keep Django running in one terminal, and in another:

```bash
cd frontend
npm install
npm run dev                    # http://localhost:5173, reloads as you edit
```

**Before you commit, run `npm run build` and commit `frontend/dist`.** That folder is what Django and the live site serve, so changes won't show up there without it.

## Run the backend tests

```bash
cd backend
python manage.py test
```

## Where things are

| To change | Edit |
| --- | --- |
| Apartments, groups, students, demo login | `backend/api/dummy_data.py` |
| API behavior and form validation | `backend/api/views.py` |
| A screen | `frontend/src/pages/` |
| Colors, fonts, layout | `frontend/src/styles.css` |

The task scenarios refer to "Apt 1", "Apt1 GROUP", and "Join Apt1 GROUP" by name, so keep those labels.

Joining a group takes effect right away, with no approval step. Members can leave, and the organizer can remove members.

| Lo-fi screen | Route | File |
| --- | --- | --- |
| 1. Login | `/login` | `pages/Login.jsx` |
| 2. Profile | `/profile` | `pages/Profile.jsx` |
| 3. Apartments | `/apartments` | `pages/Apartments.jsx` |
| 4 and 5. Apartment details and groups | `/apartments/1` | `pages/ApartmentDetail.jsx` |
| 6. Group page | `/groups/1` | `pages/GroupDetail.jsx` |
| 7. Join form | `/groups/1/join` | `pages/JoinGroup.jsx` |
| Join confirmation (from the workflow diagram) | `/groups/1/confirmation` | `pages/JoinConfirmation.jsx` |

### How data is stored

Whatever a visitor changes (groups joined or left, members removed, profile edits, a signed-up account) is saved in their own signed browser cookie. People sharing the demo login at the same time can't affect each other, and the server has nothing to store or reset. To start over in a browser, clear its cookies for the site.

## Deploy

The site is set up for Render's free plan in `render.yaml`:

1. Push this repo to GitHub.
2. In Render, choose **New > Blueprint**, connect the repo, pick the branch, and click **Deploy Blueprint**.
3. Check that the `.onrender.com` link works in a private browser window, where you're logged out of everything.

Good to know:

- **Open the link a couple of minutes before class.** The free plan sleeps after 15 minutes without visitors and takes about a minute to wake up.
- **V1 can't change until it's graded,** so pushes don't redeploy. To publish a new version later, use **Manual Deploy** in the Render dashboard.

## Photo credits

Apartment photos are from [Unsplash](https://unsplash.com/license), identified here by photo ID.

| File | Unsplash photo ID |
| --- | --- |
| `apt1-exterior` | `1460317442991-0ec209397118` |
| `apt2-exterior` | `1515263487990-61b07816b324` |
| `apt3-exterior` | `1574362848149-11496d93a7c7` |
| `apt4-exterior` | `1545324418-cc1a3fa10c00` |
| `apt5-exterior` | `1551361415-69c87624334f` |
| `apt6-exterior` | `1469022563428-aa04fef9f5a2` |
| `living-1` | `1493809842364-78817add7ffb` |
| `living-2` | `1560448204-e02f11c3d0e2` |
| `living-3` | `1502672260266-1c1ef2d93688` |
| `living-4` | `1522708323590-d24dbb6b0267` |
| `kitchen-1` | `1484154218962-a197022b5858` |
| `bedroom-1` | `1505693416388-ac5ce068fe85` |
| `bedroom-2` | `1499916078039-922301b0eb9b` |
| `bedroom-3` | `1540518614846-7eded433c457` |
