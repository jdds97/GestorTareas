# Task manager

You sign up, and you get your own list of tasks with a status and a due date. The API is Django REST Framework with JWT, and the web is Next.js. I wrote it in two days in January 2025. The app is in Spanish.

## What I found when I came back

In December 2026 I read it again and wrote the first tests. Five of the nine failed.

- **An overdue task couldn't be completed.** The API rejected any past due date, even one the task already had, so the tasks you most want to close were the ones you couldn't.
- **Wrong data gave a 500 instead of a 400.** The view raised Django's `ValidationError`, not the one from REST Framework.
- **Edit and delete were broken on the task page.** The links went to `/tasks/undefined/edit`. TypeScript already knew, but the production build didn't pass. Now it does.

## Rules

| Rule | Result |
| --- | --- |
| You only see your own tasks | `404` for the tasks of others |
| A new due date can't be in the past | `400`, and nothing changes |
| A task in progress can't be deleted | `400` |

## Run it

You need Docker.

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
./docker/start.sh
docker compose exec backend make migrate uwsgi
```

In another terminal:

```bash
docker compose exec -u node frontend make dev
```

Then open <http://localhost:8080>.

## Tests

```bash
cd backend
pipenv sync
pipenv run python manage.py test apps.api --settings=config.settings.test
```

## Not included

The web doesn't use the new token after a refresh, so after an hour you have to sign in again. There are no tests for the web, only types and the build.
