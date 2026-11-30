---
name: ci-cd
description: GitHub Actions CI/CD conventions for this repo - the single CI entry workflow (lint, test, build, bench, ci-ok), the action-pinning rule (version tags for `actions/*`, commit SHAs for everything else including our own org), Codecov uploads with the `CODECOV_TOKEN` secret, and manual npm publishing via cd-packages.yml. Use when adding, editing, or debugging any workflow under .github/workflows/.
paths: .github/workflows/**
metadata:
  internal: true
---

# CI/CD (GitHub Actions)

## Workflow files

| File              | Name                  | Trigger                              |
| ----------------- | --------------------- | ------------------------------------ |
| `ci.yml`          | `CI`                  | `push` to `main`, all `pull_request` |
| `cd-packages.yml` | `CD · Packages (npm)` | manual `workflow_dispatch` only      |

One CI entry workflow holding every job; CD is separate and **manual only** - a release is a
deliberate act with required, human-written notes, never triggered by a push or merge.

## Action pinning convention - the load-bearing rule

Pin every `uses:` by the action's **origin**:

- **GitHub's own** - `actions/*` (checkout, setup-node, cache, github-script) → **version tag**:
  `actions/checkout@v7`.
- **Everything else, our own org included** (`soroush-tech/bench-action`, `pnpm/action-setup`,
  `codecov/codecov-action`) → **commit SHA** + `# vX` comment. What SHA-pinning defends against
  is a tag being moved, and our own tags move like anyone's. The SHA is bumped when the action
  releases - the upgrade is a reviewed line, not a silent one.

## CI job shape

`lint`, `test`, `build` and `bench` (after `lint`) → `ci-ok`.

- `lint` runs `pnpm lint`, `pnpm format:check`, `pnpm typecheck` and `pnpm check:release-notes`;
  `test` runs `pnpm test:coverage`; `build` runs `pnpm build`.
- **Every job that installs starts from `./.github/actions/setup`** - the composite action
  holding pnpm, Node (from `.nvmrc`) and the install. **Never re-inline those steps**: the
  `pnpm/action-setup` pin stays a one-file edit. A new job is a checkout (the action cannot carry
  it - a local action is resolved from the working tree it checks out) plus a call to the action.
  Never hard-code the node version.
- Every install runs `--ignore-scripts`: no lifecycle script at install time, anywhere in CI -
  the package builds with tsdown, which needs none.
- **`bench`** is the performance gate: builds the package, checks out the last release's tag
  (the version `latest` is on npm) into `.bench-baseline` and builds that too, then
  `soroush-tech/bench-action` compares `bench/` - every API, in both builds - local build against
  local build; a case below the minimum speed ratio fails the PR via ci-ok. Never against the npm
  package: a package installed from npm is always slower than a build on the runner. The
  bot-token mint step is optional - without the `BENCH_BOT_APP_ID` var it falls back to
  `GITHUB_TOKEN`. A third case, `prerelease`, is the last alpha or rc (by publish time on npm,
  `scripts/last-prerelease.mjs`) of the version package.json holds, built from its tag into
  `.bench-prerelease` the same way; with no such version, or no tag for it, the case is absent
  (a notice, never a failure). The action has one baseline, so `prerelease` is gated against
  `previous` like `local`. `.bench-baseline` and `.bench-prerelease` are ignored by git, oxlint,
  oxfmt and vitest.
- **`ci-ok`** is the single branch-protection check: `if: always()`, fails only on a needed
  job's `failure`/`cancelled`. **Add every new job to its `needs`.**
- Set `timeout-minutes` on every job. CI concurrency cancels superseded runs; CD does not
  (`cancel-in-progress: false`).

## Coverage → Codecov

- The `test` job uploads `coverage/lcov.info`.
- Uploads use the repository secret **`CODECOV_TOKEN`** (`token: ${{ secrets.CODECOV_TOKEN }}`).
- The `build` job also reports the bundle size of the ES module build (`pnpm bundle-analysis`,
  `@codecov/bundle-analyzer` over `dist`, type files, maps and the CommonJS build left out) with
  the same secret; the step is skipped when the secret is not given (a pull request from a fork).
- 100% is enforced in `vitest.config.ts` (`thresholds: { 100: true }`); Codecov is reporting
  only (`.codecov.yml`).

## Publishing (cd-packages.yml)

Manual dispatch with a `channel` input (`alpha` | `rc` | `stable` - see the `prerelease` skill):
`alpha` runs from any branch whose `ci-ok` passed and publishes `<target>-alpha.N` under the
`alpha` dist-tag; `rc` and `stable` run from `main` only. `scripts/prerelease-versions.mjs`
computes the version in the checkout. npm **Trusted Publishing** (OIDC id-token per run, no
NPM_TOKEN; `NODE_AUTH_TOKEN` must stay unset). Requires the `cd-packages` environment and the
npm trusted-publisher config for this repo (see `RELEASING.md`). Notes come from
`release-notes/<version>.md` - the run refuses to publish without the file, and the same guard
runs earlier in `lint` (`pnpm check:release-notes`). A version already on the registry is
skipped. An alpha, which has no GitHub Release, is tagged `<name>@<version>` on the published
commit (the `Tag the alpha` step), so the bench can build it later. After a publish, `scripts/bench-published.mjs` writes the bench files of
`bench-published/` (the bench action passes no value into a file, so the versions are written in)
(once the registry serves the version and its tarball: the `Wait for the registry` step polls for
up to 5 minutes, then warns and skips) and the action benches the published version against the stable one below it, both installed
from npm - report only (no gate, no PR comment, the result is in the job summary); a run that
published nothing, or has no stable version below, skips it with a notice. The GitHub Release step is idempotent and re-runnable (see the `release-notes` skill).
