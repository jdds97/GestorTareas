# Task manager

You sign up and get your own board: what is pending, what is in progress and what is done, with due dates. The API is Django REST Framework and the web is Next.js. The app is in Spanish.

![The board, with three columns of tasks and one overdue task in red](docs/board.webp)

## Run it

You need Docker.

```bash
docker compose up --build
```

Then open <http://localhost:3000>. The API is on port 8000.

## Rules

| Rule | Result |
| --- | --- |
| You only see your own tasks | `404` for the tasks of others |
| A new due date can't be in the past | `400`, and nothing changes |
| An overdue task can still be edited and completed | It keeps its old date |
| A task in progress can't be deleted | `400` |

The rules live in the API. The web shows the reasons it gives, next to each field, and keeps what you had written.

## Staying signed in

An access token lasts 15 minutes. The browser keeps it in a cookie that JavaScript can't read, with another one to renew it.

```mermaid
sequenceDiagram
  Browser->>proxy.ts: Save a task, with an expired token
  proxy.ts->>API: Renew it
  API-->>proxy.ts: New access token
  proxy.ts->>Server action: The same request, with the new token
  Server action->>API: Save the task
  proxy.ts-->>Browser: New cookie
```

So if your session expires in the middle of a form, your task is saved anyway. After 7 days you have to sign in again.

## Where to look

| Path | What it does |
| --- | --- |
| `backend/apps/api` | Tasks and their rules |
| `backend/apps/authentication` | Sign up, sign in and renew |
| `frontend/proxy.ts` | Renews the token before every page with tasks |
| `frontend/lib/actions.ts` | What the forms can do |

## Mistakes I fixed later

- **The refresh token never arrived.** A library hid it, so nobody could renew a session and everybody had to sign in again.
- **An overdue task couldn't be completed.** The API rejected any past date, even the one the task already had.
- **Buttons that did nothing.** Google and Facebook sign in were on the screen without being set up. I took them out.
- **Too much for a small app.** The web had ten libraries it didn't use. Now it has Next.js and React.

## Tests

```bash
cd backend
DJANGO_DEBUG=true uv run python manage.py test apps

cd ../frontend
npm install
npm test
```

There are 18 for the API and 3 for the token. I checked the web by hand in the browser, and there are no automatic tests for that part.

## Before you put it on the internet

Set `DJANGO_SECRET_KEY`, `DJANGO_ALLOWED_HOSTS` and the database password, use HTTPS and set `COOKIE_SECURE=true` for the web. There is no limit on sign in attempts yet.
