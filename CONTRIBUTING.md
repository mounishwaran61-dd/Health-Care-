# Contributing to MediCare

Thank you for your interest in contributing to **MediCare – Healthcare Management System**!

## Development Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/mounishwaran61-dd/Health-Care-.git
   cd Health-Care-
   ```
2. Follow the setup instructions in [backend/README.md](backend/README.md) and [frontend/README.md](frontend/README.md).
3. Keep `frontend/` and `backend/` code strictly separated.

## Branch & Commit Conventions

We use [Conventional Commits](https://www.conventionalcommits.org/):
- `feat:` – A new feature
- `fix:` – A bug fix
- `docs:` – Documentation changes
- `style:` – UI or formatting changes
- `refactor:` – Code refactoring without behavior change
- `test:` – Adding or updating tests
- `chore:` – Build, CI, or configuration changes

## Pull Request Checklist

- [ ] Backend tests pass (`pytest` inside `backend/`)
- [ ] Frontend lint and build pass (`npm run lint && npm run build` inside `frontend/`)
- [ ] No secrets, `.env` files, or local SQLite databases are staged
- [ ] Documentation is updated where needed
