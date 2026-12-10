# Development Workflow

This project follows the same flow a product team would use: protected branches, test-driven development, automated CI, and a reviewed pull request for every change.

## 1. Branching model

```
main ─────────●───────────────────────────●──────────►   production (deployed)
               \                          ↑ release PR
dev ────────────●────●─────●─────●────────●──────────►   integration
                 \  ↑ \   ↑ \   ↑
feature/...       ●●●   ●●●   ●●●                          one branch per feature
```

| Branch | Purpose | Created from | Merges into | Direct push |
|---|---|---|---|---|
| `main` | Released, deployable code | — | — | ❌ blocked |
| `dev` | Integration of finished features | `main` | `main` (release PR) | ❌ blocked |
| `feature/<name>` | One feature or story | `dev` | `dev` | ✅ |
| `fix/<name>` | Bug fix found on dev | `dev` | `dev` | ✅ |
| `chore/<name>`, `ci/<name>`, `docs/<name>` | Tooling, pipelines, docs | `dev` | `dev` | ✅ |
| `hotfix/<name>` | Urgent fix for production | `main` | `main`, then back-merge to `dev` | ✅ |

Branch names are lowercase and kebab-case: `feature/booking-cancel`, `fix/seat-count-race`.

## 2. Commit convention (Conventional Commits + TDD)

```
<type>(<scope>): <summary>
```

Each feature should show the TDD cycle in its history:

```
test(bookings): add failing test for booking more tickets than available   🔴 red
feat(bookings): reject bookings that exceed seats available                🟢 green
refactor(bookings): extract seat validation into BookingPolicy             🔵 refactor
```

### AI co-authorship

Every commit where AI helped ends with two blank lines and the trailer:

```
feat(auth): implement user registration endpoint

Used Claude to generate the initial controller/service boilerplate,
then added validation and duplicate-email handling manually.


Co-authored-by: Claude <noreply@anthropic.com>
```

Use the template: `git config commit.template .gitmessage`

## 3. Day-to-day flow for one feature

```bash
# 1. Start from the latest dev
git checkout dev && git pull origin dev
git checkout -b feature/booking-cancel

# 2. Red: write a failing test, run it, commit
npm test                       # see it fail
git commit -m "test(bookings): ..."

# 3. Green: minimum code to pass, commit
npm test                       # see it pass
git commit -m "feat(bookings): ..."

# 4. Refactor with tests still green, commit
git commit -m "refactor(bookings): ..."

# 5. Keep up to date with dev before opening the PR
git fetch origin && git rebase origin/dev    # or merge, if already pushed and shared

# 6. Push and open a PR into dev
git push -u origin feature/booking-cancel
gh pr create --base dev --fill               # or use the GitHub UI
```

## 4. What happens after a push

1. **Push to `feature/*`** → nothing runs yet (saves CI minutes).
2. **Open PR → `dev`** → CI starts automatically:
   - `Backend`: lint, typecheck, unit tests with coverage, e2e tests against a real MongoDB
   - `Frontend`: lint, typecheck, tests with coverage, production build
   - `Security`: `npm audit` (high+), gitleaks secret scan over full history
   - `CodeQL`: static security analysis
   - Preview deployment links on the PR (once deployment is set up)
3. **Review** (see section 5). Fix findings with new commits on the same branch; CI re-runs.
4. **Merge** with a *merge commit* (not squash) so the red-green-refactor commits stay visible.
5. Delete the feature branch.
6. **Release:** when a group of features is stable on `dev`, open PR `dev → main` titled `release: vX.Y.Z`. The same checks run. After merge, tag it (`git tag v0.1.0 && git push --tags`), and `main` is deployed to production.

## 5. Review before merge: code, bugs, security

Every PR is reviewed in three passes, using the checklist in the PR template:

1. **Automated gate**: all CI checks green. The PR cannot merge otherwise.
2. **AI review**: the diff (`gh pr diff <n>`) is given to an AI assistant with a request to look for bugs, missing tests, business-rule violations and security issues (authz, NoSQL injection, secrets, race conditions). Findings are posted as PR comments and resolved before merge.
3. **Self-review**: read the full diff in the GitHub "Files changed" tab as if someone else wrote it; tick every checklist item.

All review conversations must be resolved before merging.

## 6. GitHub settings (one-time)

**Settings → General → Pull Requests**
- ✅ Allow merge commits · ❌ Allow squash merging · ❌ Allow rebase merging
- ✅ Automatically delete head branches

**Settings → Rules → Rulesets** (create one for `main` and one for `dev`)
- ✅ Restrict deletions · ✅ Block force pushes
- ✅ Require a pull request before merging
  - Required approvals: **0** for a solo project (GitHub does not let you approve your own PR); set 1 if a teammate reviews
  - ✅ Require conversation resolution before merging
- ✅ Require status checks to pass: `Backend (lint, typecheck, test)`, `Frontend (lint, typecheck, test, build)`, `Security (dependency audit, secret scan)`, `CodeQL (javascript-typescript)`
  - ✅ Require branches to be up to date before merging
  - Checks only appear in this list after they have run once, so add them after the first PR.

**Settings → Code security**
- ✅ Dependabot alerts · ✅ Dependabot security updates · ✅ Secret scanning + push protection