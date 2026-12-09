# TestRPG – Test automation framework

End-to-end UI tests and API tests for TestRPG, written with
[Playwright](https://playwright.dev/) and Gherkin scenarios via
[playwright-bdd](https://vitalets.github.io/playwright-bdd/).

## Getting started

```bash
pnpm install
pnpm exec playwright install chromium

pnpm test          # all tests (UI + API); starts the app automatically
pnpm test:ui       # only the UI project
pnpm test:api      # only the API project
pnpm test:headed   # UI tests with a visible browser
pnpm test:debug    # Playwright UI mode: step through scenarios, time travel, pick locators
pnpm test:report   # open the HTML report of the last run
```

Run a subset by tag: `pnpm test --grep @inventory` (or `--grep-invert @bonus`).

Run against another environment (e.g. the Vercel deployment) instead of the local dev server:

```bash
BASE_URL=https://your-deployment.vercel.app pnpm test
```

## Structure

```
playwright.config.ts          Two projects (ui, api), webServer, reporting, traces
playwright_tests/
├── features/                 WHAT is tested – Gherkin scenarios in plain language
│   ├── ui/                   character-creation, adventure, inventory
│   └── api/                  builds
├── steps/                    GLUE – maps each Gherkin sentence to code
│   ├── common/               steps shared by all UI features (toasts)
│   ├── ui/
│   └── api/
├── pages/                    HOW to interact with the UI – page objects
│   ├── BasePage.ts           shared behaviour + components on every page
│   ├── PlayPage.ts
│   ├── InventoryPage.ts
│   └── components/           header, toast
├── api/                      HOW to talk to the API – API clients
│   ├── BaseApiClient.ts      generic HTTP/JSON handling
│   ├── BuildsApiClient.ts    everything specific to /api/builds
│   └── types.ts              request/response contract
├── fixtures/index.ts         dependency injection: page objects, clients, scenario context
└── test-data/                files used by tests (upload task)
```

## Design principles

**Layers with one responsibility each.** A feature file describes behaviour, a step translates
a sentence into an action or assertion, and a page object or API client knows the technical
details. When the application changes, only the bottom layer changes:

| Change in the application                  | File to update                    |
|--------------------------------------------|-----------------------------------|
| A `data-testid` or UI component changes    | the page object in `pages/`       |
| An endpoint URL, parameter or body changes | `api/BuildsApiClient.ts`, `types.ts` |
| A new acceptance criterion                 | a scenario in `features/` (+ step if the sentence is new) |

**No selectors in steps, no assertions in page objects.** Page objects expose locators and actions;
steps decide what to verify with Playwright's auto-retrying `expect`. This keeps page objects
reusable for any assertion and keeps the intent of a check visible in the step.

**Stable locators.** All locators use the `data-testid` attributes the app provides
(`testIdAttribute` is set in the config), plus `data-item-name`, `data-toast-type`,
`data-character-stats` and `data-task` for targeted checks. No CSS classes or XPath.

**Fixtures instead of `new` in every step.** `fixtures/index.ts` creates page objects and API clients
per scenario. A step asks for what it needs (`async ({ playPage }) => ...`), so every scenario is
isolated and can run in parallel.

**Scenario context for API tests.** The `ctx` fixture carries values between steps within one
scenario (last response, generated build name). It is recreated for every scenario.

**Independent API data.** Custom builds are stored in memory by the server, so scenarios that
create builds use a unique name (`Given a unique build name`) and can be run repeatedly.

## Coverage of the acceptance criteria

| Criterion (README)                                       | Scenario |
|----------------------------------------------------------|----------|
| Name has 3–20 characters                                 | character-creation: rejected/accepted outlines (boundary values 2/3 and 20/21) |
| Changing the build changes the stats                     | character-creation: stats per build |
| Each task levels up, shows a confirmation, gets disabled | adventure: task outline (click, upload, typer, slider) |
| Toast disappears after 3 seconds                         | adventure: toast disappears |
| Berserk easter egg                                       | adventure: `@bonus` scenario |
| Inventory: 4 items per build, equip, wrong slot, occupied slot, all equipped, build switch | inventory.feature |
| API: GET all/one/unknown, POST valid/invalid/duplicate   | builds.feature |

## Continuous integration (GitHub Actions)

`.github/workflows/tests.yml` runs on every pull request into `main`, on every push to `main`,
and manually from the Actions tab.

```
Type check & step definitions ──┬── API tests ──┐
                                └── UI tests  ──┴── All tests passed
```

| Job | What it does |
|-----|--------------|
| Type check & step definitions | `pnpm typecheck`, `bddgen` (fails when a Gherkin step has no step definition), type check of the test code |
| API tests | `pnpm test:api`; uploads the HTML report as an artifact |
| UI tests | installs Chromium, `pnpm test:ui`; uploads the HTML report, plus traces/screenshots/videos when a test fails |
| All tests passed | succeeds only when all jobs above succeeded — this is the check that blocks the merge |

On CI, Playwright retries a failed test up to 2 times and marks it as *flaky* in the report when a
retry passes. The `github` reporter adds failure annotations directly to the pull request.

**Blocking merges.** In the repository on GitHub: *Settings → Rules → Rulesets → New branch ruleset*,
target the default branch, enable *Require a pull request before merging* and
*Require status checks to pass*, and add the check **All tests passed**.

**Debugging a failed run.** Open the run in the Actions tab, download the `playwright-report-ui`
or `test-results-ui` artifact and open it with `pnpm exec playwright show-report <folder>` or
`pnpm exec playwright show-trace <trace.zip>`.

## Known bugs

Known bugs are kept visible in the test suite instead of being worked around silently.

- `@known-bug` marks a scenario or example that is affected by a known bug.
- `@fail` (a playwright-bdd tag) marks a test as **expected to fail**: the pipeline stays green
  while the bug exists. As soon as the bug is fixed, Playwright reports
  *"expected to fail, but passed"*, which tells you to update the test and remove the tags.

List them with `pnpm test --grep @known-bug`.

| Bug | Affected tests |
|-----|----------------|
| The mage's base weapon and upgraded weapon are both named `staff` | `inventory.feature`: mage example (`@fail`), and the workaround scenario that selects the two staffs by their position in the bag |

Item locators are strict on purpose: `InventoryPage.bagItem("staff")` fails when the name matches more
than one item. To act on one of several identical items, pass its position:
`bagItem("staff", 2)` or, in Gherkin, `When I drag the 2nd "staff" in the bag onto the "weapon-2" slot`.
