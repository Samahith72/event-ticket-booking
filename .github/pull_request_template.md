## What does this PR do?
<!-- One or two sentences. -->

Closes #

## Type
- [ ] feat  - [ ] fix  - [ ] refactor  - [ ] test  - [ ] chore / ci  - [ ] docs

## TDD evidence
<!-- Point to the commits that show the cycle -->
- 🔴 Red (failing test): `<sha>`
- 🟢 Green (implementation): `<sha>`
- 🔵 Refactor: `<sha>` (if any)

## Self-review checklist

### Correctness / bugs
- [ ] New behaviour is covered by tests, including edge and failure cases
- [ ] Business rules from the brief are respected (unique event code, ticket count ≥ 1 and ≤ seats, no past events, cancel rules)
- [ ] Error responses use the right status code and a clear message
- [ ] No leftover `console.log`, commented-out code or TODOs without an issue

### Security
- [ ] All input is validated (body, params, query)
- [ ] Protected routes check the JWT; admin routes check the role
- [ ] Ownership checked where needed (e.g. only the booking owner can cancel)
- [ ] No secrets, tokens or `.env` files committed
- [ ] Passwords are hashed; password hashes never returned in responses
- [ ] Seat changes happen atomically (no overselling under concurrent requests)
- [ ] No user input passed straight into MongoDB queries (NoSQL injection)

### Hygiene
- [ ] CI is green (backend, frontend, security, CodeQL)
- [ ] Coverage did not drop
- [ ] README / API docs updated if behaviour changed

## AI usage
- [ ] AI was used in this PR and every affected commit has the `Co-authored-by:` trailer
- [ ] The chat transcript for this work is saved in `prompts/`

## Screenshots (UI changes)