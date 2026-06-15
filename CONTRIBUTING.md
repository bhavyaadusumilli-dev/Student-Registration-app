# Contributing to Student Registration App

Thank you for contributing to Student Registration App. This document describes the preferred workflow, code quality expectations, and how to submit changes professionally.

## Getting Started
1. Fork the repository on GitHub.
2. Clone your fork locally:
   ```bash
git clone https://github.com/<yourusername>/StudentRegistrationApp.git
cd StudentRegistrationApp
```
3. Create a branch for your work:
   ```bash
git checkout -b feature/short-description
```
4. Install dependencies:
   ```bash
npm install
```

## Branch Naming
- `feature/<description>` — new features
- `fix/<description>` — bug fixes
- `docs/<description>` — documentation updates
- `chore/<description>` — maintenance or housekeeping tasks

## Coding Standards
- Use TypeScript for new source files.
- Follow existing project conventions and file structure.
- Keep functions and components focused.
- Add comments for complex or shared logic.

## Commit Guidelines
- Use present-tense, imperative style.
- Keep messages concise and descriptive.
- Add a body when needed.

Example:
```bash
git commit -m "Add student registration flow" -m "Implements registration logic and validation for new users."
```

## Testing
- Run tests before pushing:
  ```bash
npm test
```
- Run linting and fix issues:
  ```bash
npm run lint
```

## Pull Requests
- Open PRs against the `main` branch.
- Summarize what changed and how it was tested.
- Link related issues when applicable.
- Keep PRs focused on a single feature or fix.

## Reporting Issues
- Open issues for bugs, enhancements, or documentation gaps.
- Provide reproduction steps and expected behavior.

## Documentation
- Keep `README.md`, `CHANGELOG.md`, and docs updated.
- Add inline comments for important or non-obvious logic.
- Update docs when setup or workflows change.
