# Asas — HR and internal work platform for hospitals

Asas (أساس) is an HR and internal-communication platform built for Ministry
of Health hospitals in Saudi Arabia. Staff ask for leave and short permissions,
managers approve them, and the administration runs meetings, memos, shifts,
appointments, tickets and official correspondence from one place. The same
app adapts to each person's role: an employee sees their own requests, a
department manager sees their team, and the administration sees everything.

**Live demo:** https://asas.framecasts.com — it runs on sample data for one
hospital (King Fahd Hospital, Riyadh) and the login form is already filled
in, so just press *Login*. You are signed in as the hospital director, who can
open every screen. To see the app as a department manager, sign in as
`noura.harbi@asas-demo.sa` (Head of Nursing) with any password.

| Home | Leave requests waiting for approval |
| --- | --- |
| ![Home](docs/home.jpg) | ![Vacation requests](docs/vacation-requests.jpg) |

| Department structure | Meetings |
| --- | --- |
| ![Departments](docs/departments.jpg) | ![Meetings](docs/meetings.jpg) |

| Shifts | Chat |
| --- | --- |
| ![Shifts](docs/shifts.jpg) | ![Chat](docs/chat.jpg) |

On a phone the sidebar becomes a menu and tables turn into cards.

| Phone — home | Phone — requests | Phone — tasks | Phone — Arabic |
| --- | --- | --- | --- |
| ![Phone home](docs/phone-home.jpg) | ![Phone requests](docs/phone-requests.jpg) | ![Phone tasks](docs/phone-tasks.jpg) | ![Phone Arabic](docs/phone-home-ar.jpg) |

## What's inside

**For every employee**

- **Profile**: personal and job information, qualifications and training
  courses, attachments (CV, ID, licences) and remaining leave balance.
- **Permission requests** (leaving work for a few hours) and **leave
  requests** — certain, planned (with suggested periods) and compensatory —
  with their history and status.
- **Tasks** of each department, with comments, files and voice notes.
- **Chat** with colleagues, and **notifications** for new requests,
  meetings and memos.
- English and Arabic (right-to-left).

**For managers**

- Requests **waiting for approval** in their departments: accept, reject with
  a reason, or delegate to the vice manager.
- **Employees** of each department and monthly **performance** ratings built
  from the hospital's rating criteria.

**For the administration**

- **Meetings** with agenda, attendance, decisions and a printable minutes
  sheet.
- **Internal memos**, **contacts**, **appointments** calendar and **shifts**
  with today's staff on duty, on leave and on permission.
- **Technical support** tickets for IT and maintenance.
- **Admin communications**: official transactions with reviewers,
  observers, replies and a change log.
- **Users**, **departments** (with an org chart), **roles and permissions**,
  leave settings and performance criteria.

## Running it

```bash
npm install
npm start
```

Open http://localhost:5173.

By default every API call is answered by the mock API in `src/mocks`, which
returns the same shapes as the real backend, and chat runs on a stand-in for
the socket.io connection. To use a real server, copy `.env.example` to `.env`,
set `VITE_USE_MOCKS=false` and fill in the server and socket URLs.

## Deploying

`deploy/deploy.sh` builds the app and publishes it to
https://asas.framecasts.com. There is also a `Dockerfile` that builds and
serves the app with nginx on port 8080.
